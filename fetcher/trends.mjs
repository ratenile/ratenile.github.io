import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.route('**/data/rates.json*', async (route) => {
  const r = await route.fetch({ url: 'http://127.0.0.1:8765/data/rates-fixture.json' });
  await route.fulfill({ response: r });
});
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
await p.waitForTimeout(900);
console.log('best btn disabled?', await p.locator('#trendBest').isDisabled());
await p.click('#trendBest'); await p.waitForTimeout(500);
await p.screenshot({ path:'/workspace/rmt/shots/trend-best.png', fullPage:false });
console.log('after click, now:', (await p.textContent('#trendNow')).trim(), '| errs', errs.length?errs:'none');
await p.click('#trendMarket'); await p.waitForTimeout(400);
console.log('market now:', (await p.textContent('#trendNow')).trim());
await b.close();
