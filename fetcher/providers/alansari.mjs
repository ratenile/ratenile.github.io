/* Al Ansari Exchange — AED→EGP indicative rate.
   The rate is client-rendered into the "Send Money to Egypt" page:
   "1 AED = 14.47180000 EGP (Indicative exchange rate)" */

export const id = 'alansari';
export const url = 'https://alansariexchange.com/send-money-to-egypt-from-the-uae/';
export const payout = ['bank', 'cash'];

export async function fetchRate(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  // the widget fills in after an admin-ajax call; poll the text for up to ~25s
  const re = /1\s*AED\s*=\s*([0-9]+(?:\.[0-9]+)?)\s*EGP/i;
  for (let i = 0; i < 25; i++) {
    const text = await page.evaluate(() => document.body.innerText).catch(() => '');
    const m = text.match(re);
    if (m) {
      const rate = parseFloat(m[1]);
      if (rate > 5 && rate < 60) return { rate, payout, source_url: url, source_ts: new Date().toISOString() };
    }
    await page.waitForTimeout(1000);
  }
  throw new Error('rate not found on page');
}
