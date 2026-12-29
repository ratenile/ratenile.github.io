/* Al Fardan Exchange — AED→EGP from their on-site calculator.
   Form: #amount (AED) + #will-get (currency select) → #converted_amount.
   Two prices exist: "Transfer Rate" and "Cash Rate". We take Transfer Rate
   (the one used when money is sent to a bank account) and keep the cash
   rate as a secondary figure when it parses. */

export const id = 'alfardan';
export const url = 'https://www.alfardanexchange.com/en/';
export const payout = ['bank', 'cash'];

async function readAt(page, mode) {
  return page.evaluate((mode) => {
    const amount = document.querySelector('#amount');
    const sel = document.querySelector('#will-get');
    const out = document.querySelector('#converted_amount');
    if (!amount || !sel || !out) return null;
    const radio = document.querySelector(`input.type[value="${mode}"]`);
    if (radio && !radio.checked) radio.click();
    sel.value = 'EGP';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    amount.value = '1000';
    amount.dispatchEvent(new Event('input', { bubbles: true }));
    amount.dispatchEvent(new Event('keyup', { bubbles: true }));
    if (typeof window.convert_currency === 'function') window.convert_currency();
    return { raw: out.value, sel: sel.value };
  }, mode);
}

export async function fetchRate(page) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForSelector('#will-get', { timeout: 25000 });

  const transfer = await readAt(page, 'Transfer Rate');
  await page.waitForTimeout(1500);
  const t2 = await page.evaluate(() => {
    const o = document.querySelector('#converted_amount');
    return o ? o.value : '';
  });

  const value = parseFloat(String(t2 || (transfer && transfer.raw) || '').replace(/,/g, ''));
  if (!isFinite(value) || value <= 0) throw new Error('calculator returned no value');
  const rate = value / 1000;
  if (!(rate > 5 && rate < 60)) throw new Error(`implausible rate ${rate}`);

  let cash = null;
  try {
    const c = await readAt(page, 'Cash Rate');
    await page.waitForTimeout(1200);
    const cv = await page.evaluate(() => {
      const o = document.querySelector('#converted_amount');
      return o ? o.value : '';
    });
    const cn = parseFloat(String(cv).replace(/,/g, ''));
    if (isFinite(cn) && cn > 0) cash = +(cn / 1000).toFixed(4);
  } catch {}

  return {
    rate: +rate.toFixed(4),
    cash_rate: cash,
    payout,
    source_url: url,
    source_ts: new Date().toISOString(),
  };
}
