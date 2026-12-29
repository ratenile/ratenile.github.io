import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
for (const s of [{n:'link-dark',t:'dark'},{n:'link-light',t:'light'}]) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  await p.addInitScript((t)=>localStorage.setItem('thw.prefs.v1', JSON.stringify({lang:'ar',theme:t})), s.t);
  await p.goto('http://127.0.0.1:8765/link.html', { waitUntil:'networkidle' });
  await p.waitForTimeout(500);
  await p.screenshot({ path:`/workspace/rmt/shots/${s.n}.png`, fullPage:true });
  console.log(s.n,'ok');
  await ctx.close();
}
await b.close();
