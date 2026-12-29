import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const AND='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
for (const [name, ua, lang] of [['live-ios','IOS','ar'],['live-ios-en','IOS','en'],['live-android','AND','ar']]) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent: ua==='IOS'?IOS:AND, locale: lang==='ar'?'ar-AE':'en-US' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  if (lang!=='ar') await p.addInitScript(`localStorage.setItem('rn_lang','${lang}')`);
  await p.goto('https://ratenile.github.io/?v=16',{waitUntil:'networkidle'});
  await p.waitForTimeout(900);
  const st = await p.evaluate(()=>({card:!document.getElementById('installCard').hidden, label:document.getElementById('installGo').textContent.trim(), title:document.querySelector('.install-tx b').textContent.trim()}));
  if (name!=='live-android') await p.click('#installGo').catch(()=>{});
  await p.waitForTimeout(400);
  const steps = await p.isVisible('#stepsIOS');
  await p.screenshot({path:`/workspace/rmt/shots/${name}.png`, fullPage:false});
  console.log(name, JSON.stringify({...st, steps, errs:errs[0]||'none'}));
  await ctx.close();
}
await b.close();
