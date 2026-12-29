/* تحويل — app logic
   static, no build step, no framework.
   data: ./data/rates.json (written every 15 min by the pipeline) */

const DATA_URL = './data/rates.json';
const LS_RATES = 'thw.rates.v1';
const LS_PREFS = 'thw.prefs.v1';
const LS_ALERT = 'thw.alert.v1';
const POLL_MS = 10 * 60 * 1000;

const I18N = {
  ar: {
    'app.name': 'RateNile',
    'ask.label': 'كم عايز تبعت لمصر؟',
    'ask.ccy': 'درهم',
    'market.label': 'سعر السوق',
    'market.note': 'السعر اللي بتشتريه البنوك من بعض — مش عرض ليك.',
    'stamp.loading': 'بنجيب الأسعار…',
    'stamp.live': 'آخر تحديث {t}',
    'stamp.offline': 'نسخة محفوظة من {t}',
    'res.title': 'هيوصل لأهلك',
    'res.sub': 'الأعلى الأول',
    'res.disclaimer': 'الأسعار استرشادية وبتتغير خلال اليوم. أكّد السعر في فرع أو تطبيق المزوّد قبل ما تبعت.',
    'res.sources': 'مصادر الأسعار وطريقة حسابها',
    'res.best': 'الأعلى',
    'res.rate': 'السعر {r}',
    'res.beforeFees': 'قبل الرسوم',
    'res.go': 'المزوّد',
    'res.updated': 'محدّث {t}',
    'res.none': 'مفيش سعر متاح دلوقتي. جرّب تحديث الصفحة بعد شوية.',
    'res.pending': 'مش لاقيين سعر دلوقتي: {list}',
    'trend.title': 'سعر السوق — آخر ٧ أيام',
    'trend.low': 'أقل {v}',
    'trend.high': 'أعلى {v}',
    'trend.market': 'سعر السوق',
    'trend.best': 'أفضل عرض',
    'trend.collecting': 'بيتجمّع',
    'foot.rights': 'RateNile · مقارنة أسعار تحويل الأموال',
    'foot.how': 'إزاي بنجيب الأسعار',
    'alert.title': 'نبّهني لما السعر يعلى',
    'alert.sub': 'هنبعتلك إشعار أول ما ١ درهم يوصل للسعر اللي تختاره.',
    'alert.label': 'نبّهني عند',
    'alert.save': 'فعّل التنبيه',
    'alert.clear': 'إلغاء التنبيه',
    'alert.note': 'على الويب التنبيه بيشتغل والتطبيق مفتوح. نسخة الأندرويد بتوصلك إشعار حتى لو التطبيق مقفول.',
    'alert.on': 'التنبيه شغال على {r}',
    'alert.hint': 'أعلى سعر دلوقتي {r}',
    'alert.saved': 'تم. هنبعتلك إشعار لما السعر يوصل {r}',
    'alert.hit': '١ درهم بقى {r} جنيه — أعلى من تنبيهك',
    'alert.denied': 'الإشعارات مقفولة من إعدادات المتصفح.',
    'alert.bad': 'اكتب سعر صحيح، مثلاً 14.80',
    'alert.cleared': 'تم إلغاء التنبيه',
    'tab.remit': 'لمصر',
    'tab.convert': 'تحويل عملات',
    'conv.title': 'حوّل أي عملة',
    'conv.note': 'سعر مرجعي بين البنوك، بيتحدّث مرة في اليوم. مش سعر بيع أو شراء.',
    'conv.one': '1 {a} = {r} {b}',
    'conv.loading': 'بنجيب أسعار العملات…',
    'conv.fail': 'مش قادرين نجيب أسعار العملات دلوقتي.',
    'share.cta': 'شارك النتيجة',
    'share.title': 'RateNile — أسعار التحويل لمصر',
    'share.copied': 'تم النسخ',
    'install.title': 'خلّيه على شاشتك',
    'install.sub': 'يفتح زي التطبيق، من غير متجر.',
    'install.cta': 'تثبيت',
    'ago.now': 'الآن',
    'ago.min': 'قبل {n} دقيقة',
    'ago.hour': 'قبل {n} ساعة',
    'ago.day': 'قبل {n} يوم',
  },
  en: {
    'app.name': 'RateNile',
    'ask.label': 'How much are you sending to Egypt?',
    'ask.ccy': 'AED',
    'market.label': 'Mid-market',
    'market.note': 'What banks pay each other — not a price for you.',
    'stamp.loading': 'Fetching rates…',
    'stamp.live': 'Updated {t}',
    'stamp.offline': 'Saved copy from {t}',
    'res.title': 'Your family gets',
    'res.sub': 'Highest first',
    'res.disclaimer': 'Rates are indicative and move during the day. Confirm the rate with the provider before you send.',
    'res.sources': 'Where the rates come from',
    'res.best': 'Best',
    'res.rate': 'Rate {r}',
    'res.beforeFees': 'before fees',
    'res.go': 'Provider',
    'res.updated': 'Updated {t}',
    'res.none': 'No rate available right now. Try refreshing in a bit.',
    'res.pending': 'No rate yet from: {list}',
    'trend.title': 'Mid-market — last 7 days',
    'trend.low': 'Low {v}',
    'trend.high': 'High {v}',
    'trend.market': 'Mid-market',
    'trend.best': 'Best offer',
    'trend.collecting': 'building',
    'foot.rights': 'RateNile · remittance rate comparison',
    'foot.how': 'How rates are sourced',
    'alert.title': 'Tell me when the rate rises',
    'alert.sub': "We'll notify you the moment 1 AED reaches your rate.",
    'alert.label': 'Notify me at',
    'alert.save': 'Turn on alert',
    'alert.clear': 'Remove alert',
    'alert.note': 'On the web the alert runs while the app is open. The Android build notifies you even when it is closed.',
    'alert.on': 'Alert set at {r}',
    'alert.hint': 'Best rate now is {r}',
    'alert.saved': 'Done. We will notify you at {r}',
    'alert.hit': '1 AED just hit {r} — above your alert',
    'alert.denied': 'Notifications are blocked in your browser.',
    'alert.bad': 'Enter a valid rate, e.g. 14.80',
    'alert.cleared': 'Alert removed',
    'tab.remit': 'To Egypt',
    'tab.convert': 'Converter',
    'conv.title': 'Convert any currency',
    'conv.note': 'Mid-market reference rate, updated once a day. Not a buy or sell price.',
    'conv.one': '1 {a} = {r} {b}',
    'conv.loading': 'Fetching currency rates…',
    'conv.fail': 'Could not load currency rates right now.',
    'share.cta': 'Share the result',
    'share.title': 'RateNile — rates to Egypt',
    'share.copied': 'Copied',
    'install.title': 'Keep it on your home screen',
    'install.sub': 'Opens like an app, no store needed.',
    'install.cta': 'Install',
    'ago.now': 'now',
    'ago.min': '{n} min ago',
    'ago.hour': '{n} h ago',
    'ago.day': '{n} d ago',
  },
};

