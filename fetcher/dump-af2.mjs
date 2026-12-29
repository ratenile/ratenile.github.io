import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', locale:'en-AE', viewport:{width:1280,height:1000} });
const p = await ctx.newPage();
await p.goto('https://www.alfardanexchange.com/en/', { waitUntil:'domcontentloaded', timeout:40000 });
await p.waitForTimeout(6000);
const html = await p.evaluate(() => {
  const all = [...document.querySelectorAll('*')].filter(e => /Transfer Rate/.test(e.textContent||'') && e.children.length < 40);
  const host = all[all.length-1];
  return host ? host.closest('section,div[class*=rate],div[class*=calculator],form')?.outerHTML?.slice(0,4000) || host.outerHTML.slice(0,4000) : 'nf';
});
console.log(html.replace(/\s+/g,' ').slice(0,3500));
await b.close();
