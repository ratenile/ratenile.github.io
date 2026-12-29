import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto('https://ratenile.github.io/?v=20',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
await p.click('.tabs button[data-tab="cur"]');
await p.waitForTimeout(1500);
const pairs = [['USD','AED'],['AED','EGP'],['USD','EGP'],['AED','INR']];
for (const [f,t] of pairs) {
  await p.selectOption('#fxFrom', f); await p.selectOption('#fxTo', t);
  await p.waitForTimeout(250);
  console.log(f+'->'+t, await p.evaluate(()=>document.getElementById('fxRate').innerText));
}
// Arabic digit input
await p.selectOption('#fxFrom','AED'); await p.selectOption('#fxTo','EGP');
await p.fill('#fxAmount','٥٠٠٠'); await p.waitForTimeout(300);
console.log('arabic digits ٥٠٠٠ =>', await p.evaluate(()=>({out:document.getElementById('fxOut').innerText, raw:document.getElementById('fxAmount').value})));
await p.fill('#fxAmount','5,000'); await p.waitForTimeout(300);
console.log('comma 5,000 =>', await p.evaluate(()=>document.getElementById('fxOut').innerText));
await b.close();
