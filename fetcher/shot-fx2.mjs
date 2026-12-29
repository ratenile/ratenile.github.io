import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
await p.click('.tabs button[data-tab="cur"]');
await p.waitForTimeout(1200);
// swap to AED -> EGP and check
await p.click('#fxSwap'); await p.waitForTimeout(600);
console.log('swapped:', await p.evaluate(()=>({from:document.getElementById('fxFrom').value,to:document.getElementById('fxTo').value,out:document.getElementById('fxOut').innerText,rate:document.getElementById('fxRate').innerText})));
await p.evaluate(()=>document.getElementById('p-cur').scrollIntoView({block:'start'}));
await p.waitForTimeout(400);
await p.screenshot({path:'/workspace/rmt/shots/fx-swap.png', fullPage:false});
await b.close();
