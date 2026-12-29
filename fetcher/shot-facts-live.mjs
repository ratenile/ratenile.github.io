import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
for (const lang of ['en','tl']) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'en-US' });
  const p = await ctx.newPage();
  await p.addInitScript(`localStorage.setItem('rn_lang','${lang}')`);
  await p.goto('https://ratenile.github.io/?v=17',{waitUntil:'networkidle'});
  await p.waitForTimeout(1000);
  console.log(lang, JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#bestFacts .fact')].map(f=>f.innerText.replace(/\n/g,' | ')))));
  await p.evaluate(()=>document.getElementById('bestFacts').scrollIntoView({block:'center'}));
  await p.waitForTimeout(300);
  await p.screenshot({path:`/workspace/rmt/shots/facts-live-${lang}.png`, fullPage:false});
  await ctx.close();
}
await b.close();
