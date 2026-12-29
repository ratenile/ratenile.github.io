/* RateNile — shell logic.
   Data: ./data/rates.json (written every 15 min by the pipeline) and ./data/fx.json.
   Ranking rule: what actually arrives = (amount - fee) x rate. Never by the headline rate. */

const DATA_URL = './data/rates.json';
const FX_URL = './data/fx.json';
const LS_ALERT = 'ratenile.alert.v1';
const LS_TAB = 'ratenile.tab.v1';
const POLL_MS = 5 * 60 * 1000;

const NAMES = {
  alansari: { ar: 'الأنصاري للصرافة', en: 'Al Ansari Exchange', tag: 'صرافة', icon: 'ex' },
  alfardan: { ar: 'الفردان للصرافة', en: 'Al Fardan Exchange', tag: 'صرافة', icon: 'ex' },
  emiratesislamic: { ar: 'بنك الإمارات الإسلامي', en: 'Emirates Islamic', tag: 'بنك', icon: 'bank' },
  remitly: { ar: 'Remitly', en: 'Remitly', tag: 'تطبيق تحويل', icon: 'ex' },
  botim: { ar: 'بوتيم', en: 'BOTIM', tag: 'تطبيق تحويل', icon: 'ex' },
  lulu: { ar: 'لولو للصرافة', en: 'LuLu Exchange', tag: 'صرافة', icon: 'ex' },
};
const nameOf = (id) => {
  const n = NAMES[id];
  if (!n) return id;
  const lang = window.rnI18n ? window.rnI18n.lang() : 'ar';
  return lang === 'ar' ? n.ar : (n.en || n.ar);
};
const PAYOUT_AR = { bank: 'تحويل بنكي', cash: 'كاش', wallet: 'محفظة', app: 'تطبيق' };
const PAYOUT_SHORT = { bank: 'بنكي', cash: 'كاش', wallet: 'محفظة', app: 'تطبيق' };
const PAYOUT_EN = { bank: 'Bank', cash: 'Cash', wallet: 'Wallet', app: 'App' };
const payoutLabel = (k) => (window.rnI18n && window.rnI18n.lang() !== 'ar' ? (PAYOUT_EN[k] || k) : (PAYOUT_SHORT[k] || k));

const ICON = {
  bank: '<svg viewBox="0 0 24 24" fill="none" stroke="#0B0C0E" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 3.5 8h17L12 3.5Z"/><path d="M6.5 11v5.5M12 11v5.5M17.5 11v5.5"/><path d="M3.5 20h17"/></svg>',
  ex: '<svg viewBox="0 0 24 24" fill="none" stroke="#0B0C0E" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h15l-3.4-3.4"/><path d="M20 15.5H5l3.4 3.4"/></svg>',
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const nfMoney = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nfRate = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

const state = {
  data: null,
  fx: null,
  amount: 1000,
  target: 'EGP',
  payout: 'EGP',        // payout currency for the destination (Egypt: EGP or USD)
  tab: 'conv',
  range: '24',
};

/* ---------------- helpers ---------------- */
const parseAmount = (v) => {
  // Arabic and Persian keyboards send their own digits, and Arabic uses U+066B
  // as the decimal separator. Normalise before reading the number.
  let t = String(v)
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[\u066B]/g, '.')
    .replace(/[\u066C,\s\u00A0\u202F]/g, '');
  const n = parseFloat(t.replace(/[^\d.]/g, ''));
  return isFinite(n) && n > 0 ? n : 0;
};

function clockOf(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
}

function agoOf(iso) {
  if (!iso) return '';
  const h = (Date.now() - new Date(iso).getTime()) / 36e5;
  if (!isFinite(h) || h < 0) return '';
  if (h < 1) return 'دلوقتي';
  if (h < 24) return `من ${Math.round(h)} ساعة`;
  return `من ${Math.round(h / 24)} يوم`;
}

const isStale = (p) => p.status === 'stale';

/* A destination can be paid in more than one currency (Egypt: EGP or USD).
   The corridor key is "EGP" for the local currency and "EGPUSD" for the second. */
const SECOND_PAYOUT = { EGP: 'USD', PHP: 'USD' };   // destinations a provider also pays in dollars
const corridorKey = () => (state.payout && state.payout !== state.target ? state.target + state.payout : state.target);
const shownCur = () => (state.payout && state.payout !== state.target ? state.payout : state.target);
const usesCorridor = () => corridorKey() !== 'EGP' && corridorKey() !== state.target;

/* ---------------- ranking ---------------- */
function feeKnown(p) {
  return p.fee_status === 'confirmed';
}

function ranked(amount = state.amount) {
  const list = (state.data?.providers || [])
    .filter((p) => p.rate && isFinite(p.rate))
    .map((p) => {
      const fee = isFinite(p.fee_aed) ? p.fee_aed : 0;
      return { ...p, fee, receive: Math.max(0, amount - fee) * p.rate, stale: isStale(p) };
    });
  // Ranking is by the published rate, the number people see. A stale quote is
  // shown but never ranks above a live one.
  list.sort((a, b) => {
    if (a.stale !== b.stale) return a.stale ? 1 : -1;
    return b.rate - a.rate;
  });
  return list;
}

const bestOf = (list) => list.find((p) => !p.stale) || list[0] || null;

