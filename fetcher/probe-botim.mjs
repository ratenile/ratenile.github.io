import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:1280,height:900}, locale:'en-AE' });
const p = await ctx.newPage();
let captured = null;
p.on('request', (r) => {
  if (r.url().includes('query-rate') && !captured) {
    captured = { url:r.url(), method:r.method(), headers:r.headers(), post:r.postData() };
  }
});
await p.goto('https://botim.me/international-transfer/', { waitUntil:'networkidle', timeout:45000 }).catch(()=>{});
await p.waitForTimeout(3000);
console.log('CAPTURED:', JSON.stringify(captured, null, 1).slice(0, 1500));
if (captured) {
  const body = captured.post ? JSON.parse(captured.post) : null;
  console.log('BODY KEYS:', body && Object.keys(body));
}
await b.close();
