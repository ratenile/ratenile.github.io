/* Reference FX table — open.er-api.com (ExchangeRate-API free tier).
   No API key, one update per day, attribution required. Used for the
   any-to-any converter only; it never feeds the provider ranking. */

export const id = 'fx';
const URL = 'https://open.er-api.com/v6/latest/AED';

export async function fetchFx() {
  const res = await fetch(URL, { headers: { accept: 'application/json', 'user-agent': 'rates-app/1.0 (+rate comparison)' } });
  if (!res.ok) throw new Error('fx http ' + res.status);
  const j = await res.json();
  if (j.result !== 'success' || !j.rates) throw new Error('fx payload ' + (j['error-type'] || 'bad'));
  const rates = {};
  for (const [k, v] of Object.entries(j.rates)) if (typeof v === 'number' && v > 0) rates[k] = v;
  rates.AED = 1;
  return {
    base: 'AED',
    rates,
    updated_at: j.time_last_update_unix ? new Date(j.time_last_update_unix * 1000).toISOString() : new Date().toISOString(),
    next_update_at: j.time_next_update_unix ? new Date(j.time_next_update_unix * 1000).toISOString() : null,
    source: 'ExchangeRate-API (open.er-api.com)',
    attribution_url: 'https://www.exchangerate-api.com',
  };
}
