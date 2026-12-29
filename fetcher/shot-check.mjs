import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const pages = [['provider.html?id=botim','prov'],['sources.html','src'],['link.html','link']];
for (const lang of ['ar','hi','ur','tl','bn','en']) {
  for (const [u,name] of pages) {
    const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:1, locale:'ar-AE' });
    const p = await ctx.newPage();
    const errs=[]; p.on('pageerror',e=>errs.push('ERR '+e.message));
    await p.addInitScript((l)=>localStorage.setItem('rn_lang', l), lang);
    await p.goto('http://127.0.0.1:8765/'+u,{waitUntil:'networkidle'});
    await p.waitForTimeout(500);
    const txt = await p.evaluate(()=>document.body.innerText);
    const lat = (txt.match(/[A-Za-z]{4,}/g)||[]).filter(w=>!['RateNile','Rate','Provider','WhatsApp','Bank','Cash','Live','Updated','source','official','page','Paghahambing','Tagalog','English'].includes(w)).slice(0,4);
    const ar = (txt.match(/[\u0600-\u06FF]{3,}/g)||[]).slice(0,4);
    console.log(lang, name, errs.length?errs[0]:'clean', 'latin:', JSON.stringify(lat), 'arabic:', JSON.stringify(ar));
    if (lang==='hi'&&name==='src') await p.screenshot({path:'/workspace/rmt/shots/src-hi.png',fullPage:true});
    await ctx.close();
  }
}
await b.close();
