import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
// returning visitor: warm the cache first, then reload
await p.goto('https://ratenile.github.io/?v=21',{waitUntil:'networkidle'});
await p.waitForTimeout(2500);
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(2500);
const st = await p.evaluate(()=>({
  activeTab: (document.querySelector('.tabs button.on')||{}).dataset?.tab,
  panelOn: (document.querySelector('.panel.on')||{}).id,
  pair: document.getElementById('fxFrom').value+'->'+document.getElementById('fxTo').value,
  rate: document.getElementById('fxRate').innerText,
  out: document.getElementById('fxOut').innerText,
  appjs: (document.querySelector('script[src*="app.js"]')||{}).src,
}));
console.log(JSON.stringify(st), errs[0]||'no-err');
await p.fill('#fxAmount','٥٠٠٠'); await p.waitForTimeout(400);
console.log('arabic 5000 =>', await p.evaluate(()=>document.getElementById('fxOut').innerText));
await p.screenshot({path:'/workspace/rmt/shots/fx-main-live.png', fullPage:false});
await b.close();
