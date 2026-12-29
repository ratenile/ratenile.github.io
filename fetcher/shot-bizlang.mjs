import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
for (const lang of ['tl','bn']) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  await p.addInitScript((l)=>localStorage.setItem('rn_lang', l), lang);
  await p.goto('http://127.0.0.1:8765/business.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  await p.screenshot({ path:`/workspace/rmt/shots/biz-${lang}.png`, fullPage:true });
  const ar = await p.evaluate(()=>(document.body.innerText.match(/[\u0600-\u06FF]{3,}/g)||[]).slice(0,6));
  console.log(lang, errs.length?errs[0]:'clean', 'arabic-left:', JSON.stringify(ar), await p.evaluate(()=>document.documentElement.dir));
  await ctx.close();
}
await b.close();