const PROVIDERS = {
  alansari: { ar: 'الأنصاري للصرافة', en: 'Al Ansari Exchange' },
  alfardan: { ar: 'الفردان للصرافة', en: 'Al Fardan Exchange' },
  lulu: { ar: 'لولو للصرافة', en: 'LuLu Exchange' },
  wise: { ar: 'وايز', en: 'Wise' },
  emiratesislamic: { ar: 'بنك الإمارات الإسلامي', en: 'Emirates Islamic' },
};
const PAYOUT = {
  bank: { ar: 'بنك', en: 'Bank' },
  cash: { ar: 'كاش', en: 'Cash' },
  wallet: { ar: 'محفظة', en: 'Wallet' },
  app: { ar: 'تطبيق', en: 'App' },
};

const $ = (s) => document.querySelector(s);
const state = {
  lang: 'ar',
  theme: 'auto',
  amount: 1000,
  data: null,
  offline: false,
  alert: null,
  trendMode: 'market',
};

/* ---------------- prefs ---------------- */

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(LS_PREFS) || '{}');
    if (p.lang === 'ar' || p.lang === 'en') state.lang = p.lang;
    if (['auto', 'dark', 'light'].includes(p.theme)) state.theme = p.theme;
  } catch {}
  try {
    const a = JSON.parse(localStorage.getItem(LS_ALERT) || 'null');
    if (a && typeof a.rate === 'number') state.alert = a;
  } catch {}
}

