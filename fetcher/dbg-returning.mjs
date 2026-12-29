import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
// Simulate a returning visitor: same context twice, service worker active between visits.
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto('https://ratenile.github.io/?v=20',{waitUntil:'networkidle'});
await p.waitForTimeout(2500);
await p.click('.tabs button[data-tab="cur"]').catch(()=>{});
await p.waitForTimeout(1500);
console.log('first visit:', JSON.stringify(await p.evaluate(()=>({pair:document.getElementById('fxFrom').value+'->'+document.getElementById('fxTo').value, rate:document.getElementById('fxRate').innerText, appjs:(document.querySelector('script[src*="app.js"]')||{}).src}))));
// second visit in the same browser, cache + SW warm
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(2000);
await p.click('.tabs button[data-tab="cur"]').catch(()=>{});
await p.waitForTimeout(1500);
await p.fill('#fxAmount','٥٠٠٠');
await p.waitForTimeout(400);
console.log('second visit:', JSON.stringify(await p.evaluate(()=>({pair:document.getElementById('fxFrom').value+'->'+document.getElementById('fxTo').value, rate:document.getElementById('fxRate').innerText, out:document.getElementById('fxOut').innerText, appjs:(document.querySelector('script[src*="app.js"]')||{}).src}))));
await p.evaluate(()=>document.getElementById('p-cur').scrollIntoView({block:'start'}));
await p.waitForTimeout(300);
await p.screenshot({path:'/workspace/rmt/shots/fx-fixed-live.png', fullPage:false});
await b.close();
