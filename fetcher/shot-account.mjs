import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
for (const [page,name] of [['login.html','acc-login'],['profile.html','acc-profile'],['privacy.html','acc-privacy']]) {
  const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/'+page,{waitUntil:'networkidle'});
  await p.waitForTimeout(1500);
  console.log(page, errs.length?('ERR '+errs[0].slice(0,80)):'no-err');
  await p.screenshot({path:`/workspace/rmt/shots/${name}.png`, fullPage:true});
  await ctx.close();
}
await b.close();
