import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale:'en-AE', viewport:{width:1280,height:900} });
const p = await ctx.newPage();
await p.goto('https://www.emiratesislamic.ae/en/foreign-currency/fx', { waitUntil:'domcontentloaded', timeout:45000 });
await p.waitForTimeout(8000);
const info = await p.evaluate(() => {
  const out = {};
  // headers of any table
  const tables=[...document.querySelectorAll('table')];
  out.tables = tables.map(t => [...t.querySelectorAll('th')].map(h=>h.innerText.trim()).filter(Boolean).slice(0,8));
  // the row containing EGP
  for (const t of tables) {
    const row=[...t.querySelectorAll('tr')].find(r=>/EGP/.test(r.innerText));
    if (row) out.egpRow = row.innerText.replace(/\s+/g,' ').trim();
  }
  // any dropdown / label text near the converter
  out.labels = [...document.querySelectorAll('label, .label, h3, h4')].map(e=>e.innerText.trim()).filter(t=>/rate|buy|sell|transfer|cash|currency/i.test(t)).slice(0,10);
  return out;
});
console.log(JSON.stringify(info,null,1).slice(0,1500));
await b.close();
