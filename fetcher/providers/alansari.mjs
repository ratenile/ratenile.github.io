/* Al Ansari Exchange — indicative rate per corridor.
   The rate is client-rendered into each "Send Money to X" page:
   "1 AED = 14.47180000 EGP (Indicative exchange rate)"
   Fees come from their published service-charge table (fees-published.mjs). */

export const id = 'alansari';
export const url = 'https://alansariexchange.com/send-money-to-egypt-from-the-uae/';
export const payout = ['bank', 'cash'];

export const CORRIDORS = {
  EGP: { slug: 'egypt', code: 'EGP' },
  INR: { slug: 'india', code: 'INR' },
  PKR: { slug: 'pakistan', code: 'PKR' },
  PHP: { slug: 'philippines', code: 'PHP' },
  BDT: { slug: 'bangladesh', code: 'BDT' },
  LKR: { slug: 'sri-lanka', code: 'LKR' },
  NPR: { slug: 'nepal', code: 'NPR' },
};

export async function fetchRate(page, corridor = 'EGP') {
  const c = CORRIDORS[corridor];
  if (!c) throw new Error(`no alansari page for ${corridor}`);
  const u = `https://alansariexchange.com/send-money-to-${c.slug}-from-the-uae/`;
  await page.goto(u, { waitUntil: 'domcontentloaded', timeout: 45000 });
  // the widget fills in after an admin-ajax call; poll the text for up to ~20s
  const re = new RegExp(`1\\s*AED\\s*=\\s*([0-9]+(?:\\.[0-9]+)?)\\s*${c.code}`, 'i');
  const lo = { EGP: 5, INR: 10, PKR: 30, PHP: 8, BDT: 15, LKR: 40, NPR: 20 }[corridor] || 0.0001;
  const hi = { EGP: 60, INR: 60, PKR: 150, PHP: 40, BDT: 80, LKR: 200, NPR: 120 }[corridor] || 1e6;
  for (let i = 0; i < 20; i++) {
    const text = await page.evaluate(() => document.body.innerText).catch(() => '');
    const m = text.match(re);
    if (m) {
      const rate = parseFloat(m[1]);
      if (rate > lo && rate < hi) return { rate, payout, source_url: u, source_ts: new Date().toISOString() };
    }
    await page.waitForTimeout(1000);
  }
  throw new Error('rate not found on page');
}