function savePrefs() {
  localStorage.setItem(LS_PREFS, JSON.stringify({ lang: state.lang, theme: state.theme }));
}

function applyTheme() {
  const root = document.documentElement;
  root.dataset.theme = state.theme;
  const dark =
    state.theme === 'dark' ||
    (state.theme === 'auto' && !window.matchMedia('(prefers-color-scheme: light)').matches);
  document.querySelector('meta[name="theme-color"]').setAttribute('content', dark ? '#0A0E13' : '#F6F4EF');
}

function applyLang() {
  const rtl = state.lang === 'ar';
  document.documentElement.lang = rtl ? 'ar' : 'en';
  document.documentElement.dir = rtl ? 'rtl' : 'ltr';
  $('#langBtn').textContent = rtl ? 'EN' : 'ع';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (I18N[state.lang][k]) el.textContent = I18N[state.lang][k];
  });
  render();
  if (conv.fx) { fillSelects(); convertNow(); }
}

const t = (k, vars = {}) => {
  let s = (I18N[state.lang] && I18N[state.lang][k]) || I18N.ar[k] || k;
  for (const [key, v] of Object.entries(vars)) s = s.replaceAll(`{${key}}`, v);
  return s;
};

/* ---------------- format ---------------- */

const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf4 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 });

function fmtAmount(n) {
  if (!isFinite(n)) return '—';
  return n >= 1000 ? nf2.format(n) : nf0.format(n);
}

