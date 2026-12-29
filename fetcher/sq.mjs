import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:1080,height:1080}, deviceScaleFactor:1 });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8765/brand/brand.html#square', { waitUntil:'networkidle' });
await p.waitForTimeout(500);
await p.screenshot({ path:'/workspace/rmt/brand/ratenile-square-1080.png', clip:{x:0,y:0,width:1080,height:1080} });
console.log('square redone');
await b.close();