/* ---------------- render: converter ---------------- */
function renderConverter() {
  const list = ranked();
  const best = bestOf(list);
  const amount = state.amount;

  $('#totalOut').textContent = nfMoney.format(amount);

  if (usesCorridor()) {
    const key = corridorKey();
    const c = corridorOf(key);
    const cur = shownCur();
    const bestP = c && c.providers ? c.providers.filter((p) => p.rate && !isStale(p)).sort((a, b) => b.rate - a.rate)[0] : null;
    if (bestP) {
      $('#receive').innerHTML = `${nfMoney.format(amount * bestP.rate)} <small>${cur}</small>`;
      $('#ratePill').innerHTML = `<span>أفضل سعر: 1 درهم = <b>${nfRate.format(bestP.rate)}</b> ${cur}</span>`;
      $('#feeText').innerHTML = `${(window.rnI18n && window.rnI18n.L('highestToday')) || 'أعلى سعر النهارده'} <span>· ${nameOf(bestP.id)}</span>`;
      const chipEl3 = $('#feeChip'); if (chipEl3) { chipEl3.textContent = ''; chipEl3.style.display = 'none'; }
      const f = $('#bestFacts');
      if (f) f.innerHTML = [
        ['السعر', `${nfRate.format(bestP.rate)} ${cur} للدرهم`],
        ['المصدر', nameOf(bestP.id)],
        ['آخر تحديث', clockOf(bestP.source_ts)],
        ['بيتحدّث', 'تلقائيًا خلال اليوم'],
      ].map(([k, v]) => `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
      return;
    }
    const r = state.fx?.rates?.[state.target];
    if (r) {
      $('#receive').innerHTML = `${nfMoney.format(amount * r)} <small>${state.target}</small>`;
      $('#ratePill').innerHTML = `<span>سعر السوق: 1 درهم = <b>${nfRate.format(r)}</b> ${state.target}</span>`;
      $('#feeText').innerHTML = `عروض المزوّدين بتتقرا للمصري بس — <span>باقي العملات سعر سوق</span>`;
      const chipEl2 = $('#feeChip');
      if (chipEl2) { chipEl2.textContent = 'سعر سوق'; chipEl2.style.display = ''; }
      const f = $('#bestFacts');
      if (f) {
        f.innerHTML = [
          ['اللي هيوصلك', `${nfMoney.format(amount * r)} ${state.target}`],
          ['سعر السوق', `${nfRate.format(r)} ${state.target} للدرهم`],
          ['المصدر', 'سعر مرجعي بين البنوك'],
          ['بيتحدّث', 'مرة في اليوم'],
        ].map(([k, v]) => `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
      }
    }
    return;
  }

  if (!best) {
    $('#receive').textContent = '—';
    $('#ratePill').innerHTML = '<span>الأسعار بتتحدّث دلوقتي</span>';
    $('#feeText').innerHTML = 'مفيش عرض متاح دلوقتي — <span>بنحاول تاني تلقائيًا خلال اليوم</span>';
    $('#feeChip').textContent = '—';
    const rn0 = $('#recvNote'); if (rn0) rn0.style.display = 'none';
    return;
  }

  /* Every quote we hold is stale: show no "today's rate" at all. The table
     still lists the old rows, each flagged with its reading time. */
  if (best.stale) {
    const T0 = window.rnI18n;
    const tt0 = (k) => (T0 && T0.t ? T0.t(k) : k);
    const lastTs = list.filter((p) => p.rate && p.source_ts)
      .map((p) => p.source_ts).sort().slice(-1)[0];
    $('#receive').textContent = '—';
    $('#ratePill').innerHTML = `<span>${tt0('مفيش سعر حديث دلوقتي')}${lastTs ? ` · ${tt0('آخر قراءة')} ${clockOf(lastTs)}` : ''}</span>`;
    $('#feeText').textContent = 'الأسعار قديمة — بنحاول نجيب سعر جديد تلقائيًا';
    const chip0 = $('#feeChip');
    if (chip0) { chip0.textContent = ''; chip0.style.display = 'none'; }
    const f0 = $('#bestFacts');
    if (f0) f0.innerHTML = [
      [tt0('المصدر'), nameOf(best.id)],
      [tt0('آخر تحديث'), clockOf(best.source_ts)],
    ].map(([k, v]) => `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
    const rn1 = $('#recvNote'); if (rn1) rn1.style.display = 'none';
    return;
  }

  $('#receive').innerHTML = `${nfMoney.format(amount * best.rate)} <small>${isEn() ? 'EGP' : 'جنيه'}</small>`;
  const bestWord = (window.rnI18n && window.rnI18n.L('bestRate')) || 'أفضل سعر';
  const perAed = (window.rnI18n && window.rnI18n.lang() !== 'ar') ? 'AED =' : 'درهم =';
  $('#ratePill').innerHTML =
    `<span>${bestWord}: 1 ${perAed} <b>${nfRate.format(best.rate)}</b> ${(window.rnI18n && window.rnI18n.lang() !== 'ar') ? 'EGP' : 'جنيه'}</span>` +
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 12.6v-.2"/></svg>`;
  const T = window.rnI18n;
  const head = T ? (T.L('highestToday') || 'أعلى سعر النهارده') : 'أعلى سعر النهارده';
  $('#feeText').innerHTML = `${head} <span>· ${nameOf(best.id)}</span>`;
  const chipEl = $('#feeChip');
  if (chipEl) { chipEl.textContent = ''; chipEl.style.display = 'none'; }

  /* The figure above is amount x rate, before any provider fee, so it says so
     right under the number instead of passing for a guaranteed payout. */
  const rnNote = $('#recvNote');
  if (rnNote) {
    const Tn = window.rnI18n;
    const tn = (k) => (Tn && Tn.t ? Tn.t(k) : k);
    const payKeyOf = { bank: 'payBank', cash: 'payCash', wallet: 'payWallet', app: 'payApp' };
    const pay0 = (best.payout || [])[0];
    const pay = pay0 ? ((Tn && Tn.L && Tn.L(payKeyOf[pay0])) || payoutLabel(pay0)) : '';
    rnNote.style.display = '';
    rnNote.textContent = tn('استرشادي · قبل رسوم المزوّد') + (pay ? ' · ' + pay : '');
  }

  const facts = $('#bestFacts');
  if (facts) {
    const r = state.fx?.rates?.[state.target];
    const tr = (k) => (window.rnI18n && window.rnI18n.t ? window.rnI18n.t(k) : k);
    const bits = state.target === 'EGP' ? [
      [tr('السعر'), `${nfRate.format(best.rate)} ${tr('جنيه للدرهم')}`],
      [tr('المصدر'), nameOf(best.id)],
      [tr('آخر تحديث'), clockOf(best.source_ts)],
      [tr('بيتحدّث'), tr('تلقائيًا خلال اليوم')],
    ] : [
      [tr('اللي هيوصلك'), r ? `${nfMoney.format(amount * r)} ${state.target}` : '—'],
      [tr('سعر السوق'), r ? `${nfRate.format(r)} ${state.target} ${tr('للدرهم')}` : '—'],
      [tr('المصدر'), tr('سعر مرجعي بين البنوك')],
      [tr('بيتحدّث'), tr('مرة في اليوم')],
    ];
    facts.innerHTML = bits.map(([k, v]) =>
      `<div class="fact"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
  }
}

/* ---------------- render: table ---------------- */
function corridorOf(cur) {
  return state.data?.corridors?.[cur] || null;
}

function renderCorridorTable(cur) {
  const body = $('#tableBody');
  const c = corridorOf(cur);
  if (!body) return;
  if (!c || !c.providers || !c.providers.length) {
    body.innerHTML = '';
    return;
  }
  const amount = state.amount;
  const rows = c.providers
    .filter((p) => p.rate && isFinite(p.rate))
    .map((p) => ({ ...p, stale: isStale(p) }))
    .sort((a, b) => {
      if (a.stale !== b.stale) return a.stale ? 1 : -1;
      return b.rate - a.rate;
    });
  if (!rows.length) { body.innerHTML = ''; return; }
  const top = rows.find((p) => !p.stale) || null;
  body.innerHTML = rows.map((p) => {
    const n = NAMES[p.id] || { ar: p.id, tag: '', icon: 'ex' };
    const pays = (p.payout || []).map((k) => payoutLabel(k)).join(' · ');
    const tag = p === top ? `<span class="badge">${(window.rnI18n && window.rnI18n.L('best')) || 'الأفضل'}</span>` : '';
    return `
      <a class="tr${p === top ? ' best' : (p.stale ? ' down' : '')}" href="${p.source_url || '#'}" target="_blank" rel="noopener">
        <div class="who">
          <div class="av">${ICON[n.icon] || ICON.ex}</div>
          <div>
            <div class="nm">${nameOf(p.id)}${tag}</div>
            <div class="tg">${pays || n.tag} · ${clockOf(p.source_ts)}</div>
          </div>
        </div>
        <div class="num">${nfRate.format(p.rate)}</div>
      </a>`;
  }).join('');
  const note = $('#cmpNote');
  if (note) {
    note.textContent = rows.length < 3
      ? `المسار ده عليه ${rows.length === 1 ? 'مزوّد واحد' : rows.length + ' مزوّدين'} بس بنقدر نقرا سعرهم. بنضيف الباقي واحد واحد لما نلاقي مصدر نقدر نتأكد منه.`
      : '';
  }
}

function renderTable() {
  const body = $('#tableBody');
  if (!body) return;
  if (usesCorridor()) { renderCorridorTable(corridorKey()); return; }
  const list = ranked();
  if (!list.length) {
    body.innerHTML = '<div class="tr"><div style="grid-column:1/-1;font-size:12px;color:#7C8079">الأسعار بتتحدّث دلوقتي — ارجع بعد دقيقة.</div></div>';
    return;
  }
  const top = bestOf(list);
  body.innerHTML = list.map((p) => {
    const n = NAMES[p.id] || { ar: p.id, tag: '', icon: 'ex' };
    const pays = (p.payout || []).map((k) => payoutLabel(k)).join(' · ');
    const tag = p === top ? `<span class="badge">${(window.rnI18n && window.rnI18n.L('best')) || 'الأفضل'}</span>` : '';
    return `
      <a class="tr${p === top ? ' best' : (p.stale ? ' down' : '')}" href="./provider.html?id=${encodeURIComponent(p.id)}">
        <div class="who">
          <div class="av">${ICON[n.icon] || ICON.ex}</div>
          <div>
            <div class="nm">${nameOf(p.id)}${tag}</div>
            <div class="tg">${clockOf(p.source_ts)}${p.stale ? ' · ' + ((window.rnI18n && window.rnI18n.L('stale')) || 'قديم') : ''}${pays ? ' · ' + pays : ''}</div>
          </div>
        </div>
        <div class="num">${nfRate.format(p.rate)}</div>
      </a>`;
  }).join('');
  const note = $('#cmpNote');
  if (note) {
    note.textContent = rows.length < 3
      ? `المسار ده عليه ${rows.length === 1 ? 'مزوّد واحد' : rows.length + ' مزوّدين'} بس بنقدر نقرا سعرهم. بنضيف الباقي واحد واحد لما نلاقي مصدر نقدر نتأكد منه.`
      : '';
  }
}

function renderTable() {
  const body = $('#tableBody');
  if (!body) return;
  if (usesCorridor()) { renderCorridorTable(corridorKey()); return; }
  const list = ranked();
  if (!list.length) {
    body.innerHTML = '<div class="tr"><div style="grid-column:1/-1;font-size:12px;color:#7C8079">الأسعار بتتحدّث دلوقتي — ارجع بعد دقيقة.</div></div>';
    return;
  }
  const top = bestOf(list);
  body.innerHTML = list.map((p) => {
    const n = NAMES[p.id] || { ar: p.id, tag: '', icon: 'ex' };
    const pays = (p.payout || []).map((k) => payoutLabel(k)).join(' · ');
    const cls = p === top ? ' best' : '';
    const tag = (p === top && !p.stale) ? `<span class="badge">${(window.rnI18n && window.rnI18n.L('best')) || 'الأفضل'}</span>` : '';
    return `
      <a class="tr${cls}${p.stale ? ' down' : ''}" href="./provider.html?id=${encodeURIComponent(p.id)}">
        <div class="who">
          <div class="av">${ICON[n.icon] || ICON.ex}</div>
          <div>
            <div class="nm">${nameOf(p.id)}${tag}</div>
            <div class="tg">${clockOf(p.source_ts)}${p.stale ? ' · ' + ((window.rnI18n && window.rnI18n.L('stale')) || 'قديم') : ''}${pays ? ' · ' + pays : ''}</div>
          </div>
        </div>
        <div class="num">${nfRate.format(p.rate)}</div>
      </a>`;
  }).join('');
  const note = $('#cmpNote');
  if (note) {
    const missing = (state.data?.providers || []).filter((p) => !p.rate);
    const T = window.rnI18n;
    const bits = [T ? (T.L('noteRank') || 'الترتيب بالسعر الأعلى. الرسوم بتختلف من مزوّد للتاني وبتلاقيها في صفحة كل مزوّد.') : 'الترتيب بالسعر الأعلى. الرسوم بتختلف من مزوّد للتاني وبتلاقيها في صفحة كل مزوّد.'];
    if (missing.length) {
      const names = missing.map((p) => nameOf(p.id)).join((window.rnI18n && window.rnI18n.lang() !== 'ar') ? ', ' : ' و ');
      const live = T && T.L('noteMissing', names);
      bits.push(live || `${names} مش لاقيين سعرهم دلوقتي، فمش بنحطهم.`);
    }
    note.textContent = bits.join(' ');
  }
}

/* ---------------- render: chart ---------------- */
function marketSeries() {
  const h = state.data?.market?.history || [];
  // market history carries {t, v}; provider history carries {t, r}
  return h.map((p) => ({ t: p.t, r: p.r ?? p.v })).filter((p) => isFinite(p.r)).sort((a, b) => a.t - b.t);
}

function bestSeries(market) {
  const provs = (state.data?.providers || []).filter((p) => Array.isArray(p.history) && p.history.length);
  if (!provs.length || !market.length) return [];
  const out = [];
  for (const m of market) {
    let best = null;
    for (const p of provs) {
      const pts = p.history.filter((x) => x.t <= m.t);
      const last = pts[pts.length - 1];
      const r = last ? (last.r ?? last.v) : null;
      if (r && (!best || r > best.r)) best = { r };
    }
    if (best) out.push({ t: m.t, r: best.r });
  }
  return out;
}

function drawChart() {
  const box = $('#chartBox');
  if (!box) return;
  const all = marketSeries();
  const cutoff = state.range === 'all' ? 0 : Date.now() - Number(state.range) * 36e5;
  const market = all.filter((p) => p.t >= cutoff);
  const best = bestSeries(all).filter((p) => p.t >= cutoff);

  $('#chartVal').textContent = best.length ? nfRate.format(best[best.length - 1].r) : '—';

  if (market.length < 3) {
    box.innerHTML = '<div class="chart-empty">الرسمة بتتجمّع. بنسجّل نقطة تلقائيًا خلال اليوم، وبتبدأ ترسم لوحدها بعد شوية قراءات.</div>';
    return;
  }
  const W = 560, H = 190, PAD = 6;
  const enough = best.length >= 2;
  const vals = market.map((p) => p.r).concat(enough ? best.map((p) => p.r) : []);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || 0.01;
  const t0 = market[0].t, t1 = market[market.length - 1].t;
  const x = (t) => PAD + ((t - t0) / (t1 - t0 || 1)) * (W - PAD * 2);
  const y = (v) => H - PAD - ((v - min) / span) * (H - PAD * 2);
  const path = (arr) => arr.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${y(p.r).toFixed(1)}`).join(' ');
  const area = enough
    ? `${path(best)} L${x(best[best.length - 1].t).toFixed(1)} ${H - PAD} L${x(best[0].t).toFixed(1)} ${H - PAD} Z`
    : '';
  const note = enough ? '' : '<div class="chart-note">خط أفضل عرض هيبدأ يظهر بعد ما نجمع قراءات أكتر من المزوّدين.</div>';
  box.innerHTML = `
    <svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="تغيّر السعر">
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E8B65A" stop-opacity=".28"/>
        <stop offset="100%" stop-color="#E8B65A" stop-opacity="0"/>
      </linearGradient></defs>
      ${area ? `<path d="${area}" fill="url(#g)"/>` : ''}
      <path d="${path(market)}" fill="none" stroke="#9AA0A6" stroke-width="1.6" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
      ${enough ? `<path d="${path(best)}" fill="none" stroke="#E8B65A" stroke-width="2.4" vector-effect="non-scaling-stroke"/>` : ''}
    </svg>
    <div class="chart-scale"><span>أعلى ${nfRate.format(max)}</span><span>أدنى ${nfRate.format(min)}</span></div>${note}`;
}

/* ---------------- alerts ---------------- */
function readAlert() {
  try { return JSON.parse(localStorage.getItem(LS_ALERT) || 'null'); } catch { return null; }
}
function writeAlert(v) {
  try { v ? localStorage.setItem(LS_ALERT, JSON.stringify(v)) : localStorage.removeItem(LS_ALERT); } catch {}
}

function renderAlert() {
  const box = $('#alertState');
  if (!box) return;
  const a = readAlert();
  const best = bestOf(ranked());
  if (!a) {
    box.classList.remove('on');
    box.textContent = 'مفيش تنبيه مفعّل دلوقتي.';
    return;
  }
  const hit = best && best.rate >= a.target;
  box.classList.toggle('on', !!hit);
  box.innerHTML = hit
    ? `وصل! أفضل عرض دلوقتي <b>${nfRate.format(best.rate)}</b> — هدفك كان ${nfRate.format(a.target)}.`
    : `التنبيه مفعّل على <b>${nfRate.format(a.target)}</b> · أفضل عرض دلوقتي ${best ? nfRate.format(best.rate) : '—'}`;
}

function checkAlert() {
  const a = readAlert();
  if (!a) return;
  const best = bestOf(ranked());
  if (!best || best.rate < a.target) return;
  const last = a.lastFired || 0;
  if (Date.now() - last < 3 * 36e5) return;
  writeAlert({ ...a, lastFired: Date.now() });
  const msg = `RateNile: أفضل عرض وصل ${nfRate.format(best.rate)} جنيه للدرهم (هدفك ${nfRate.format(a.target)})`;
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('RateNile', { body: msg, icon: './icon.svg' });
    }
  } catch {}
  renderAlert();
}

/* ---------------- data ---------------- */
async function loadData() {
  try {
    const res = await fetch(`${DATA_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
  } catch (e) {
    console.warn('rates load failed', e);
    return false;
  }
  if (!state.fx) {
    fetch(FX_URL, { cache: 'force-cache' }).then((r) => r.ok ? r.json() : null)
      .then((j) => { if (j) { state.fx = j; fillTargets(); renderConverter(); } })
      .catch(() => {});
  }
  renderAll();
  return true;
}

const COUNTRIES = {
  EGP: ['مصر', '🇪🇬', 'EG'], SAR: ['السعودية', '🇸🇦', 'SA'], AED: ['الإمارات', '🇦🇪', 'AE'], USD: ['أمريكا', '🇺🇸', 'US'],
  EUR: ['أوروبا', '🇪🇺', 'EU'], GBP: ['بريطانيا', '🇬🇧', 'GB'], KWD: ['الكويت', '🇰🇼', 'KW'], QAR: ['قطر', '🇶🇦', 'QA'],
  OMR: ['عمان', '🇴🇲', 'OM'], BHD: ['البحرين', '🇧🇭', 'BH'], JOD: ['الأردن', '🇯🇴', 'JO'], TRY: ['تركيا', '🇹🇷', 'TR'],
  INR: ['الهند', '🇮🇳', 'IN'], PKR: ['باكستان', '🇵🇰', 'PK'], PHP: ['الفلبين', '🇵🇭', 'PH'], IDR: ['إندونيسيا', '🇮🇩', 'ID'],
  BDT: ['بنغلاديش', '🇧🇩', 'BD'], LKR: ['سريلانكا', '🇱🇰', 'LK'], NGN: ['نيجيريا', '🇳🇬', 'NG'], KES: ['كينيا', '🇰🇪', 'KE'],
  CNY: ['الصين', '🇨🇳', 'CN'], CAD: ['كندا', '🇨🇦', 'CA'], AUD: ['أستراليا', '🇦🇺', 'AU'], JPY: ['اليابان', '🇯🇵', 'JP'],
  CHF: ['سويسرا', '🇨🇭', 'CH'], SEK: ['السويد', '🇸🇪', 'SE'], NOK: ['النرويج', '🇳🇴', 'NO'], DKK: ['الدنمارك', '🇩🇰', 'DK'],
  ZAR: ['جنوب أفريقيا', '🇿🇦', 'ZA'], BRL: ['البرازيل', '🇧🇷', 'BR'], MXN: ['المكسيك', '🇲🇽', 'MX'], RUB: ['روسيا', '🇷🇺', 'RU'],
  THB: ['تايلاند', '🇹🇭', 'TH'], MYR: ['ماليزيا', '🇲🇾', 'MY'], SGD: ['سنغافورة', '🇸🇬', 'SG'], HKD: ['هونج كونج', '🇭🇰', 'HK'],
};
const curNameAr = (c) => (typeof CUR_AR !== 'undefined' && CUR_AR[c]) || c;
const isEn = () => !!(window.rnI18n && window.rnI18n.lang() !== 'ar');
let CUR_EN = null;
try {
  const dn = new Intl.DisplayNames(['en'], { type: 'currency' });
  CUR_EN = (c) => { try { return dn.of(c) || c; } catch (e) { return c; } };
} catch (e) { CUR_EN = (c) => c; }
const curName = (c) => {
  const lang = window.rnI18n ? window.rnI18n.lang() : 'ar';
  if (lang === 'ar') return curNameAr(c);
  try {
    const dn = new Intl.DisplayNames([lang === 'en' ? 'en' : lang], { type: 'currency' });
    return dn.of(c) || CUR_EN(c);
  } catch (e) { return CUR_EN(c); }
};
const countryName = (c) => (typeof CUR_COUNTRY_AR !== 'undefined' && CUR_COUNTRY_AR[c])
  || (COUNTRIES[c] || [c, '🌍'])[0];
const countryFlag = (c) => (COUNTRIES[c] || [c, '🌍'])[1];

function paintDest() {
  const t = state.target;
  const lbl = $('#destLabel'), flag = $('#destFlag'), cur = $('#destCur'), pay = $('#payFlag');
  if (lbl) lbl.textContent = isEn() ? t : countryName(t);
  if (cur) cur.textContent = t;
  if (flag) {
    flag.className = t === 'EGP' ? 'flag eg' : 'flag';
    flag.innerHTML = t === 'EGP' ? '' : `<span class="em code">${(COUNTRIES[t] || ['', t])[2] || t.slice(0, 2)}</span>`;
  }
  if (pay) {
    pay.className = t === 'EGP' ? 'flag flagbtn eg' : 'flag flagbtn';
    pay.innerHTML = t === 'EGP' ? '' : `<span class="em code">${(COUNTRIES[t] || ['', t])[2] || t.slice(0, 2)}</span>`;
  }
}

function fillTargets() {
  const sel = $('#target');
  if (!sel || !state.fx?.rates) return;
  const codes = ['EGP', ...Object.keys(state.fx.rates).filter((c) => c !== 'EGP').sort()];
  sel.innerHTML = codes.map((c) =>
    `<option value="${c}"${c === state.target ? ' selected' : ''}>${countryName(c)} — ${c}</option>`).join('');
  paintDest();
}

function flagHtml(cur) {
  return cur === 'EGP'
    ? '<div class="flag eg"></div>'
    : `<div class="flag"><span class="em code">${(COUNTRIES[cur] || ['', '', cur.slice(0, 2)])[2]}</span></div>`;
}

function pickerCodes() {
  const rates = Object.keys(state.fx?.rates || {});
  const set = new Set(['EGP', ...rates]);
  return [...set];
}

/* suggestions / complaints: compose once, send by email or WhatsApp */
function bindSuggestions() {
  const type = $('#suggType');
  const text = $('#suggText');
  const contact = $('#suggContact');
  const mail = $('#suggMail');
  const wa = $('#suggWa');
  const note = $('#suggNote');
  if (!type || !text || !mail || !wa) return;

  let kind = 'اقتراح';
  type.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-t]');
    if (!b) return;
    kind = b.dataset.t;
    type.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
  });

  const compose = () => {
    const msg = (text.value || '').trim();
    const who = (contact.value || '').trim();
    return [
      `${kind} من RateNile`,
      '',
      msg,
      who ? `\nمن: ${who}` : '',
      `\nالصفحة: ${location.href}`,
      `الوقت: ${new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dubai' })}`,
    ].filter(Boolean).join('\n');
  };

  const refresh = () => {
    const msg = compose();
    mail.href = `mailto:Ratenile@outlook.com?subject=${encodeURIComponent(`RateNile — ${kind}`)}&body=${encodeURIComponent(msg)}`;
    wa.href = `https://wa.me/971561260125?text=${encodeURIComponent(msg).replace(/%20/g, '+')}`;
    const empty = !(text.value || '').trim();
    note.classList.toggle('warn', empty);
    note.textContent = empty
      ? 'اكتب رسالتك الأول، وبعدين اختار تبعت على الإيميل ولا واتساب.'
      : 'الزرار بيفتح تطبيق الإيميل أو واتساب عندك والرسالة جاهزة — إنت اللي بتدوس إرسال.';
  };

  [text, contact].forEach((el) => el.addEventListener('input', refresh));
  [mail, wa].forEach((a) => a.addEventListener('click', (e) => {
    if (!(text.value || '').trim()) { e.preventDefault(); refresh(); text.focus(); }
  }));
  refresh();
}

function openPicker() {
  const sheet = $('#countrySheet');
  const list = $('#countryList');
  if (!sheet || !list) return;
  const norm = (t) => (t || '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىي]/g, 'ي')
    .replace(/[\u064B-\u0652]/g, '').trim();
  const coll = new Intl.Collator('ar', { sensitivity: 'base' });
  const codes = pickerCodes().sort((a, b) => {
    if (a === 'EGP') return -1;
    if (b === 'EGP') return 1;
    return coll.compare(norm(isEn() ? curName(a) : countryName(a)), norm(isEn() ? curName(b) : countryName(b)));
  });
  list.innerHTML = codes.map((c) => `
    <button class="crow${c === state.target ? ' on' : ''}" type="button" data-cur="${c}">
      ${flagHtml(c)}
      <span class="nm">
        <span class="cur-name">${curName(c)}</span>
        <span class="cur-country">${isEn() ? c : countryName(c)}</span>
      </span>
      <span class="cur">${c}</span>
      <span class="tick">${c === state.target ? '✓' : ''}</span>
    </button>`).join('');
  list.querySelectorAll('.crow').forEach((b) => {
    b.addEventListener('click', () => {
      const cur = b.dataset.cur;
      closePicker();
      if (cur === state.target) return;
      state.target = cur;
      state.payout = cur;
      const sel = $('#target');
      if (sel) sel.value = cur;
      paintDest();
      paintPaySeg();
      renderConverter();
      paintCorridorNote();
      renderTable();
    });
  });
  sheet.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closePicker() {
  const sheet = $('#countrySheet');
  if (!sheet) return;
  sheet.hidden = true;
  document.body.style.overflow = '';
}

function paintCorridorNote() {
  const note = $('#corrNote'), table = $('#cmpTable');
  if (!note || !table) return;
  const c = usesCorridor() ? corridorOf(corridorKey()) : null;
  if (!usesCorridor()) {
    note.hidden = true; table.hidden = false;
  } else if (c && c.providers && c.providers.length) {
    note.hidden = true; table.hidden = false;
  } else {
    note.hidden = false; table.hidden = true;
    note.innerHTML = `لسه محدناش مسار ${countryName(state.target)} من صفحة مزوّد بنثق فيه — عشان كده مش بنعرض عروض هنا. <br>اللي فوق سعر سوق مرجعي بين البنوك، مش عرض من مزوّد.`;
  }
}

function paintPaySeg() {
  const seg = $('#paySeg');
  if (!seg) return;
  const second = SECOND_PAYOUT[state.target];
  const show = !!second;
  seg.hidden = !show;
  if (show) {
    const btns = seg.querySelectorAll('button');
    if (btns[0]) { btns[0].dataset.pay = state.target; btns[0].textContent = curName(state.target); }
    if (btns[1]) { btns[1].dataset.pay = second; btns[1].textContent = curName(second); }
  }
  const dc = $('#destCur');
  if (dc) dc.textContent = shownCur();
  if (!show) return;
  const cur = state.payout === second ? second : state.target;
  seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.pay === cur));
}

function renderAll() {
  paintCorridorNote();
  paintPaySeg();
  renderConverter();
  renderTable();
  drawChart();
  renderAlert();
  const gen = state.data?.generated_at;
  const foot = $('#footLine');
  if (foot && gen) {
    const T = window.rnI18n;
    const mins = Math.round((Date.now() - Date.parse(gen)) / 60000);
    const agoTxt = (T && T.L('agoMin', mins)) || agoOf(gen);
    const live = T && T.L('foot', clockOf(gen), agoTxt);
    foot.textContent = live || `الأسعار استرشادية وبتتغير خلال اليوم · آخر قراءة ${clockOf(gen)} (${agoOf(gen)}) · أكّد السعر مع المزوّد قبل ما تبعت.`;
  }
  checkAlert();
  if (window.rnI18n) window.rnI18n.apply();
}

/* ---------------- interactions ---------------- */
document.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('#paySeg button');
  if (!b) return;
  state.payout = b.dataset.pay;
  paintPaySeg();
  paintCorridorNote();
  renderConverter();
  renderTable();
  if (window.rnI18n) window.rnI18n.apply();
});
function setTab(name) {
  state.tab = name;
  document.documentElement.dataset.tab = name;
  $$('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  $$('.panel').forEach((p) => p.classList.toggle('on', p.id === `p-${name}`));
  try { localStorage.setItem(LS_TAB, name); } catch {}
  if (name === 'chart') drawChart();
  if (name === 'cmp') { paintCorridorNote(); renderTable(); }
  if (name === 'cur') renderFx();
}

function bind() {
  const input = $('#amount');
  input.addEventListener('input', () => {
    state.amount = parseAmount(input.value);
    renderConverter();
    renderTable();
    renderAlert();
  });
  input.addEventListener('blur', () => {
    input.value = nf0.format(state.amount || 0);
  });

  $('#payFlag')?.addEventListener('click', openPicker);
  bindSuggestions();
  $('#brandHome')?.addEventListener('click', (e) => {
    e.preventDefault();
    setTab('conv');
    closePicker();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('#destRow')?.addEventListener('click', openPicker);
  $('#destRow')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPicker(); } });
  $('#countrySheet')?.addEventListener('click', (e) => { if (e.target.dataset.close) closePicker(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePicker(); });

  $('#target').addEventListener('change', (e) => {
    state.target = e.target.value;
    state.payout = e.target.value;   // reset the payout currency to the destination's own
    paintDest();
    paintPaySeg();
    renderConverter();
    paintCorridorNote();
    renderTable();
  });

  $$('.tabs button').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $$('[data-jump]').forEach((b) => b.addEventListener('click', () => {
    setTab(b.dataset.jump);
    $('.tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  $('#goCompare').addEventListener('click', () => {
    setTab('cmp');
    $('.tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $$('.modes button').forEach((b) => b.addEventListener('click', () => {
    $$('.modes button').forEach((x) => x.classList.toggle('on', x === b));
    if (b.dataset.mode === 'conv') {
      state.target = state.target === 'EGP' ? 'USD' : 'EGP';
      $('#target').value = state.target;
      paintDest();
      renderConverter();
      paintCorridorNote();
      renderTable();
    }
  }));

  $('#rangeBtns')?.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.range = b.dataset.range;
    $$('#rangeBtns button').forEach((x) => x.classList.toggle('on', x === b));
    drawChart();
  });

  $('#alertSave')?.addEventListener('click', async () => {
    const v = parseFloat(String($('#alertVal').value).replace(/[^\d.]/g, ''));
    if (!isFinite(v) || v <= 0) {
      $('#alertState').textContent = 'اكتب سعر صحيح الأول، مثلاً 14.60.';
      return;
    }
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch {}
    writeAlert({ target: v, at: Date.now() });
    renderAlert();
    const granted = 'Notification' in window && Notification.permission === 'granted';
    $('#alertState').textContent += granted
      ? ''
      : ' (التنبيه هيبان جوه الصفحة — الإشعارات على الجهاز متوقفة من المتصفح.)';
  });

  $('#alertOff')?.addEventListener('click', () => {
    writeAlert(null);
    $('#alertVal').value = '';
    renderAlert();
  });
}

/* ---------------- boot ---------------- */
(function boot() {
  try {
    const hash = (location.hash || '').replace('#', '');
    const savedTab = localStorage.getItem(LS_TAB);
    if (['conv', 'cur', 'cmp', 'chart', 'alert'].includes(hash)) setTab(hash);
    else setTab('cur');
  } catch {}
  bind();
  loadData().then((ok) => {
    if (typeof renderFx === 'function') renderFx();
    if (!ok) {
      $('#feeText').textContent = 'مش قادرين نجيب الأسعار دلوقتي — بنحاول تاني.';
    }
  });
  setInterval(loadData, POLL_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') loadData();
  });
})();

