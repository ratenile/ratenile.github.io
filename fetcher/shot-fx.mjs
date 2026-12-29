import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
for (const lang of ['ar','en']) {
  const ctx = await b.newContext({ viewport:{width:390,height:900}, deviceScaleFactor:2, userAgent:IOS, locale: lang==='ar'?'ar-AE':'en-US' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  if (lang!=='ar') await p.addInitScript(`localStorage.setItem('rn_lang','${lang}')`);
  await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
  await p.waitForTimeout(800);
  await p.click('.tabs button[data-tab="cur"]');
  await p.waitForTimeout(1500);
  const st = await p.evaluate(()=>({
    out: document.getElementById('fxOut').innerText,
    rate: document.getElementById('fxRate').innerText,
    when: document.getElementById('fxWhen').innerText,
    src: document.getElementById('fxSrc').innerText,
    from: document.getElementById('fxFrom').value, to: document.getElementById('fxTo').value,
  }));
  console.log(lang, JSON.stringify(st), errs[0]||'no-err');
  await p.screenshot({path:`/workspace/rmt/shots/fx-${lang}.png`, fullPage:false});
  await ctx.close();
}
await b.close();
