import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const go = async (w,h,dpr,name,full) => {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/directions/xe.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(500);
  await p.screenshot({ path:`/workspace/rmt/shots/xe-mock-${name}.png`, fullPage: full });
  console.log(name, errs.length?errs:'ok');
  await ctx.close();
};
await go(390,844,2,'mobile',true);
await go(1440,900,1,'desktop',false);
await b.close();
