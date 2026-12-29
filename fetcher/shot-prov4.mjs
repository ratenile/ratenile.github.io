import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
for (const lang of ['hi','ur','tl','bn']) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  await p.addInitScript((l)=>localStorage.setItem('rn_lang', l), lang);
  await p.goto('http://127.0.0.1:8765/provider.html?id=botim',{waitUntil:'networkidle'});
  await p.waitForTimeout(600);
  const ar = await p.evaluate(()=>(document.body.innerText.match(/[\u0600-\u06FF]{3,}/g)||[]).slice(0,5));
  console.log(lang, JSON.stringify(ar));
  if (lang==='hi') await p.screenshot({path:'/workspace/rmt/shots/prov-hi.png',fullPage:true});
  if (lang==='bn') await p.screenshot({path:'/workspace/rmt/shots/prov-bn.png',fullPage:true});
  await ctx.close();
}
await b.close();
