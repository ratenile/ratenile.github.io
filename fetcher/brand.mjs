import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const assets = [['icon',1024,1024,'ratenile-icon-1024'],['cover',1640,856,'ratenile-cover-1640'],['square',1080,1080,'ratenile-square-1080']];
for (const [id,w,h,name] of assets) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:1 });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:8765/brand/brand.html#${id}`, { waitUntil:'networkidle' });
  await p.waitForTimeout(500);
  await p.screenshot({ path:`/workspace/rmt/brand/${name}.png`, clip:{x:0,y:0,width:w,height:h} });
  const box = await p.locator('#'+id).boundingBox();
  console.log(name, JSON.stringify(box));
  await ctx.close();
}
await b.close();
