import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const base='http://127.0.0.1:8765/';
for (const [lang,name] of [['tl','app-tl-mobile'],['bn','app-bn-mobile']]) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  p.on('console',m=>{ if(m.type()==='error') errs.push('CONSOLE '+m.text()); });
  await p.addInitScript((l)=>localStorage.setItem('rn_lang', l), lang);
  await p.goto(base+'index.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(800);
  await p.click('[data-tab="cmp"]');
  await p.waitForTimeout(500);
  await p.screenshot({ path:`/workspace/rmt/shots/${name}.png`, fullPage:true });
  console.log(name, errs.length?errs.slice(0,3):'clean', await p.evaluate(()=>document.documentElement.dir+' '+document.documentElement.lang));
  await ctx.close();
}
await b.close();
