import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
for (const lang of ['ar','en','bn']) {
  const ctx = await b.newContext({ viewport:{width:360,height:160}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  await p.addInitScript((l)=>localStorage.setItem('rn_lang', l), lang);
  await p.goto('http://127.0.0.1:8765/widget.html?cur=EGP&lang='+lang,{waitUntil:'networkidle'});
  await p.waitForTimeout(900);
  await p.screenshot({ path:`/workspace/rmt/shots/widget-${lang}.png` });
  console.log(lang, (await p.evaluate(()=>document.body.innerText)).replace(/\n/g,' | ').slice(0,120));
  await ctx.close();
}
await b.close();
