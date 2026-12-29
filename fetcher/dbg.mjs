import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:844}, locale:'ar-AE' });
const p = await ctx.newPage();
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
await p.click('#alertBtn'); await p.waitForTimeout(500);
const d = await p.evaluate(() => {
  const r = (sel) => { const e = document.querySelector(sel); if(!e) return null; const b = e.getBoundingClientRect();
    const cs = getComputedStyle(e); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),z:cs.zIndex,pos:cs.position,pe:cs.pointerEvents,disp:cs.display}; };
  const btn = document.querySelector('#alertSave').getBoundingClientRect();
  const cx = btn.x + btn.width/2, cy = btn.y + btn.height/2;
  const top = document.elementFromPoint(cx, cy);
  return { wrap:r('#sheetWrap'), sheet:r('.sheet'), backdrop:r('.sheet-backdrop'), btn:r('#alertSave'), cx:Math.round(cx), cy:Math.round(cy),
           topEl: top ? (top.id || top.className || top.tagName) : null, vh: window.innerHeight };
});
console.log(JSON.stringify(d,null,1));
await b.close();
