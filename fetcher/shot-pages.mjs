import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const base='http://127.0.0.1:8765/';
const pages = [['business.html','biz-en'],['provider.html?id=botim','prov-en'],['sources.html','src-en']];
for (const [u,name] of pages) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
  await p.addInitScript(()=>localStorage.setItem('rn_lang','en'));
  await p.goto(base+u,{waitUntil:'networkidle'});
  await p.waitForTimeout(700);
  await p.screenshot({ path:`/workspace/rmt/shots/${name}.png`, fullPage:true });
  const left = await p.evaluate(()=>{const ar=(document.body.innerText.match(/[\u0600-\u06FF]{3,}/g)||[]).slice(0,6);return ar;});
  console.log(name, errs.length?errs[0]:'clean', 'arabic-left:', JSON.stringify(left));
  await ctx.close();
}
await b.close();
