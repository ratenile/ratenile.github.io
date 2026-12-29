#!/usr/bin/env node
/* تحويل — rate pipeline
   Renders each provider page with headless Chromium, reads the AED→EGP rate,
   and writes app/data/rates.json.

   Reliability rules (spec §3):
   - a provider that fails keeps its last good value, marked `stale`;
   - three consecutive failures drops it to `unavailable` (never a fake row);
   - every row carries its own source timestamp.

   Usage: node fetch.mjs [--out path] [--headed]
*/

import { publishedFee } from './fees-published.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
const pwPkg = process.env.PW_PACKAGE || 'playwright-core';
const { chromium } = await import(pwPkg);

import * as alansari from './providers/alansari.mjs';
import * as alfardan from './providers/alfardan.mjs';
import * as lulu from './providers/lulu.mjs';
import * as emiratesislamic from './providers/emiratesislamic.mjs';
import * as wise from './providers/wise.mjs';
import * as fx from './providers/fx.mjs';
import * as remitly from './providers/remitly.mjs';
import * as botim from './providers/botim.mjs';

const OUT = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 ? process.argv[i + 1] : path.resolve('../data/rates.json');
})();
const HEADED = process.argv.includes('--headed');
const PROVIDERS = [alansari, alfardan, emiratesislamic, remitly, botim, lulu];

/* Fee per transfer in AED. Exchange houses publish no sending fee for a counter
   transfer, so theirs is 0. Remitly's page lists two ARE→EGY express fee entries
   (0 and 6 AED, one per payment method) without saying which is which, so we
   carry the higher one: never promise a payout the customer may not get. */
const FEES = {
  alansari: { fee_aed: 0, fee_note: null, fee_status: 'unknown' },
  alfardan: { fee_aed: 0, fee_note: null, fee_status: 'unknown' },
  emiratesislamic: { fee_aed: 0, fee_note: null, fee_status: 'unknown' },
  remitly: { fee_aed: 6, fee_note: 'ممكن تكون صفر حسب طريقة الدفع', fee_status: 'variable' },
  botim: { fee_aed: 6, fee_note: 'رسوم مقروءة من نفس المصدر', fee_status: 'confirmed' },
  lulu: { fee_aed: 0, fee_note: null, fee_status: 'unknown' },
};
const MAX_STRIKES = 3;
// 15-minute cadence → 4 points/hour; keep ~a week of history per provider.
const HISTORY_CAP = 672;
// One provider page must not hang the whole run.
const PROVIDER_TIMEOUT_MS = 45_000;
// After two failures in a row, wait this long before trying that provider again,
// so a page that broke is polled a couple of times an hour, not every run.
const COOLDOWN_MS = 45 * 60 * 1000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function withTimeout(promise, ms, label) {
  let t;
  const guard = new Promise((_, rej) => {
    t = setTimeout(() => rej(new Error(`${label} timed out after ${ms / 1000}s`)), ms);
  });
  return Promise.race([promise, guard]).finally(() => clearTimeout(t));
}

const nowIso = () => new Date().toISOString();

