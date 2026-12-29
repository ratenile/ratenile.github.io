import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const shots = [
  { n:'v2-remit-dark', w:390, h:844, theme:'dark', dpr:2, full:true, view:'remit' },
  { n:'v2-convert-dark', w:390, h:844, theme:'dark', dpr:2, full:true, view:'convert' },
  { n:'v2-convert-light', w:390, h:844, theme:'light', dpr:2, full:true, view:'convert' },
  { n:'v2-desktop-convert', w:1440, h:900, theme:'dark', dpr:1, full:false, view:'convert' },
  { n:'v2-install', w:390, h:844, theme:'dark', dpr:2, full:true, view:'remit', install:true },
  { n:'v2-convert-en', w:390, h:844, theme:'light', dpr:2, full:true, view:'convert', en:true },
];
for (const s of shots) {
  const ctx = await b.newContext({ viewport:{width:s.w,height:s.h}, deviceScaleFactor:s.dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,120))});
  await p.addInitScript(([theme,en,view]) => {
    localStorage.setItem('thw.prefs.v1', JSON.stringify({lang: en?'en':'ar', theme}));
    localStorage.setItem('thw.view', view);
  }, [s.theme, !!s.en, s.view]);
  await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
  await p.waitForTimeout(1100);
  if (s.install) { await p.evaluate(()=>{document.querySelector('#installBar').hidden=false}); await p.waitForTimeout(200); }
  await p.screenshot({ path:`/workspace/rmt/shots/${s.n}.png`, fullPage: s.full });
  const txt = await p.evaluate(()=>document.querySelector('#convRate')?.textContent||'');
  console.log(s.n, '| conv:', txt.slice(0,44), '| errs:', errs.length?errs.slice(0,2):'none');
  await ctx.close();
}
await b.close();
