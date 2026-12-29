import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
for (const lang of ['ar','en']) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale: lang==='ar'?'ar-AE':'en-US' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  if (lang!=='ar') await p.addInitScript(`localStorage.setItem('rn_lang','${lang}')`);
  await p.goto('https://ratenile.github.io/?v=18',{waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  await p.click('.tabs button[data-tab="cur"]');
  await p.waitForTimeout(1600);
  console.log(lang, JSON.stringify(await p.evaluate(()=>({rate:document.getElementById('fxRate').innerText, when:document.getElementById('fxWhen').innerText, out:document.getElementById('fxOut').innerText}))), errs[0]||'no-err');
  await p.evaluate(()=>document.getElementById('p-cur').scrollIntoView({block:'start'}));
  await p.waitForTimeout(400);
  await p.screenshot({path:`/workspace/rmt/shots/fx-live-${lang}.png`, fullPage:false});
  await ctx.close();
}
await b.close();
