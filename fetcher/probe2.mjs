import { chromium } from 'playwright-core';
const EXEC = '/usr/bin/google-chrome';
const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

async function probe(url, { wait = 9000, logRe = /admin-ajax|rates|rate|liveccy|quote|api/i } = {}) {
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'en-AE', viewport: { width: 1280, height: 900 },
  });
  const page = await ctx.newPage();
  const reqs = [];
  page.on('request', (r) => {
    const u = r.url();
    if (!logRe.test(u)) return;
    const pd = r.postData();
    reqs.push({ m: r.method(), u: u.slice(0, 200), pd: pd ? pd.slice(0, 600) : null });
  });
  const resps = [];
  page.on('response', async (r) => {
    const ct = (r.headers()['content-type'] || '').toLowerCase();
    if (!ct.includes('json') && !/liveccy|admin-ajax/i.test(r.url())) return;
    try { const t = await r.text(); if (/EGP|get_rate|rate/i.test(t) && t.length < 3000) resps.push({ u: r.url().slice(0, 160), s: r.status(), b: t.slice(0, 500) }); } catch {}
  });
  console.log('\n########## ' + url);
  try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 }); await page.waitForTimeout(wait); }
  catch (e) { console.log('NAV ERR', e.message.slice(0, 140)); }
  const text = await page.evaluate(() => document.body.innerText).catch(() => '');
  const egpLines = text.split('\n').filter((l) => /EGP|ج\.م|جنيه/i.test(l)).slice(0, 8);
  console.log('--- EGP lines:'); egpLines.forEach((l) => console.log('  |', l.trim().slice(0, 160)));
  console.log('--- requests:');
  reqs.slice(0, 14).forEach((r) => console.log(`  ${r.m} ${r.u}${r.pd ? '\n     POST: ' + r.pd : ''}`));
  console.log('--- json:');
  resps.slice(0, 10).forEach((r) => console.log(`  ${r.s} ${r.u}\n     ${r.b.replace(/\s+/g, ' ')}`));
  await ctx.close();
}

const which = process.argv[2];
if (which === 'aa') await probe('https://alansariexchange.com/send-money-to-egypt-from-the-uae/');
if (which === 'lulu') await probe('https://luluexchange.com/currency-converter/aed-to-egp/', { logRe: /liveccy|rates|luluone/i });
if (which === 'af') await probe('https://www.alfardanexchange.com/en/currency-converter', { logRe: /rate|api|graph|json/i });
await browser.close();
