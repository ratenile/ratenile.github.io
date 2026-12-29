/* Remitly — published corridor facts on their AED→EGP converter page.
   The page ships a `merchandisingFacts` block with the everyday rate for the
   corridor (everydayRateAsLowAs / everydayRateAsHighAs), the promotional
   new-customer rate, and the lowest fee they advertise. Plain HTTP, no browser.

   Honesty rules for this provider:
   - we publish the EVERYDAY rate, never the promo rate, because the promo
     applies to a first transfer only;
   - Remitly's fee depends on the payment method, so the row carries the
     advertised floor (feesAsLowAs) and a note saying so, instead of pretending
     the payout is amount x rate with no fee. */

/* NOT WIRED INTO PROVIDERS YET. Their page publishes the everyday rate and two
   EXPRESS fee entries for ARE→EGY (fixedFee 0 and 600 minor units, i.e. 0 or 6
   AED, one per payment method). Until the fee is modelled per method the row
   would overstate what actually arrives, so it stays out of the visible list. */

export const id = 'remitly';
export const url = 'https://www.remitly.com/ae/en/currency-converter/aed-to-egp-rate';
export const payout = ['bank', 'cash'];

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function facts(html) {
  // Scope to the merchandisingFacts block: the page also carries other
  // corridors' numbers elsewhere, and the first match is not ours.
  const block = (html.match(/"merchandisingFacts"\s*:\s*\{([^}]*)\}/) || [])[1] || '';
  const grab = (k) => {
    const m = block.match(new RegExp(`"${k}"\\s*:\\s*"([^"]+)"`));
    return m ? m[1] : null;
  };
  return {
    everydayLow: grab('everydayRateAsLowAs'),
    everydayHigh: grab('everydayRateAsHighAs'),
    effectiveLow: grab('effectiveRateAsLowAs'),
    feesLow: grab('feesAsLowAs'),
  };
}

/* Sanity window per corridor (destination units per AED). */
const SANE = {
  EGP: [5, 60], INR: [5, 60], PKR: [20, 200], PHP: [5, 40], BDT: [10, 80],
  SAR: [0.5, 2], LKR: [20, 200], NPR: [10, 80],
};

export const CORRIDORS = ['EGP', 'INR', 'PKR', 'PHP', 'BDT', 'SAR', 'LKR', 'NPR'];

export async function fetchRate(page, corridor = 'EGP') {
  const pageUrl = corridor === 'EGP'
    ? url
    : `https://www.remitly.com/ae/en/currency-converter/aed-to-${corridor.toLowerCase()}-rate`;
  const res = await fetch(pageUrl, {
    headers: { 'user-agent': UA, 'accept-language': 'en-AE,en;q=0.9' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`remitly HTTP ${res.status}`);
  const html = await res.text();
  const f = facts(html);

  const lo = f.everydayLow ? parseFloat(f.everydayLow) : NaN;
  const hi = f.everydayHigh ? parseFloat(f.everydayHigh) : NaN;
  if (!isFinite(lo) || !isFinite(hi)) throw new Error('everyday rate not found on the page');
  if (Math.abs(hi - lo) > 0.0001) {
    // A range means the page is quoting several amounts; refuse rather than pick one.
    throw new Error(`everyday rate is a range (${lo}–${hi}), not a single number`);
  }
  const [slo, shi] = SANE[corridor] || [0.0001, 1000000];
  if (lo < slo || lo > shi) throw new Error(`implausible AED→${corridor} rate ${lo}`);

  const promo = f.effectiveLow ? parseFloat(f.effectiveLow) : null;

  return {
    rate: +lo.toFixed(4),
    promo_rate: promo && promo > lo ? +promo.toFixed(4) : null,
    fee_from: f.feesLow ?? null,
    note_ar: 'الرسوم بتتغير حسب طريقة الدفع',
    payout,
    source_url: pageUrl,
    source_ts: new Date().toISOString(),
  };
}
