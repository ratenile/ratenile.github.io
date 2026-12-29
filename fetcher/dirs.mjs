import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const shot = async (d, w, h, dpr, name, full=true) => {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/directions/', { waitUntil:'networkidle' });
  await p.click(`.bar button[data-d="${d}"]`);
  await p.waitForTimeout(400);
  await p.screenshot({ path:`/workspace/rmt/shots/${name}.png`, fullPage: full });
  console.log(name, errs.length?errs:'ok');
  await ctx.close();
};
await shot('A', 390, 844, 2, 'dir-A-mobile');
await shot('B', 390, 844, 2, 'dir-B-mobile');
await shot('C', 390, 844, 2, 'dir-C-mobile');
await shot('C', 1440, 900, 1, 'dir-C-desktop', false);
await shot('A', 1440, 900, 1, 'dir-A-desktop', false);
await b.close();
