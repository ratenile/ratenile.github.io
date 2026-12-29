import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
await p.waitForTimeout(800);
console.log('best disabled with real data?', await p.locator('#trendBest').isDisabled(), '| title:', await p.locator('#trendBest').getAttribute('title'));
console.log('market tab on?', await p.locator('#trendMarket').evaluate(e=>e.classList.contains('is-on')));
await b.close();
