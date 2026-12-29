import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
await p.addInitScript(()=>{
  const mm = window.matchMedia.bind(window);
  window.matchMedia = (q) => q.includes('display-mode') ? {matches:true, media:q, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}} : mm(q);
});
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
console.log('installed-mode:', await p.evaluate(()=>JSON.stringify({cardHidden:document.getElementById('installCard').hidden})));
await b.close();
