import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const shots = [
  { name: 'mobile-dark', w: 390, h: 844, theme: 'dark', dpr: 2 },
  { name: 'mobile-light', w: 390, h: 844, theme: 'light', dpr: 2 },
  { name: 'desktop-dark', w: 1440, h: 960, theme: 'dark', dpr: 1 },
  { name: 'desktop-light', w: 1440, h: 960, theme: 'light', dpr: 1 },
];
for (const s of shots) {
  const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr, locale: 'ar-AE' });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.addInitScript((theme) => { localStorage.setItem('thw.prefs.v1', JSON.stringify({ lang: 'ar', theme })); }, s.theme);
  await p.goto('http://127.0.0.1:8765/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `/workspace/rmt/shots/${s.name}.png`, fullPage: false });
  console.log(s.name, 'errors:', errs.length ? errs.slice(0,4) : 'none');
  await ctx.close();
}
await b.close();