/* ---------------- any-to-any converter ----------------
   The market rate comes from fxratesapi.com, which refreshes every few
   minutes and allows browser calls. When that call fails we fall back to the
   daily reference table the pipeline already ships, and say so. */
const FX_API = 'https://api.fxratesapi.com/latest?base=USD';
const FX_TTL = 60000;
const fx = { live: null, at: 0, from: 'AED', to: 'EGP', amount: 1000, busy: false };

const fxPopular = ['USD','AED','EGP','EUR','GBP','SAR','INR','PKR','PHP','BDT','LKR','NPR','IDR','KWD','QAR','OMR','BHD','JOD','TRY','CNY','JPY','CAD','AUD','CHF','SEK','NOK','DKK','PLN','RUB','ZAR','NGN','KES','MAD','TND','DZD','SGD','HKD','MYR','THB','BRL','MXN'];

function fxList() {
  const all = Object.keys(state.fx?.rates || {});
  const rest = all.filter((c) => !fxPopular.includes(c) && /^[A-Z]{3}$/.test(c)).sort();
  return [...fxPopular.filter((c) => c === 'AED' || all.includes(c) || fxPopular.includes(c)), ...rest];
}

function fxFillSelect(el, value) {
  if (!el) return;
  const list = fxList();
  el.innerHTML = list.map((c) => `<option value="${c}">${c} · ${curName(c)}</option>`).join('');
  el.value = value;
}

