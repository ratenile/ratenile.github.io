import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:900}, locale:'en-US' });
const p = await ctx.newPage();
await p.addInitScript(`localStorage.setItem('rn_lang','en')`);
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p.waitForTimeout(600);
console.log(await p.evaluate(()=>JSON.stringify({lang: window.rnI18n.lang(), Ltype: typeof window.rnI18n.L('agoMin'), t: window.rnI18n.t('سعر السوق دلوقتي')})));
await b.close();
