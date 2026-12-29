/* BOTIM (Astra Tech) — the rate their own website calculator asks for.
   botim.me/international-transfer loads the AED→EGP rate from a public,
   unauthenticated endpoint (no login, no key): POST {receivingCountry,
   receivingCurrency} to api.payby.com/.../unauth/query-rate. We read the same
   answer the site shows a visitor.

   Honesty rules for this provider:
   - the rate comes back per delivery mode; we take CASH_PICK_UP, the mode the
     site leads with, and we say so in the note;
   - the response carries serviceFee and receivableFee; we carry the larger one
     as the fee so the payout is never overstated. */

export const id = 'botim';
export const url = 'https://botim.me/international-transfer/';
export const payout = ['bank', 'cash', 'app'];

const ENDPOINT = 'https://api.payby.com/cgs/api/remittance/v1/unauth/query-rate';

/* Corridors BOTIM publishes from the UAE (verified 2026-12-29). */
export const CORRIDORS = {
  EGP: ['EG', 'EGP'], INR: ['IN', 'INR'], PKR: ['PK', 'PKR'], PHP: ['PH', 'PHP'],
  BDT: ['BD', 'BDT'], SAR: ['SA', 'SAR'], LKR: ['LK', 'LKR'], NPR: ['NP', 'NPR'], IDR: ['ID', 'IDR'],
  // Egypt paid in US dollars: a second payout currency for the same destination.
  EGPUSD: ['EG', 'USD'],
  PHPUSD: ['PH', 'USD'],
};
/* Rough sanity window per corridor, in units of the destination currency per AED.
   Wide on purpose: it only catches a parse error or the wrong corridor, never a
   real market move. */
const SANE = {
  EGP: [5, 60], INR: [5, 60], PKR: [20, 200], PHP: [5, 40], BDT: [10, 80],
  SAR: [0.5, 2], LKR: [20, 200], NPR: [10, 80], IDR: [1000, 20000],
  EGPUSD: [0.1, 1.2],
  PHPUSD: [0.1, 1.2],
};

export async function fetchRate(page, corridor = 'EGP') {
  const [country, currency] = CORRIDORS[corridor] || CORRIDORS.EGP;
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://botim.me',
      referer: 'https://botim.me/',
      platform: '3',
      'content-language': 'en',
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
    body: JSON.stringify({ receivingCountry: country, receivingCurrency: currency }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`botim HTTP ${res.status}`);
  const j = await res.json();
  if (j?.head && j.head.code && j.head.code !== '200') throw new Error(`botim api ${j.head.code}: ${j.head.msg}`);

  const x = j?.body?.exchangeRate;
  if (!x) throw new Error('botim: no exchangeRate in response');
  if (x.toCountryCode && x.toCountryCode !== country) throw new Error(`botim: wrong corridor ${x.toCountryCode}`);
  if (x.fromCurrencyCode && x.fromCurrencyCode !== 'AED') throw new Error(`botim: wrong source ${x.fromCurrencyCode}`);

  const rate = parseFloat(x.exchangeRate);
  const [lo, hi] = SANE[corridor] || [0.0001, 1000000];
  if (!isFinite(rate) || rate < lo || rate > hi) throw new Error(`implausible AED→${corridor} rate ${x.exchangeRate}`);

  const fee = j?.body?.feeItemInfo || {};
  const service = parseFloat(fee?.serviceFee?.amount ?? '0');
  const receivable = parseFloat(fee?.receivableFee?.amount ?? '0');
  const feeAed = Math.max(isFinite(service) ? service : 0, isFinite(receivable) ? receivable : 0);

  return {
    rate,
    payout: ['cash', 'bank'],
    source_url: url,
    source_ts: new Date().toISOString(),
    note_ar: `سعر استلام كاش من تطبيق بوتيم${feeAed > 0 ? ` · رسوم ${feeAed} درهم` : ''}`,
    _fee: feeAed,
  };
}