async function fxRefresh() {
  if (fx.busy) return;
  fx.busy = true;
  try {
    const res = await fetch(FX_API, { headers: { accept: 'application/json' } });
    if (!res.ok) throw new Error('http ' + res.status);
    const j = await res.json();
    if (!j || !j.rates || !j.rates.USD) throw new Error('payload');
    fx.live = j.rates;
    fx.at = j.timestamp ? j.timestamp * 1000 : Date.now();
  } catch (e) {
    fx.live = null;
  } finally {
    fx.busy = false;
  }
  renderFx();
}

function fxRateFor(from, to) {
  if (fx.live) {
    const a = fx.live[from], b = fx.live[to];
    if (a > 0 && b > 0) return { rate: b / a, live: true };
  }
  const base = state.fx?.rates || {};
  const a = base[from], b = base[to];
  if (a > 0 && b > 0) return { rate: b / a, live: false };
  return null;
}

function renderFx() {
  const out = $('#fxOut');
  if (!out) return;
  const t = (k) => (window.rnI18n && window.rnI18n.t ? window.rnI18n.t(k) : k);
  const selFrom = $('#fxFrom'), selTo = $('#fxTo');
  if (selFrom && !selFrom.options.length) { fxFillSelect(selFrom, fx.from); fxFillSelect(selTo, fx.to); }
  const got = fxRateFor(fx.from, fx.to);
  if (!got) {
    out.textContent = '—';
    $('#fxRate').textContent = '—';
    $('#fxWhen').textContent = t('مش قادرين نجيب السعر دلوقتي.');
    return;
  }
  out.innerHTML = `${nfMoney.format(fx.amount * got.rate)} <small>${fx.to}</small>`;
  $('#fxRate').textContent = `1 ${fx.from} = ${nfRate.format(got.rate)} ${fx.to}`;
  const when = got.live ? new Date(fx.at) : new Date(state.fx?.updated_at || Date.now());
  const mins = Math.max(0, Math.round((Date.now() - when.getTime()) / 60000));
  const AGO = {
    ar: (m) => (m < 1 ? 'دلوقتي' : `${m} دقيقة`),
    en: (m) => (m < 1 ? 'just now' : `${m} min ago`),
    hi: (m) => (m < 1 ? 'अभी' : `${m} मिनट पहले`),
    ur: (m) => (m < 1 ? 'ابھی' : `${m} منٹ پہلے`),
    tl: (m) => (m < 1 ? 'ngayon lang' : `${m} minuto ang nakalipas`),
    bn: (m) => (m < 1 ? 'এইমাত্র' : `${m} মিনিট আগে`),
  };
  const lang = window.rnI18n ? window.rnI18n.lang() : 'ar';
  const ago = (AGO[lang] || AGO.ar)(mins);
  $('#fxWhen').textContent = `${got.live ? t('سعر السوق دلوقتي') : t('سعر مرجعي يومي')} · ${t('آخر تحديث من المصدر')} ${clockOf(when.toISOString())} (${ago})`;
  $('#fxSrc').textContent = got.live
    ? t('سعر السوق بين البنوك، مش عرض مزوّد.') + ' · fxratesapi.com'
    : t('سعر السوق بين البنوك، مش عرض مزوّد.') + ' · ExchangeRate-API';
}

function bindFx() {
  const selFrom = $('#fxFrom'), selTo = $('#fxTo'), amt = $('#fxAmount'), swap = $('#fxSwap');
  if (!selFrom) return;
  fxFillSelect(selFrom, fx.from); fxFillSelect(selTo, fx.to);
  selFrom.addEventListener('change', () => { fx.from = selFrom.value; renderFx(); });
  selTo.addEventListener('change', () => { fx.to = selTo.value; renderFx(); });
  amt.addEventListener('input', () => { fx.amount = parseAmount(amt.value); renderFx(); });
  swap.addEventListener('click', () => {
    const a = fx.from; fx.from = fx.to; fx.to = a;
    selFrom.value = fx.from; selTo.value = fx.to; renderFx();
  });
  renderFx();
  fxRefresh();
  setInterval(() => { if (!document.hidden) fxRefresh(); }, FX_TTL);
}

window.renderFx = renderFx;
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindFx);
else bindFx();
