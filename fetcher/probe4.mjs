import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const urls = [
  ['mashreq','https://www.mashreq.com/en/uae/neo/foreign-exchange/'],
  ['taptap','https://www.taptapsend.com/en-AE/send-money-to-egypt'],
  ['wu','https://www.westernunion.com/ae/en/currency-converter/aed-to-egp-rate.html'],
];
for (const [name,url] of urls) {
  const ctx = await b.newContext({ userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale:'en-AE', viewport:{width:1280,height:900} });
  const p = await ctx.newPage();
  const js=[];
  p.on('response', async r=>{ const ct=(r.headers()['content-type']||'').toLowerCase(); if(ct.includes('json')){ try{const t=await r.text(); if(/EGP/i.test(t)&&t.length<3000) js.push({u:r.url().slice(0,110),b:t.slice(0,220)});}catch{} } });
  console.log('\n########', name, url);
  try { await p.goto(url,{waitUntil:'domcontentloaded',timeout:35000}); await p.waitForTimeout(7000); } catch(e){ console.log('ERR', e.message.slice(0,80)); }
  const t = await p.evaluate(()=>document.body.innerText).catch(()=>'');
  console.log('EGP lines:', t.split('\n').filter(l=>/EGP/i.test(l)).slice(0,5).join(' || ').slice(0,400));
  js.slice(0,4).forEach(j=>console.log(' json', j.u, '=>', j.b.replace(/\s+/g,' ').slice(0,150)));
  await ctx.close();
}
await b.close();
