/* LuLu International Exchange — AED→EGP.
   The rate is not in the page HTML: the converter calls a private gateway
   (lieservices.luluone.com:9443) that refuses plain HTTP clients and is
   unreachable from many networks. We render the page and read the widget;
   if it still says "Fetching Data", the provider is reported unavailable
   rather than guessed. */

export const id = 'lulu';
export const url = 'https://luluexchange.com/currency-converter/aed-to-egp/';
export const payout = ['bank', 'cash', 'app'];

export async function fetchRate(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  for (let i = 0; i < 18; i++) {
    const v = await page.evaluate(() => {
      const el = document.querySelector('.currency-to-country-rate1');
      return el ? el.textContent.trim() : '';
    }).catch(() => '');
    const m = String(v).match(/([0-9]{1,2}\.[0-9]{2,6})/);
    if (m) {
      const rate = parseFloat(m[1]);
      if (rate > 5 && rate < 60) {
        // sanity: the page's own conversion table must agree (guards against
        // a stale currency label rendering another corridor's numbers)
        const table = await page.evaluate(() => {
          const el = document.querySelector('#INR_100');
          return el ? el.textContent.trim() : '';
        }).catch(() => '');
        const t = parseFloat(String(table).replace(/,/g, ''));
        const consistent = isFinite(t) && Math.abs(t / 100 - rate) < 0.02;
        if (consistent) return { rate, payout, source_url: url, source_ts: new Date().toISOString() };
        throw new Error(`rate ${rate} disagrees with table ${t}`);
      }
    }
    await page.waitForTimeout(1000);
  }
  throw new Error('widget never filled (gateway unreachable)');
}
