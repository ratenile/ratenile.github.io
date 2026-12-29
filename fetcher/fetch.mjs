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

const OUT = (() => {
  const i = process.argv.indexOf('--out');
  return i > -1 ? process.argv[i + 1] : path.resolve('../data/rates.json');
})();
const HEADED = process.argv.includes('--headed');
const PROVIDERS = [alansari, alfardan, emiratesislamic, lulu];
const MAX_STRIKES = 3;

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
    const ctx = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      locale: 'en-AE',
      viewport: { width: 1280, height: 1000 },
    });
    const page = await ctx.newPage();
    try {
      const r = await prov.fetchRate(page);
      const hist = (p && Array.isArray(p.history) ? p.history.slice(-167) : []);
      hist.push({ t: Date.now(), r: r.rate });
      results.push({
        id: prov.id,
        history: hist,
        rate: r.rate,
        cash_rate: r.cash_rate ?? null,
        payout: r.payout || prov.payout,
        source_url: r.source_url || prov.url,
        source_ts: r.source_ts || nowIso(),
        fetched_at: nowIso(),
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
          fetched_at: nowIso(),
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

  const data = {
    schema: 1,
    corridor: 'AED-EGP',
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
