/* Wise — mid-market reference rate (public JSON, no auth).
   This is the interbank reference, NOT a price Wise offers for a transfer,
   so it feeds the "market" line and never the ranked provider list. */

export const id = 'wise';
export const kind = 'reference';
export const url = 'https://wise.com/rates/live?source=AED&target=EGP';

export async function fetchMarket() {
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'tahweel-rates/1.0 (+rate comparison)' },
  });
  if (!res.ok) throw new Error('wise http ' + res.status);
  const j = await res.json();
  const rate = Number(j.value);
  if (!isFinite(rate) || rate < 5 || rate > 60) throw new Error('implausible wise rate ' + j.value);
  const at = j.time ? new Date(Number(j.time)).toISOString() : new Date().toISOString();
  return { rate, source: 'Wise mid-market', source_url: 'https://wise.com/gb/currency-converter/aed-to-egp-rate', at };
}

/* 7 days of hourly mid-market points — a real series, used for the trend line. */
export async function fetchHistory() {
  const url = 'https://wise.com/rates/history+live?source=AED&target=EGP&length=7&resolution=hourly&unit=day';
  const res = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'tahweel-rates/1.0 (+rate comparison)' },
  });
  if (!res.ok) throw new Error('wise history http ' + res.status);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length < 8) throw new Error('short history');
  // thin to ~56 points to keep the file small
  const step = Math.max(1, Math.floor(rows.length / 56));
  const pts = rows.filter((_, i) => i % step === 0 || i === rows.length - 1).map((r) => ({
    t: Number(r.time),
    v: Number(r.value),
  }));
  return pts;
}
