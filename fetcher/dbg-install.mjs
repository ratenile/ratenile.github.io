import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:2, userAgent:IOS, locale:'ar-AE' });
const p = await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
p.on('console',m=>{ if(m.type()==='error') console.log('CONSOLE', m.text().slice(0,120)); });
await p.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{
  const c=document.getElementById('installCard'), g=document.getElementById('installGo');
  const r=g?g.getBoundingClientRect():null;
  return JSON.stringify({cardHidden:c?c.hidden:null, cardDisplay:c?getComputedStyle(c).display:null,
    btnDisplay:g?getComputedStyle(g).display:null, btnRect:r?{w:Math.round(r.width),h:Math.round(r.height),t:Math.round(r.top)}:null,
    stepsIOSHidden:document.getElementById('stepsIOS')?.hidden, stepsOtherHidden:document.getElementById('stepsOther')?.hidden,
    sw: 'serviceWorker' in navigator});
}));
await p.click('#installGo',{timeout:5000}).then(()=>console.log('clicked')).catch(e=>console.log('click failed', e.message.split('\n')[0]));
await p.waitForTimeout(500);
console.log(await p.evaluate(()=>JSON.stringify({ios:document.getElementById('stepsIOS').hidden, other:document.getElementById('stepsOther').hidden, label:document.getElementById('installGo').textContent})));
await b.close();
