import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
const p = await ctx.newPage();
await p.addInitScript(()=>localStorage.setItem('thw.prefs.v1', JSON.stringify({lang:'ar',theme:'dark'})));
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
const info = await p.evaluate(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if(!el) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    return { sel, textAlign: cs.textAlign, alignSelf: cs.alignSelf, display: cs.display, x: Math.round(r.x), w: Math.round(r.width), dir: cs.direction }; };
  return ['.pending','.disclaimer','.foot-note','.link-quiet','.footer','.card-meta','.amount-input','.amount-field'].map(pick);
});
console.log(JSON.stringify(info,null,1));
await b.close();
