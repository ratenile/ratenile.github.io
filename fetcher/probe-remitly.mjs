const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const curs=['inr','pkr','php','bdt','sar','lkr','npr'];
for (const c of curs) {
  const url=`https://www.remitly.com/ae/en/currency-converter/aed-to-${c}-rate`;
  try {
    const r = await fetch(url,{headers:{'user-agent':UA,'accept-language':'en-AE,en;q=0.9'},signal:AbortSignal.timeout(20000)});
    const html = await r.text();
    const block=(html.match(/"merchandisingFacts"\s*:\s*\{([^}]*)\}/)||[])[1]||'';
    const g=(k)=>{const m=block.match(new RegExp(`"${k}"\\s*:\\s*"([^"]+)"`));return m?m[1]:null;};
    console.log(c.toUpperCase(), r.status, 'everyday', g('everydayRateAsLowAs'), '->', g('everydayRateAsHighAs'), 'promo', g('effectiveRateAsLowAs'), 'fee', g('feesAsLowAs'));
  } catch(e) { console.log(c.toUpperCase(),'ERR',e.message.slice(0,50)); }
}
