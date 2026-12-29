import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const shots = [
  { name:'mobile-dark', w:390, h:844, theme:'dark', dpr:2, full:true },
  { name:'mobile-light', w:390, h:844, theme:'light', dpr:2, full:true },
  { name:'desktop-dark', w:1440, h:900, theme:'dark', dpr:1, full:false },
  { name:'desktop-light', w:1440, h:900, theme:'light', dpr:1, full:false },
  { name:'mobile-sheet', w:390, h:844, theme:'dark', dpr:2, full:false, sheet:true },
  { name:'mobile-en', w:390, h:844, theme:'light', dpr:2, full:true, en:true },
];
for (const s of shots) {
  const ctx = await b.newContext({ viewport:{width:s.w,height:s.h}, deviceScaleFactor:s.dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(([theme,en]) => localStorage.setItem('thw.prefs.v1', JSON.stringify({lang: en?'en':'ar', theme})), [s.theme, !!s.en]);
  await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
  await p.waitForTimeout(700);
  if (s.sheet) { await p.click('#alertBtn'); await p.waitForTimeout(450); }
  await p.screenshot({ path:`/workspace/rmt/shots/${s.name}.png`, fullPage: s.full });
  console.log(s.name, errs.length?errs.slice(0,3):'ok');
  await ctx.close();
}
await b.close();
