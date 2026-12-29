/* RateNile — per-provider page. Reads ?id= and the same rates.json. */

const EN = () => !!(window.rnI18n && window.rnI18n.lang() !== 'ar');
const NAMES_AR = {
  alansari: 'الأنصاري للصرافة',
  alfardan: 'الفردان للصرافة',
  emiratesislamic: 'بنك الإمارات الإسلامي',
  remitly: 'Remitly',
  botim: 'بوتيم',
  lulu: 'لولو للصرافة',
};
const NAMES_EN = {
  alansari: 'Al Ansari Exchange',
  alfardan: 'Al Fardan Exchange',
  emiratesislamic: 'Emirates Islamic',
  remitly: 'Remitly',
  botim: 'BOTIM',
  lulu: 'LuLu Exchange',
};
const NAMES = new Proxy({}, { get: (_, k) => (EN() ? NAMES_EN[k] : NAMES_AR[k]) });
const PAYOUT_AR = { bank: 'تحويل بنكي', cash: 'كاش', wallet: 'محفظة', app: 'تطبيق' };
const PAYOUT_EN = { bank: 'Bank transfer', cash: 'Cash', wallet: 'Wallet', app: 'App' };
const $ = (s) => document.querySelector(s);
const nfMoney = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nfRate = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const AMOUNT = 1000;

const id = new URLSearchParams(location.search).get('id') || '';
const clock = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? '—' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
};

function chart(history) {
  const box = $('#cBox');
  const pts = (history || []).filter((p) => isFinite(p.r)).sort((a, b) => a.t - b.t);
  if (pts.length < 3) {
    box.innerHTML = '<div class="chart-empty">لسه بنجمّع نقاط السعر من صفحته. الرسمة هتظهر لوحدها بعد كام قراءة.</div>';
    $('#cVal').textContent = pts.length ? nfRate.format(pts[pts.length - 1].r) : '—';
    return;
  }
  $('#cVal').textContent = nfRate.format(pts[pts.length - 1].r);
  const W = 560, H = 170, PAD = 6;
  const vals = pts.map((p) => p.r);
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 0.01;
  const t0 = pts[0].t, t1 = pts[pts.length - 1].t;
  const x = (t) => PAD + ((t - t0) / (t1 - t0 || 1)) * (W - PAD * 2);
  const y = (v) => H - PAD - ((v - min) / span) * (H - PAD * 2);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.r).toFixed(1)}`).join(' ');
  box.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="سعر المزوّد">
    <path d="${line} L${x(t1).toFixed(1)} ${H - PAD} L${x(t0).toFixed(1)} ${H - PAD} Z" fill="#E8B65A" opacity=".12"/>
    <path d="${line}" fill="none" stroke="#E8B65A" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

async function boot() {
  let data;
  try {
    const res = await fetch(`./data/rates.json?t=${Date.now()}`, { cache: 'no-store' });
    data = await res.json();
  } catch {
    $('#pMeta').textContent = EN() ? "We can't read the rates right now." : 'مش قادرين نجيب الأسعار دلوقتي.';
    return;
  }
  const p = (data.providers || []).find((x) => x.id === id);
  if (!p) {
    $('#pName').textContent = 'المزوّد مش موجود';
    $('#pMeta').textContent = 'ارجع للمقارنة واختار مزوّد من الجدول.';
    return;
  }
  document.title = `RateNile — ${NAMES[p.id] || p.id}`;
  const fee = isFinite(p.fee_aed) ? p.fee_aed : 0;
  const payout = p.rate ? Math.max(0, AMOUNT - fee) * p.rate : null;

  $('#pName').textContent = NAMES[p.id] || p.id;
  $('#pMeta').textContent = p.rate
    ? ((window.rnI18n && window.rnI18n.L(p.status === 'stale' ? 'staleUpd' : 'upd', clock(p.source_ts)))
        || `${p.status === 'stale' ? 'آخر سعر معروف' : 'محدّث'} ${clock(p.source_ts)} · المصدر صفحتهم الرسمية`)
    : (EN() ? "We can't read their rate right now" : 'مش لاقيين سعره دلوقتي');
  $('#pRate').textContent = p.rate ? nfRate.format(p.rate) : '—';
  const payKey = { bank: 'payBank', cash: 'payCash', wallet: 'payWallet', app: 'payApp' };
  $('#pPayout').innerHTML = (p.payout || []).map((k) => {
    const loc = window.rnI18n && window.rnI18n.L(payKey[k]);
    return `<span>${loc || PAYOUT_AR[k] || k}</span>`;
  }).join('');

  $('#kRate').textContent = p.rate ? nfRate.format(p.rate) : '—';
  $('#kFee').textContent = fee > 0 ? `${nf0.format(fee)} ${EN() ? 'AED' : 'درهم'}` : (EN() ? 'None' : 'بدون رسوم');
  $('#kPayout').textContent = payout ? `${nfMoney.format(payout)} ${EN() ? 'EGP' : 'جنيه'}` : '—';
  $('#kTs').textContent = clock(p.source_ts);
  const stKey = p.status === 'live' ? 'stLive' : p.status === 'stale' ? 'stStale' : 'stUnavail';
  $('#kStatus').textContent = (window.rnI18n && window.rnI18n.L(stKey))
    || (p.status === 'live' ? 'سعر حقيقي دلوقتي' : p.status === 'stale' ? 'سعر قديم محتفظين بيه' : 'مش متاح');
  const L = (k) => (window.rnI18n && window.rnI18n.L(k)) || null;
  const feeLocalised = p.fee_status === 'confirmed' ? L('feeConfirmed') : (p.fee_note ? L('feeUnknown') : L('feeZero'));
  $('#feeNote').textContent = feeLocalised
    || (p.fee_note
        ? `ملاحظة على الرسوم: ${p.fee_note}. بنحسب بالأسوأ عشان مانوعدكش بحاجة ممكن متوصلكش.`
        : (fee > 0 ? '' : 'المزوّد مش بينشر رسوم على التحويل من الفرع، فبنحسبها صفر.'));

  if (p.source_url) {
    $('#pLink').href = p.source_url;
  } else {
    $('#pLink').style.display = 'none';
  }
  chart(p.history);
}

boot();
