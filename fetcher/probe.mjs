import { chromium } from 'playwright-core';

const EXEC = '/usr/bin/google-chrome';
const targets = process.argv.slice(2);

const browser = await chromium.launch({
  executablePath: EXEC,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

for (const url of targets) {
  const ctx = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'en-AE',
    viewport: { width: 1280, height: 900 },
  });
  const page = await ctx.newPage();
  const seen = [];
  page.on('response', async (r) => {
    const ct = (r.headers()['content-type'] || '').toLowerCase();
    if (!ct.includes('json')) return;
    try {
      const body = await r.text();
      if (/EGP|Egypt|egypt/i.test(body) || body.length < 4000) {
        seen.push({ url: r.url(), status: r.status(), body: body.slice(0, 1500) });
      }
    } catch {}
  });
  console.log('\n########## ' + url);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForTimeout(9000);
  } catch (e) {
    console.log('NAV ERR', e.message.slice(0, 120));
  }
  // look for EGP-ish numbers in visible text
  const text = await page.evaluate(() => document.body.innerText.slice(0, 4000)).catch(() => '');
  console.log('--- visible text ---');
  console.log(text.replace(/\n{2,}/g, '\n').slice(0, 1200));
  console.log('--- json responses (' + seen.length + ') ---');
  for (const s of seen.slice(0, 12)) {
    console.log('*', s.status, s.url.slice(0, 160));
    console.log('  ', s.body.replace(/\s+/g, ' ').slice(0, 400));
  }
  await ctx.close();
}
await browser.close();
