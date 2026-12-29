import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale:'en-AE', viewport:{width:1280,height:900} });
const p = await ctx.newPage();
await p.goto('https://www.alfardanexchange.com/en/', { waitUntil:'domcontentloaded', timeout:40000 });
await p.waitForTimeout(7000);
const info = await p.evaluate(() => {
  const out = [];
  const walk = document.querySelectorAll('tr, li, div');
  for (const el of walk) {
    const tx = (el.innerText || '').trim();
    if (tx.length < 80 && /\bEGP\b/.test(tx) && /[0-9]\.[0-9]{2,}/.test(tx)) {
      out.push({ tag: el.tagName, cls: el.className && el.className.toString().slice(0,60), tx: tx.replace(/\s+/g,' ') });
      if (out.length > 6) break;
    }
  }
  return out;
});
console.log(JSON.stringify(info, null, 1).slice(0, 2000));
await b.close();