function clockOf(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  return d.toLocaleTimeString(state.lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function agoOf(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (mins < 2) return t('ago.now');
  if (mins < 60) return t('ago.min', { n: mins });
  const h = Math.round(mins / 60);
  if (h < 24) return t('ago.hour', { n: h });
  return t('ago.day', { n: Math.round(h / 24) });
}

const ageHours = (iso) => {
  const d = new Date(iso);
  return isNaN(d) ? 999 : (Date.now() - d.getTime()) / 3600000;
};

/* ---------------- data ---------------- */

async function loadRates() {
  try {
    const res = await fetch(`${DATA_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('http ' + res.status);
    const data = await res.json();
    state.data = data;
    state.offline = false;
    try { localStorage.setItem(LS_RATES, JSON.stringify(data)); } catch {}
  } catch (e) {
    state.offline = true;
    try {
      const cached = JSON.parse(localStorage.getItem(LS_RATES) || 'null');
      if (cached) state.data = cached;
    } catch {}
  }
  render();
  checkAlert();
}

/* ---------------- render ---------------- */

function providersRanked() {
  if (!state.data || !Array.isArray(state.data.providers)) return { rows: [], pending: [] };
  const usable = [];
  const pending = [];
  for (const p of state.data.providers) {
    const name = PROVIDERS[p.id] ? PROVIDERS[p.id][state.lang] : p.name_en || p.id;
    if (p.status === 'unavailable' || !p.rate || !isFinite(p.rate)) {
      pending.push(name);
      continue;
    }
    usable.push({ ...p, name, amount: state.amount * p.rate });
  }
  usable.sort((a, b) => b.amount - a.amount); // mechanical: highest received first
  return { rows: usable, pending };
}

function render() {
  if (!state.data) return;
  const { rows, pending } = providersRanked();

  // market reference
  const mk = state.data.market;
  $('#marketRate').textContent = mk && mk.rate ? nf4.format(mk.rate) : '—';

  // global stamp
  const gen = state.data.generated_at;
  const stampEl = $('#globalStamp');
  const dot = $('#liveDot');
  if (gen) {
    stampEl.textContent = t(state.offline ? 'stamp.offline' : 'stamp.live', { t: `${clockOf(gen)} · ${agoOf(gen)}` });
    dot.dataset.state = state.offline ? 'offline' : ageHours(gen) > 6 ? 'stale' : 'live';
  } else {
    stampEl.textContent = t('stamp.loading');
    dot.dataset.state = 'offline';
  }

  const list = $('#cards');
  list.innerHTML = '';

  if (!rows.length) {
    const li = document.createElement('li');
    li.className = 'card card--skeleton';
    li.style.display = 'grid';
    li.style.placeItems = 'center';
    li.style.height = '96px';
    li.style.opacity = '1';
    li.style.color = 'var(--muted)';
    li.style.fontSize = '13px';
    li.textContent = t('res.none');
    list.append(li);
  }

  rows.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'card' + (i === 0 ? ' card--top' : '');

    // head: name (+ best badge) ... freshness
    const head = document.createElement('div');
    head.className = 'card-head';
    const idRow = document.createElement('div');
    idRow.className = 'card-id';
    const nm = document.createElement('span');
    nm.className = 'p-name';
    nm.textContent = p.name;
    idRow.append(nm);
    if (i === 0) {
      const b = document.createElement('span');
      b.className = 'badge';
      b.textContent = t('res.best');
      idRow.append(b);
    }
    const fresh = document.createElement('span');
    fresh.className = 'freshness';
    fresh.dataset.age = ageHours(p.source_ts) > 6 ? 'stale' : 'fresh';
    fresh.textContent = t('res.updated', { t: clockOf(p.source_ts) });
    fresh.title = agoOf(p.source_ts);
    head.append(idRow, fresh);

    // amount ... rate
    const amtRow = document.createElement('div');
    amtRow.className = 'card-amount';
    const group = document.createElement('div');
    group.className = 'amount-group';
    const strong = document.createElement('b');
    strong.className = 'num';
    strong.textContent = fmtAmount(p.amount);
    const unit = document.createElement('span');
    unit.textContent = state.lang === 'ar' ? 'جنيه' : 'EGP';
    group.append(strong, unit);
    const rate = document.createElement('span');
    rate.className = 'rate';
    rate.textContent = t('res.rate', { r: nf4.format(p.rate) });
    amtRow.append(group, rate);

    // meta: payout tags ... provider link
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    (p.payout || []).forEach((k) => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = PAYOUT[k] ? PAYOUT[k][state.lang] : k;
      meta.append(tag);
    });
    const go = document.createElement('a');
    go.className = 'go';
    go.href = p.source_url || '#';
    go.target = '_blank';
    go.rel = 'noopener nofollow';
    go.textContent = t('res.go') + ' ↗';
    meta.append(go);

    li.append(head, amtRow, meta);
    list.append(li);
  });

  renderTrend();

  const pend = $('#pending');
  if (pending.length) {
    pend.hidden = false;
    pend.textContent = t('res.pending', { list: pending.join('، ') });
  } else {
    pend.hidden = true;
  }
}

/* ---------------- trend ---------------- */

function bestOfferHistory() {
  const provs = ((state.data && state.data.providers) || []).filter(
    (p) => Array.isArray(p.history) && p.history.length >= 6 && p.rate
  );
  if (!provs.length) return null;
  const best = provs.slice().sort((a, b) => b.rate - a.rate)[0];
  return { name: best.name || (PROVIDERS[best.id] ? PROVIDERS[best.id][state.lang] : best.id), points: best.history.map((h) => ({ v: h.r })) };
}

function renderTrend() {
  const box = $('#trend');
  const market = state.data && state.data.market && state.data.market.history;
  const best = bestOfferHistory();

  const bestBtn = $('#trendBest');
  if (bestBtn) {
    bestBtn.disabled = !best;
    bestBtn.title = best ? best.name : t('trend.collecting');
    if (!best && state.trendMode === 'best') state.trendMode = 'market';
    bestBtn.classList.toggle('is-on', state.trendMode === 'best');
    $('#trendMarket').classList.toggle('is-on', state.trendMode !== 'best');
    bestBtn.setAttribute('aria-selected', String(state.trendMode === 'best'));
    $('#trendMarket').setAttribute('aria-selected', String(state.trendMode !== 'best'));
  }

  const useBest = state.trendMode === 'best' && best;
  const hist = useBest ? best.points : (Array.isArray(market) ? market.map((p) => ({ v: p.v })) : null);
  if (!Array.isArray(hist) || hist.length < 8) { box.hidden = true; return; }
  box.hidden = false;

  const vs = hist.map((p) => p.v);
  const lo = Math.min(...vs);
  const hi = Math.max(...vs);
  const pad = Math.max((hi - lo) * 0.25, 0.004);
  const min = lo - pad;
  const max = hi + pad;
  const W = 300;
  const H = 66;

  const x = (i) => (i / (hist.length - 1)) * W;
  const y = (v) => H - ((v - min) / (max - min)) * H;
  const line = hist.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(2)},${y(p.v).toFixed(2)}`).join(' ');
  const area = `${line} L${W},${H} L0,${H} Z`;
  const last = hist[hist.length - 1];

  $('#trendChart').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--gold)" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="var(--gold)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#tg)"/>
      <path d="${line}" fill="none" stroke="var(--gold)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      <circle cx="${x(hist.length - 1).toFixed(2)}" cy="${y(last.v).toFixed(2)}" r="2.6" fill="var(--gold)"/>
    </svg>`;

  $('#trendNow').textContent = nf4.format(last.v);
  $('#trendLow').textContent = t('trend.low', { v: nf4.format(lo) });
  $('#trendHigh').textContent = t('trend.high', { v: nf4.format(hi) });
}

/* ---------------- amount ---------------- */

function setAmount(v, fromInput = false) {
  const digits = String(v).replace(/[^\d.]/g, '');
  const n = parseFloat(digits || '0');
  state.amount = isFinite(n) ? n : 0;
  const input = $('#amount');
  if (!fromInput) input.value = n ? nf0.format(n) : '';
  document.querySelectorAll('.quick-chip').forEach((c) => {
    c.setAttribute('aria-pressed', String(Number(c.dataset.amount) === n));
  });
  render();
}

/* ---------------- alert ---------------- */

function bestRate() {
  const { rows } = providersRanked();
  return rows.length ? rows[0].rate : null;
}

function openSheet() {
  const wrap = $('#sheetWrap');
  wrap.hidden = false;
  const r = state.alert ? state.alert.rate : bestRate();
  const input = $('#alertRate');
  input.value = r ? r.toFixed(2) : '';
  $('#alertHint').textContent = bestRate() ? t('alert.hint', { r: nf4.format(bestRate()) }) : '';
  $('#alertClear').hidden = !state.alert;
  $('#alertSave').textContent = state.alert ? t('alert.save') : t('alert.save');
  setTimeout(() => input.focus(), 120);
}

function closeSheet() { $('#sheetWrap').hidden = true; }

async function saveAlert() {
  const raw = parseFloat($('#alertRate').value.replace(/[^\d.]/g, ''));
  if (!isFinite(raw) || raw < 1 || raw > 100) {
    $('#alertHint').textContent = t('alert.bad');
    return;
  }
  if (!('Notification' in window)) {
    state.alert = { rate: raw, at: new Date().toISOString(), lastNotified: 0 };
    localStorage.setItem(LS_ALERT, JSON.stringify(state.alert));
    toast(t('alert.saved', { r: nf4.format(raw) }));
    closeSheet(); paintAlertDot();
    return;
  }
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();
  if (perm === 'denied') {
    $('#alertHint').textContent = t('alert.denied');
    return;
  }
  state.alert = { rate: raw, at: new Date().toISOString(), lastNotified: 0 };
  localStorage.setItem(LS_ALERT, JSON.stringify(state.alert));
  toast(t('alert.saved', { r: nf4.format(raw) }));
  closeSheet();
  paintAlertDot();
  checkAlert();
}

function clearAlert() {
  state.alert = null;
  localStorage.removeItem(LS_ALERT);
  closeSheet();
  paintAlertDot();
  toast(t('alert.cleared'));
}

function paintAlertDot() {
  $('#alertDot').hidden = !state.alert;
  $('#alertBtn').title = state.alert ? t('alert.on', { r: nf4.format(state.alert.rate) }) : t('alert.title');
}

function checkAlert() {
  if (!state.alert) return;
  const b = bestRate();
  if (!b || b < state.alert.rate) return;
  const now = Date.now();
  if (state.alert.lastNotified && now - state.alert.lastNotified < 6 * 3600 * 1000) return;
  state.alert.lastNotified = now;
  localStorage.setItem(LS_ALERT, JSON.stringify(state.alert));
  const msg = t('alert.hit', { r: nf4.format(b) });
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('RateNile', { body: msg, tag: 'thw-rate' });
    }
  } catch {}
  toast(msg);
}

let toastTimer;
function toast(msg) {
  document.querySelectorAll('.toast').forEach((n) => n.remove());
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 4200);
}

/* ---------------- views ---------------- */

function switchView(view) {
  const isConv = view === 'convert';
  $('#viewRemit').hidden = isConv;
  $('#viewConvert').hidden = !isConv;
  $('#tabRemit').classList.toggle('is-on', !isConv);
  $('#tabConvert').classList.toggle('is-on', isConv);
  $('#tabRemit').setAttribute('aria-selected', String(!isConv));
  $('#tabConvert').setAttribute('aria-selected', String(isConv));
  try { localStorage.setItem('thw.view', view); } catch {}
  if (isConv) { loadFx(); }
  else { render(); }
}

/* ---------------- converter ---------------- */

const FX_URL = './data/fx.json';
const LS_FX = 'thw.fx.v1';
const CURATED = ['AED', 'EGP', 'USD', 'SAR', 'KWD', 'QAR', 'GBP', 'EUR', 'INR', 'PKR', 'PHP', 'BDT', 'TRY', 'CAD', 'AUD', 'OMR', 'BHD', 'JOD'];
const conv = { from: 'AED', to: 'EGP', amount: 1000, fx: null, loading: false };

function currencyName(code) {
  try {
    const dn = new Intl.DisplayNames([state.lang === 'ar' ? 'ar' : 'en'], { type: 'currency' });
    const n = dn.of(code);
    return n && n !== code ? n : code;
  } catch { return code; }
}

function fillSelects() {
  if (!conv.fx) return;
  const codes = Object.keys(conv.fx.rates).filter((c) => /^[A-Z]{3}$/.test(c));
  const ordered = [...CURATED.filter((c) => codes.includes(c)), ...codes.filter((c) => !CURATED.includes(c)).sort()];
  for (const [el, sel] of [[$('#convFrom'), conv.from], [$('#convTo'), conv.to]]) {
    el.innerHTML = '';
    for (const c of ordered) {
      const o = document.createElement('option');
      o.value = c;
      o.textContent = state.lang === 'ar' ? `${c} · ${currencyName(c)}` : `${c} — ${currencyName(c)}`;
      if (c === sel) o.selected = true;
      el.append(o);
    }
  }
}

async function loadFx() {
  if (conv.fx || conv.loading) { if (conv.fx) { fillSelects(); convertNow(); } return; }
  conv.loading = true;
  $('#convRate').textContent = t('conv.loading');
  try {
    const res = await fetch(`${FX_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('http ' + res.status);
    conv.fx = await res.json();
    try { localStorage.setItem(LS_FX, JSON.stringify(conv.fx)); } catch {}
  } catch {
    try { conv.fx = JSON.parse(localStorage.getItem(LS_FX) || 'null'); } catch {}
    if (!conv.fx) { $('#convRate').textContent = t('conv.fail'); conv.loading = false; return; }
  }
  conv.loading = false;
  fillSelects();
  convertNow();
}

function convertNow() {
  if (!conv.fx || !conv.fx.rates) return;
  const r = conv.fx.rates;
  const rf = r[conv.from], rt = r[conv.to];
  if (!rf || !rt) return;
  const unit = rt / rf;
  const value = conv.amount * unit;
  const digits = value >= 1000 ? 2 : value >= 1 ? 2 : 4;
  const nf = new Intl.NumberFormat('en-US', { minimumFractionDigits: digits === 4 ? 4 : 2, maximumFractionDigits: digits === 4 ? 4 : 2 });
  $('#convResult').textContent = nf.format(value);
  $('#convRate').textContent = t('conv.one', {
    a: conv.from,
    b: conv.to,
    r: new Intl.NumberFormat('en-US', { maximumFractionDigits: unit < 1 ? 6 : 4 }).format(unit),
  });
  const when = conv.fx.updated_at ? `${clockOf(conv.fx.updated_at)} · ${agoOf(conv.fx.updated_at)}` : '';
  const src = $('#convSrc');
  src.innerHTML = '';
  const t1 = document.createElement('span');
  t1.textContent = (state.lang === 'ar' ? 'آخر تحديث ' : 'updated ') + when;
  const a = document.createElement('a');
  a.href = conv.fx.attribution_url || '#';
  a.target = '_blank';
  a.rel = 'noopener nofollow';
  a.textContent = (state.lang === 'ar' ? 'المصدر: ' : 'source: ') + (conv.fx.source || '');
  src.append(t1, document.createTextNode('·'), a);
  renderPairs();
  renderMiniTable();
}

const MINI = [['USD', 'EGP'], ['EUR', 'EGP'], ['GBP', 'EGP'], ['SAR', 'EGP'], ['KWD', 'EGP'], ['QAR', 'EGP']];

function renderMiniTable() {
  const box = $('#convTable');
  if (!conv.fx || !box) return;
  const r = conv.fx.rates;
  box.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'mini-head';
  head.textContent = state.lang === 'ar' ? 'أسعار سريعة مقابل الجنيه المصري' : 'Quick rates against EGP';
  box.append(head);
  for (const [a, b] of MINI) {
    if (!r[a] || !r[b]) continue;
    const unit = r[b] / r[a];
    const row = document.createElement('div');
    row.className = 'mini-row';
    const k = document.createElement('span');
    k.className = 'k';
    const code = document.createElement('b');
    code.textContent = `1 ${a}`;
    k.append(code, document.createTextNode(currencyName(a)));
    const v = document.createElement('span');
    v.className = 'v';
    v.textContent = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(unit);
    const small = document.createElement('small');
    small.textContent = b;
    v.append(small);
    row.append(k, v);
    box.append(row);
  }
}

function renderPairs() {
  const box = $('#convPairs');
  box.innerHTML = '';
  const pairs = [['AED', 'EGP'], ['USD', 'EGP'], ['SAR', 'EGP'], ['EGP', 'AED'], ['KWD', 'EGP']];
  for (const [a, b] of pairs) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-chip';
    btn.textContent = `${a} → ${b}`;
    btn.dir = 'ltr';
    btn.setAttribute('aria-pressed', String(a === conv.from && b === conv.to));
    btn.addEventListener('click', () => {
      conv.from = a; conv.to = b;
      fillSelects(); convertNow();
    });
    box.append(btn);
  }
}

function wireConverter() {
  const input = $('#convAmount');
  input.addEventListener('input', (e) => {
    const n = parseFloat(String(e.target.value).replace(/[^\d.]/g, '') || '0');
    conv.amount = isFinite(n) ? n : 0;
    convertNow();
  });
  input.addEventListener('blur', () => { input.value = conv.amount ? nf0.format(conv.amount) : ''; });
  $('#convFrom').addEventListener('change', (e) => { conv.from = e.target.value; convertNow(); });
  $('#convTo').addEventListener('change', (e) => { conv.to = e.target.value; convertNow(); });
  $('#convSwap').addEventListener('click', () => {
    const a = conv.from; conv.from = conv.to; conv.to = a;
    fillSelects(); convertNow();
  });
}

/* ---------------- share ---------------- */

async function shareResult() {
  const { rows } = providersRanked();
  const lines = [];
  const convView = !$('#viewConvert').hidden;
  if (convView && conv.fx) {
    const r = conv.fx.rates;
    const unit = (r[conv.to] || 0) / (r[conv.from] || 1);
    lines.push(`${nf0.format(conv.amount)} ${conv.from} = ${nf2.format(conv.amount * unit)} ${conv.to}`);
    lines.push(`1 ${conv.from} = ${new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 }).format(unit)} ${conv.to}`);
    lines.push(t('conv.note'));
  } else {
    lines.push(`${t('res.title')}: ${nf0.format(state.amount)} ${state.lang === 'ar' ? 'درهم' : 'AED'}`);
    for (const p of rows.slice(0, 4)) {
      lines.push(`• ${p.name}: ${fmtAmount(p.amount)} ${state.lang === 'ar' ? 'جنيه' : 'EGP'} — ${t('res.rate', { r: nf4.format(p.rate) })}`);
    }
    lines.push(t('res.disclaimer'));
  }
  lines.push(location.origin + location.pathname);
  const text = lines.join('\n');

  if (navigator.share) {
    try { await navigator.share({ title: t('share.title'), text }); return; } catch { /* fall through to copy */ }
  }
  try {
    await navigator.clipboard.writeText(text);
    toast(t('share.copied'));
  } catch {
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }
}

/* ---------------- install (PWA) ---------------- */

let deferredPrompt = null;

function wireInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    let dismissed = false;
    try { dismissed = localStorage.getItem('thw.installDismissed') === '1'; } catch {}
    if (!dismissed) $('#installBar').hidden = false;
  });
  $('#installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch {}
    deferredPrompt = null;
    $('#installBar').hidden = true;
  });
  $('#installClose').addEventListener('click', () => {
    $('#installBar').hidden = true;
    try { localStorage.setItem('thw.installDismissed', '1'); } catch {}
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
}

/* ---------------- wire up ---------------- */

function init() {
  loadPrefs();
  applyTheme();
  paintAlertDot();

  const input = $('#amount');
  input.value = nf0.format(state.amount);
  setAmount(state.amount, true);

  input.addEventListener('input', (e) => {
    const caretEnd = e.target.selectionStart === e.target.value.length;
    const digits = e.target.value.replace(/[^\d.]/g, '');
    const n = parseFloat(digits || '0');
    state.amount = isFinite(n) ? n : 0;
    const formatted = n ? nf0.format(n) : '';
    if (caretEnd) e.target.value = formatted;
    document.querySelectorAll('.quick-chip').forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.amount) === n)));
    render();
  });
  input.addEventListener('blur', () => { input.value = state.amount ? nf0.format(state.amount) : ''; });
  $('#amountField').addEventListener('click', () => input.focus());

  document.querySelectorAll('.quick-chip').forEach((c) =>
    c.addEventListener('click', () => setAmount(c.dataset.amount))
  );

  $('#themeBtn').addEventListener('click', () => {
    const order = ['auto', 'light', 'dark'];
    state.theme = order[(order.indexOf(state.theme) + 1) % order.length];
    savePrefs();
    applyTheme();
  });

  $('#langBtn').addEventListener('click', () => {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    savePrefs();
    applyLang();
    paintAlertDot();
  });

  $('#alertBtn').addEventListener('click', openSheet);
  $('#alertSave').addEventListener('click', saveAlert);
  $('#alertClear').addEventListener('click', clearAlert);
  document.querySelectorAll('[data-close-sheet]').forEach((n) => n.addEventListener('click', closeSheet));
  // the backdrop never takes the pointer (it sits under the sheet); a click on the
  // empty area of the wrapper closes the sheet instead
  $('#sheetWrap').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeSheet(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  $('#tabRemit').addEventListener('click', () => switchView('remit'));
  $('#tabConvert').addEventListener('click', () => switchView('convert'));
  wireConverter();
  $('#shareBtn').addEventListener('click', shareResult);
  $('#trendMarket').addEventListener('click', () => { state.trendMode = 'market'; renderTrend(); });
  $('#trendBest').addEventListener('click', () => { if (!$('#trendBest').disabled) { state.trendMode = 'best'; renderTrend(); } });
  wireInstall();

  applyLang();
  loadRates();
  let savedView = 'remit';
  try { savedView = localStorage.getItem('thw.view') || 'remit'; } catch {}
  if (savedView === 'convert') switchView('convert');
  setInterval(loadRates, POLL_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadRates(); });
}

init();
