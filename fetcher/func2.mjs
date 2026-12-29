import { chromium } from 'playwright-core';
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--disable-dev-shm-usage'] });
const ctx = await b.newContext({ viewport:{width:390,height:844}, locale:'ar-AE' });
const p = await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8765/', { waitUntil:'networkidle' });
const amt = () => p.$$eval('.amount-group b', els => els.map(e => e.textContent));
console.log('default ->', await amt());
await p.click('.quick-chip[data-amount="5000"]'); await p.waitForTimeout(120);
console.log('5000 ->', await amt());
await p.fill('#amount','250'); await p.waitForTimeout(120);
console.log('250 ->', await amt());
await p.click('#alertBtn'); await p.waitForTimeout(350);
await p.fill('#alertRate','14.40');
try { await p.click('#alertSave', { timeout: 6000 }); console.log('save clicked'); }
catch(e) { console.log('save click FAILED:', e.message.split('\n')[0]); }
await p.waitForTimeout(400);
console.log('sheet closed', !(await p.isVisible('#sheetWrap')));
console.log('stored', await p.evaluate(()=>localStorage.getItem('thw.alert.v1')));
console.log('dot', await p.isVisible('#alertDot'), '| toast', await p.textContent('.toast').catch(()=>'none'));
// close by clicking the empty area
await p.click('#alertBtn'); await p.waitForTimeout(300);
await p.mouse.click(195, 40); await p.waitForTimeout(300);
console.log('closed by outside click', !(await p.isVisible('#sheetWrap')));
await p.click('#langBtn'); await p.waitForTimeout(200);
console.log('dir', await p.evaluate(()=>document.documentElement.dir), '|', (await p.textContent('#resLabel')).trim());
const p2 = await ctx.newPage();
await p2.goto('http://127.0.0.1:8765/sources.html', { waitUntil:'networkidle' });
console.log('sources:', (await p2.title()).trim());
console.log('errors', errs.length?errs:'none');
await b.close();
