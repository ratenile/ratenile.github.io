import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const AND = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

async function shot(name, {ua, w=390, h=844, lang='ar', clickBtn=false, standalone=false, fakePrompt=false, full=true}) {
  const ctx = await b.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:2, userAgent:ua, locale: lang==='ar'?'ar-AE':'en-US' });
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  if (lang!=='ar') await p.addInitScript(`localStorage.setItem('rn_lang','${lang}')`);
  if (standalone) await p.emulateMedia({ media:'screen' });
  await p.goto('http://127.0.0.1:8765/index.html', {waitUntil:'networkidle'});
  if (fakePrompt) await p.evaluate(()=>{ const e=new Event('beforeinstallprompt'); e.prompt=()=>{}; e.userChoice=Promise.resolve({outcome:'accepted'}); window.dispatchEvent(e); });
  await p.waitForTimeout(700);
  const visible = await p.isVisible('#installCard');
  const label = await p.textContent('#installGo');
  const stepsIOS = await p.isVisible('#stepsIOS');
  if (clickBtn) { await p.click('#installGo'); await p.waitForTimeout(400); }
  const stepsIOS2 = await p.isVisible('#stepsIOS');
  const stepsOther2 = await p.isVisible('#stepsOther');
  await p.screenshot({path:`/workspace/rmt/shots/${name}.png`, fullPage:full});
  console.log(name, JSON.stringify({visible, label:label.trim(), stepsIOS, stepsIOS2, stepsOther2, errs:errs[0]||'none'}));
  await ctx.close();
}

await shot('install-ios', {ua:IOS});
await shot('install-ios-steps', {ua:IOS, clickBtn:true});
await shot('install-android-prompt', {ua:AND, fakePrompt:true});
await shot('install-android-steps', {ua:AND, clickBtn:true});
await shot('install-en', {ua:IOS, lang:'en'});
await b.close();
