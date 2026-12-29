import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'display-mode',value:'standalone'}]});
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
console.log('standalone:', await p.evaluate(()=>JSON.stringify({
  matchStandalone: matchMedia('(display-mode: standalone)').matches,
  cardHidden: document.getElementById('installCard').hidden })));
// dismissed state: click X then reload
const ctx2 = await b.newContext({ viewport:{width:390,height:844}, userAgent:IOS, locale:'ar-AE' });
const p2 = await ctx2.newPage();
await p2.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p2.waitForTimeout(400);
await p2.click('#installX'); await p2.waitForTimeout(200);
const afterDismiss = await p2.evaluate(()=>document.getElementById('installCard').hidden);
await p2.reload({waitUntil:'networkidle'}); await p2.waitForTimeout(500);
const afterReload = await p2.evaluate(()=>document.getElementById('installCard').hidden);
// header pill brings it back
await p2.click('#installOpen'); await p2.waitForTimeout(500);
const afterPill = await p2.evaluate(()=>({hidden:document.getElementById('installCard').hidden, ios:document.getElementById('stepsIOS').hidden}));
console.log('dismiss/reload/pill:', JSON.stringify({afterDismiss, afterReload, afterPill}));
await p2.screenshot({path:'/workspace/rmt/shots/install-after-pill.png', fullPage:false});
await b.close();