async function readPrevious() {
  try {
    const raw = await fs.readFile(OUT, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function prevFor(prev, id) {
  if (!prev || !Array.isArray(prev.providers)) return null;
  return prev.providers.find((p) => p.id === id) || null;
}

async function main() {
  const started = Date.now();
  const prev = await readPrevious();

  // ---- market reference (plain HTTP) ----
  let market = prev && prev.market ? { ...prev.market, stale: true } : null;
  try {
    const fresh = await wise.fetchMarket();
    let history = (prev && prev.market && prev.market.history) || null;
    try { history = await wise.fetchHistory(); } catch (e) { console.error('wise history failed:', e.message); }
    market = { ...fresh, stale: false, history };
  } catch (e) {
    console.error('wise failed:', e.message);
  }

  // ---- providers (browser) ----
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    headless: !HEADED,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const results = [];
  for (const prov of PROVIDERS) {
    const p = prevFor(prev, prov.id);
    const strikes = (p && p.strikes) || 0;
    const lastTry = p && p.last_attempt_at ? Date.parse(p.last_attempt_at) : 0;
    // Cooldown: a provider that already failed twice is not retried on every run.
    if (p && p.rate && strikes >= 2 && Date.now() - lastTry < COOLDOWN_MS) {
      console.log(`skip ${prov.id} (cooldown after ${strikes} strikes)`);
      results.push({ ...p, status: 'stale' });
      continue;
    }
    // Space out page loads so four provider pages never hit the network in one burst.
    await sleep(1200 + Math.random() * 1500);
    const ctx = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      locale: 'en-AE',
      viewport: { width: 1280, height: 1000 },
    });
    const page = await ctx.newPage();
    try {
      const r = await withTimeout(prov.fetchRate(page), PROVIDER_TIMEOUT_MS, prov.id);
      const hist = (p && Array.isArray(p.history) ? p.history.slice(-(HISTORY_CAP - 1)) : []);
      const pub = publishedFee(prov.id, prov.currency || 'EGP', 1000);
      hist.push({ t: Date.now(), r: r.rate });
      results.push({
        id: prov.id,
        history: hist,
        rate: r.rate,
        cash_rate: r.cash_rate ?? null,
        fee_aed: typeof r._fee === 'number' ? r._fee : (pub ? pub.fee : ((FEES[prov.id] && FEES[prov.id].fee_aed) ?? 0)),
        fee_note: typeof r._fee === 'number' ? ((FEES[prov.id] && FEES[prov.id].fee_note) ?? null) : (pub ? pub.note : ((FEES[prov.id] && FEES[prov.id].fee_note) ?? null)),
        fee_source_url: pub ? pub.source_url : null,
        fee_status: typeof r._fee === 'number' ? 'confirmed' : (pub ? 'confirmed' : ((FEES[prov.id] && FEES[prov.id].fee_status) ?? 'unknown')),
        promo_rate: r.promo_rate ?? null,
        note_ar: r.note_ar ?? null,
        payout: r.payout || prov.payout,
        source_url: r.source_url || prov.url,
        source_ts: r.source_ts || nowIso(),
        fetched_at: nowIso(),
        last_attempt_at: nowIso(),
        status: 'live',
        strikes: 0,
      });
      console.log(`ok   ${prov.id} ${r.rate}`);
    } catch (e) {
      const fails = strikes + 1;
      console.error(`fail ${prov.id} (${fails}/${MAX_STRIKES}): ${e.message}`);
      if (p && p.rate && fails < MAX_STRIKES) {
        results.push({
          ...p,
          status: 'stale',
          last_attempt_at: nowIso(),
          strikes: fails,
        });
        console.log(`     kept last good ${p.rate} from ${p.source_ts}`);
      } else {
        results.push({
          id: prov.id,
          rate: null,
          payout: (p && p.payout) || prov.payout,
          source_url: (p && p.source_url) || prov.url,
          source_ts: (p && p.source_ts) || null,
          fetched_at: nowIso(),
          last_attempt_at: nowIso(),
          status: 'unavailable',
          strikes: fails,
        });
      }
    } finally {
      await ctx.close();
    }
  }
  await browser.close();

  // ---- reference FX table (separate small file, fetched lazily by the app) ----
  const FX_OUT = OUT.replace(/rates\.json$/, 'fx.json');
  try {
    const table = await fx.fetchFx();
    await fs.mkdir(path.dirname(FX_OUT), { recursive: true });
    await fs.writeFile(FX_OUT, JSON.stringify({ schema: 1, ...table }) + '\n');
    console.log(`wrote ${FX_OUT} (${Object.keys(table.rates).length} currencies)`);
  } catch (e) {
    console.error('fx failed:', e.message);
  }

  // ---- other corridors ----
  // BOTIM publishes a rate for each of these from the same public endpoint, so
  // each corridor gets its own block and its own history. A corridor with one
  // readable provider shows one row; nothing is invented to fill the table.
  const EXTRA = ['INR', 'PKR', 'PHP', 'BDT', 'SAR', 'LKR', 'NPR', 'IDR', 'EGPUSD', 'PHPUSD'];
  const corridors = (prev && prev.corridors) || {};
  for (const cur of EXTRA) {
    const last = corridors[cur];
    try {
      const r = await withTimeout(botim.fetchRate(null, cur), 30000, `botim-${cur}`);
      const hist = ((last && last.providers && last.providers[0] && last.providers[0].history) || []).slice(-(HISTORY_CAP - 1));
      hist.push({ t: Date.now(), r: r.rate });
      const provs = [{
        id: 'botim',
        rate: r.rate,
        fee_aed: typeof r._fee === 'number' ? r._fee : null,
        fee_status: 'confirmed',
        payout: r.payout,
        source_url: r.source_url,
        source_ts: r.source_ts,
        note_ar: r.note_ar,
        status: 'live',
        history: hist,
      }];
      // Remitly publishes a converter page per corridor with the same block.
      try {
        await sleep(1200 + Math.random() * 900);
        const rm = await withTimeout(remitly.fetchRate(null, cur), 30000, `remitly-${cur}`);
        provs.push({
          id: 'remitly',
          rate: rm.rate,
          promo_rate: rm.promo_rate ?? null,
          fee_aed: (FEES.remitly && FEES.remitly.fee_aed) ?? 6,
          fee_status: 'variable',
          payout: rm.payout,
          source_url: rm.source_url,
          source_ts: rm.source_ts,
          note_ar: rm.note_ar,
          status: 'live',
        });
        console.log(`ok   corridor ${cur} remitly ${rm.rate}`);
      } catch (e) {
        console.error(`fail corridor ${cur} remitly: ${e.message}`);
      }
      corridors[cur] = {
        currency: cur.endsWith('USD') ? 'USD' : cur,
        destination: cur.endsWith('USD') ? cur.slice(0, 3) : null,
        generated_at: nowIso(),
        providers: provs,
      };
      console.log(`ok   corridor ${cur} ${r.rate}`);
    } catch (e) {
      console.error(`fail corridor ${cur}: ${e.message}`);
      if (last) corridors[cur] = { ...last, stale: true };
    }
    await sleep(900 + Math.random() * 800);
  }

  const data = {
    schema: 1,
    corridor: 'AED-EGP',
    corridors,
    generated_at: nowIso(),
    build_ms: Date.now() - started,
    market,
    providers: results,
  };

  await fs.mkdir(path.dirname(OUT), { recursive: true });
  await fs.writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`\nwrote ${OUT}`);
  console.log(
    results.map((r) => `${r.id}: ${r.rate ?? '—'} (${r.status})`).join(' · '),
    '| market',
    market ? market.rate : '—'
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
