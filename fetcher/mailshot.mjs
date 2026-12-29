import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const pages = [['mail-index', '/'], ['mail-link', '/link.html'], ['mail-sources', '/sources.html']];
for (const [n, path] of pages) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, locale:'ar-AE' });
  const p = await ctx.newPage();
  await p.addInitScript(()=>localStorage.setItem('thw.prefs.v1', JSON.stringify({lang:'ar',theme:'dark'})));
  await p.goto('http://127.0.0.1:8765'+path, { waitUntil:'networkidle' });
  await p.waitForTimeout(700);
  await p.evaluate(()=>window.scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(300);
  await p.screenshot({ path:`/workspace/rmt/shots/${n}.png`, fullPage:false });
  const mail = await p.$$eval('a[href^="mailto:"]', els=>els.map(e=>e.getAttribute('href')));
  console.log(n, mail);
  await ctx.close();
}
await b.close();
