import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const urls = [
  ['careem','https://www.careem.com/en-ae/pay/send-money-aed-to-egp-rate/'],
  ['tabby','https://tabby.ai/en-AE/global-transfers'],
  ['taptap','https://www.taptapsend.com/en/send-money-to/egypt'],
  ['botim','https://botim.me/international-transfer/'],
  ['comera','https://comerapay.com/'],
];
for (const [id,url] of urls) {
  const ctx = await b.newContext({ viewport:{width:1280,height:900}, locale:'en-AE', userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' });
  const p = await ctx.newPage();
  const api = [];
  p.on('response', async (r) => {
    const u = r.url();
    if (/rate|quote|transfer|fx|exchange|calculator|remit/i.test(u) && /json/i.test(r.headers()['content-type']||'')) {
      try { const t = await r.text(); if (t.length < 4000) api.push(u.slice(0,140)+' :: '+t.slice(0,300)); } catch {}
    }
  });
  try {
    await p.goto(url, { waitUntil:'networkidle', timeout:45000 });
    await p.waitForTimeout(3500);
    const body = await p.evaluate(() => document.body.innerText.replace(/\n+/g,' | ').slice(0,1400));
    console.log('\n#####', id, url);
    console.log('TEXT:', body);
    if (api.length) { console.log('API:'); api.slice(0,6).forEach(a=>console.log('  ', a.replace(/\s+/g,' '))); }
  } catch (e) { console.log('\n#####', id, 'ERR', e.message.slice(0,120)); }
  await ctx.close();
}
await b.close();
