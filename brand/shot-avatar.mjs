import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:1024,height:1024}, deviceScaleFactor:1 });
const p = await ctx.newPage();
await p.goto('file:///workspace/rmt/brand/wa-avatar.html', { waitUntil:'networkidle' });
await p.waitForTimeout(500);
await p.screenshot({ path:'/workspace/rmt/brand/ratenile-whatsapp-1024.png' });
console.log('shot ok');
await b.close();
