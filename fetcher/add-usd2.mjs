import fs from 'node:fs/promises';
import * as botim from './providers/botim.mjs';
const OUT = '../data/rates.json';
const d = JSON.parse(await fs.readFile(OUT, 'utf8'));
for (const [cor, dest] of [['EGPUSD','EGP'],['PHPUSD','PHP']]) {
  const r = await botim.fetchRate(null, cor);
  d.corridors[cor] = { currency: 'USD', destination: dest, generated_at: new Date().toISOString(),
    providers: [{ id: 'botim', rate: r.rate, fee_aed: r._fee ?? null, fee_status: 'confirmed', payout: r.payout, source_url: r.source_url, source_ts: r.source_ts, note_ar: r.note_ar, status: 'live' }] };
  console.log(cor, r.rate, 'fee', r._fee);
}
await fs.writeFile(OUT, JSON.stringify(d) + '\n');
