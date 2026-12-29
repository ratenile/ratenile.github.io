/* Emirates Islamic — published FX board (AED per unit of foreign currency).
   Table: CURRENCY EXCHANGE RATES | BUY (AED) | SELL (AED).
   A customer sending AED and receiving EGP buys EGP from the bank, so the
   applicable price is the SELL column: EGP per AED = 1 / SELL. */

export const id = 'emiratesislamic';
export const url = 'https://www.emiratesislamic.ae/en/foreign-currency/fx';
export const payout = ['bank'];

export async function fetchRate(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  for (let i = 0; i < 20; i++) {
    const row = await page.evaluate(() => {
      const tables = [...document.querySelectorAll('table')];
      for (const t of tables) {
        const head = (t.querySelector('thead') || t).innerText.toUpperCase();
        if (!/SELL/.test(head) || !/BUY/.test(head)) continue;
        for (const tr of t.querySelectorAll('tr')) {
          if (!/\bEGP\b/.test(tr.innerText)) continue;
          const cells = [...tr.querySelectorAll('td')].map((c) => c.innerText.trim());
          if (cells.length >= 3) return cells;
        }
      }
      return null;
    }).catch(() => null);
    if (row) {
      const nums = row.slice(1).map((c) => parseFloat(String(c).replace(/,/g, ''))).filter((n) => isFinite(n) && n > 0);
      if (nums.length >= 2) {
        const [buyAedPerEgp, sellAedPerEgp] = nums;
        const rate = 1 / sellAedPerEgp;
        if (rate > 5 && rate < 60) {
          return { rate: +rate.toFixed(4), buy_rate: +(1 / buyAedPerEgp).toFixed(4), payout, source_url: url, source_ts: new Date().toISOString() };
        }
      }
    }
    await page.waitForTimeout(1000);
  }
  throw new Error('EGP row not found on the FX board');
}
