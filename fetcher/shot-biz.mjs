import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const base='http://127.0.0.1:8765/';
for (const [w,h,dpr,name] of [[390,844,2,'biz-mobile'],[1440,1000,1,'biz-desktop']]) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  p.on('console',m=>{ if(m.type()==='error') errs.push('CONSOLE '+m.text()); });
  await p.goto(base+'business.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(900);
  await p.screenshot({ path:`/workspace/rmt/shots/${name}.png`, fullPage:true });
  console.log(name, errs.length?errs.slice(0,3):'clean');
  await ctx.close();
}
const ctx = await b.newContext({ viewport:{width:360,height:160}, deviceScaleFactor:2, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto(base+'widget.html?cur=EGP',{waitUntil:'networkidle'});
await p.waitForTimeout(900);
await p.screenshot({ path:'/workspace/rmt/shots/widget.png' });
console.log('widget done');
await b.close();
