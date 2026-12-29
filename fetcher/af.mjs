import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale:'en-AE', viewport:{width:1280,height:900} });
const p = await ctx.newPage();
for (const u of ['https://www.alfardanexchange.com/en/currency-converter','https://www.alfardanexchange.com/en/']) {
  console.log('#### '+u);
  try { await p.goto(u,{waitUntil:'domcontentloaded',timeout:35000}); await p.waitForTimeout(8000); } catch(e){ console.log('ERR',e.message.slice(0,100)); }
  const t = await p.evaluate(()=>document.body.innerText).catch(()=>'');
  console.log('TITLE', await p.title().catch(()=>''));
  console.log(t.split('\n').filter(l=>/EGP|Egypt|rate/i.test(l)).slice(0,10).join('\n').slice(0,800));
}
await b.close();
