/* Published service charges, read from providers' own official fee pages.
   Only used for the site's fixed 1,000 AED budget, so the tier is resolved for that amount.
   Al Ansari's table header says "VAT applicable", so UAE VAT (5%) is added on top and the
   note says so. Source: https://alansariexchange.com/bill-payments-service-charge-details/ */
const VAT = 0.05;
const AA_URL = 'https://alansariexchange.com/bill-payments-service-charge-details/';

// tiers: [maxAmountAed or Infinity, feeAed]  (first tier whose max >= amount wins)
const AA = {
  EGP: [[1500, 17.38], [Infinity, 20]],
  INR: [[1000, 18.57], [Infinity, 25.24]],
  PKR: [[740, 21], [Infinity, 0]],
  PHP: [[Infinity, 23.1]],
  BDT: [[1000, 18.57], [Infinity, 25.24]],
  NPR: [[1000, 18.57], [Infinity, 25.24]],
  LKR: [[1000, 18.57], [Infinity, 25.24]],
  IDR: [[Infinity, 23.1]],
};

export function publishedFee(providerId, currency, amountAed = 1000) {
  if (providerId !== 'alansari') return null;
  const tiers = AA[currency];
  if (!tiers) return null;
  const base = tiers.find(([max]) => amountAed <= max)[1];
  const vat = Math.round(base * VAT * 100) / 100;
  const total = Math.round((base + vat) * 100) / 100;
  return {
    fee: total,
    note: base === 0
      ? 'مفيش رسوم على المبلغ ده حسب جدول رسومهم الرسمي'
      : `رسوم ${base.toFixed(2)} درهم + ضريبة 5% = ${total.toFixed(2)} درهم (جدول رسومهم الرسمي)`,
    source_url: AA_URL,
  };
}
