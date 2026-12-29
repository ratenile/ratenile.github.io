import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const shots = [
  { n:'v3-install', w:390, h:844, theme:'dark', dpr:2, full:true, view:'remit', install:true },
  { n:'v3-desktop-convert', w:1440, h:900, theme:'dark', dpr:1, full:false, view:'convert' },
  { n:'v3-convert-en', w:390, h:844, theme:'light', dpr:2, full:true, view:'convert', en:true },
];
for (const s of shots) {
  const ctx = await b.newContext({ viewport:{width:s.w,height:s.h}, deviceScaleFactor:s.dpr, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(([theme,en,view]) => {
    localStorage.setItem('thw.prefs.v1', JSON.stringify({lang: en?'en':'ar', theme}));
    localStorage.setItem('thw.view', view);
  }, [s.theme, !!s.en, s.view]);
  await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
  await p.waitForTimeout(1000);
  if (s.install) { await p.evaluate(()=>{document.querySelector('#installBar').hidden=false}); await p.waitForTimeout(150); }
  await p.screenshot({ path:`/workspace/rmt/shots/${s.n}.png`, fullPage: s.full });
  console.log(s.n, errs.length?errs.slice(0,2):'ok');
  await ctx.close();
}
// share path: no navigator.share in headless -> clipboard fallback
const ctx = await b.newContext({ viewport:{width:390,height:844}, locale:'ar-AE' });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
await p.click('#shareBtn');
await p.waitForTimeout(700);
console.log('share ->', (await p.textContent('.toast').catch(()=>'no toast')), '| errs', errs.length?errs:'none');
await ctx.close();
await b.close();
