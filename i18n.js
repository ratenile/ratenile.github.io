/* RateNile UI languages.
   The Arabic text in the markup is the source. A language is listed in `ready`
   only when its dictionary is complete, so the switcher never offers a
   half-translated page. Provider names stay as they are. */
const RN_LANGS = {
  ar: { name: 'العربية', dir: 'rtl' },
  en: { name: 'English', dir: 'ltr' },
  hi: { name: 'हिन्दी', dir: 'ltr' },
  ur: { name: 'اردو', dir: 'rtl' },
  tl: { name: 'Tagalog', dir: 'ltr' },
  bn: { name: 'বাংলা', dir: 'ltr' },
};
const RN_READY = ['ar', 'en'];

const RN_DICT = {
  en: {
    // nav / header
    'نزّل التطبيق': 'Get the app',
    'مصادر': 'Sources',
    'أفراد': 'Personal',
    'شركات': 'Business',
    'أسعار تحويل الفلوس لمصر،': 'Money transfer rates to Egypt,',
    'من غير ما تلف': 'without walking',
    'على الصرافات': 'the exchange shops',
    'بنقرا سعر كل مزوّد من صفحته بنفسه، كل ربع ساعة، وبنرتّبهم بالسعر الأعلى.':
      "We read each provider's rate from their own page every 15 minutes, and rank them by the highest rate.",
    // converter
    'ابعت': 'Send',
    'حوّل': 'Convert',
    'بنقرا الأسعار…': 'Reading rates…',
    'مصر': 'Egypt',
    'بتبعت': 'You send',
    'بنحسب…': 'Calculating…',
    'السعر': 'Rate',
    'الإجمالي': 'Total',
    'من غير رسوم': 'No fees',
    'شوف كل العروض': 'See all offers',
    'إحنا مقارنة، مش بنحوّل فلوس. بنوديك على صفحة المزوّد نفسه.':
      "We compare; we don't move money. We take you to the provider's own page.",
    // tabs
    'المحول': 'Converter',
    'المقارنة': 'Compare',
    'الرسم': 'Chart',
    'التنبيهات': 'Alerts',
    'الدعم': 'Support',
    // compare
    'أفضل عرض دلوقتي': 'Best offer right now',
    'الترتيب بالسعر الأعلى، ورسوم كل مزوّد بتلاقيها في صفحته.':
      "Ranked by the highest rate. Each provider's fees are on their own page.",
    'قارن الأربعة كلهم': 'Compare them all',
    'مين بيدّي أكتر النهارده': 'Who gives the most today',
    'الأسعار من صفحات المزوّدين نفسهم. اضغط على أي مزوّد تشوف تفاصيله وتاريخه.':
      "Rates come from the providers' own pages. Tap any provider for details and history.",
    'المزوّد': 'Provider',
    'التطبيق': 'App',
    'كلّمنا': 'Contact us',
    'اتساب': 'WhatsApp',
    'المصدر': 'Source',
    'آخر تحديث': 'Updated',
    'بيتحدّث': 'Updates',
    'كل ربع ساعة': 'Every 15 minutes',
    'مرة في اليوم': 'Once a day',
    'السعر المستهدف': 'Target rate',
    // chart
    'السعر بيتحرك إزاي': 'How the rate moves',
    'خط السوق من Wise، وخط أفضل عرض من أسعار المزوّدين نفسهم. كل نقطة قراءة حقيقية.':
      "Market line from Wise, best-offer line from the providers' own rates. Every point is a real reading.",
    'أفضل عرض': 'Best offer',
    'سعر السوق': 'Market rate',
    '٢٤ ساعة': '24 hours',
    'أسبوع': 'Week',
    'الكل': 'All',
    // alerts
    'نبّهني لما السعر يوصل': 'Alert me when the rate hits',
    'اكتب السعر اللي مستنيه. أول ما أي مزوّد يوصله، هيجيلك تنبيه على الجهاز.':
      'Enter the rate you are waiting for. When any provider reaches it, you get an alert on your device.',
    'السعر المستهدف (جنيه لكل درهم)': 'Target rate (EGP per AED)',
    'مثال: لو الهدف 14.60، هنبّهك أول ما أفضل عرض يوصل 14.60 أو أكتر.':
      'Example: if you set 14.60, we alert you as soon as the best offer reaches 14.60 or higher.',
    'فعّل التنبيه': 'Turn the alert on',
    'إلغاء': 'Cancel',
    'مفيش تنبيه مفعّل دلوقتي.': 'No alert is on right now.',
    // support
    'محتاج مساعدة؟': 'Need help?',
    'لو حاجة مش واضحة، أو سعر شكلك غلط، أو صرّافة ناقصة — كلّمنا وإحنا بنقرا كل رسالة.':
      "If something is unclear, a rate looks wrong, or a provider is missing, message us. We read every message.",
    'إيميل الدعم': 'Support email',
    'اكتب لنا المشكلة والسعر اللي شوفته، وابعتلنا لينك الصفحة لو ينفع.':
      'Write the problem and the rate you saw, and send the page link if you can.',
    'واتساب': 'WhatsApp',
    'افتح شات معانا على واتساب — أسرع طريق لو مستعجل.':
      "Open a chat with us on WhatsApp, the fastest route if you're in a hurry.",
    'مصادر الأسعار': 'Rate sources',
    'كل مزوّد وبنقرا منه إيه': 'Every provider and what we read from them',
    'الترتيب بالسعر': 'Ranking by rate',
    'تنبيه على الجهاز': 'Device alerts',
    'أسئلة بتتكرر': 'FAQ',
    'الأسعار دي منين وبتتحدّث إمتى؟': 'Where do these rates come from, and when do they update?',
    'بنفتح صفحة كل مزوّد بنفسه كل ربع ساعة، ونقرا السعر اللي هو منشوره. جانب كل صف مكتوب وقت آخر قراءة. لو الصفحة ما فتحتش أو السعر شكله مش منطقي، بنسيب آخر سعر صحيح ونعلّمه إنه قديم بدل ما نخترع رقم.':
      "We open each provider's own page every 15 minutes and read the rate they publish. Every row shows the time of the last reading. If the page fails to open or the rate looks wrong, we keep the last good rate and mark it stale instead of inventing a number.",
    'إزاي بترتّبوا العروض؟': 'How do you rank the offers?',
    'بالسعر الأعلى اللي بنقراه من صفحة المزوّد نفسه. الرسوم مش بتاعتنا وبتختلف من مزوّد للتاني، فمش بنحطها في الترتيب — بنعرضها في صفحة كل مزوّد لو منشورة. واللي سعره قديم بيتعرض تحت ومش بياخد لقب «الأفضل».':
      "By the highest rate we read on the provider's own page. Fees are not ours and differ from one provider to another, so we keep them out of the ranking and show them on each provider's page when published. A stale rate sits at the bottom and never takes the \"best\" badge.",
    'الرسوم دي مضمونة؟': 'Are the fees guaranteed?',
    'الرسوم بنقراها من صفحة المزوّد نفسه لو منشورة، وبنكتبها في صفحته بالتفصيل. لو مش منشورة أو بتختلف حسب طريقة الدفع، بنقول كده صريح بدل ما نحسبها صفر. الترتيب في الجدول بالسعر، والرسوم بتشوفها قبل ما تبعت من صفحة المزوّد.':
      "We read fees from the provider's own page when they publish them, and show them in detail on their page. When a fee isn't published or depends on the payment method, we say so plainly instead of counting it as zero. The table ranks by rate; you see the fee before you send, on the provider's page.",
    'ليه صرّافة معروفة مش موجودة في الجدول؟': 'Why is a well-known exchange missing from the table?',
    'لأننا ما لقيناش سعر منشور نقدر نقراه. لو صفحتهم مش بتفتح من عندنا أو بيحسبوا بس في الفرع، بنسيبهم بره لحد ما نلاقي مصدر حقيقي. ابعتلنا اسم الصرّافة وهنحاول نضيفها.':
      "Because we found no published rate we can read. If their page doesn't load for us or they only quote in branch, we leave them out until we find a real source. Send us the name and we'll try to add them.",
    'السعر عندهم مختلف عن اللي في الموقع': 'Their rate is different from the one on the site',
    'الأسعار استرشادية وبتتغير خلال اليوم، والسعر النهائي هو اللي المزوّد بيوريه لك وقت التحويل. أكّده في تطبيقهم أو الفرع قبل ما تبعت. لو الفرق كبير، ابعتلنا وقت القراءة والسعر اللي شوفته وهنراجع المصدر.':
      "Rates are indicative and move during the day. The final rate is the one the provider shows you at the moment of transfer. Confirm it in their app or branch before you send. If the gap is large, send us the reading time and the rate you saw and we'll check the source.",
    'الموقع بيحوّل فلوس؟': 'Does the site transfer money?',
    'لا. إحنا مقارنة بس — مش بنمسك فلوسك ولا بنطلب منك بيانات حساب أو بطاقة. زرار «افتح صفحة المزوّد» بيوديك على موقعهم الرسمي وانت اللي بتكمل التحويل عندهم.':
      "No. We only compare. We never hold your money and never ask for account or card details. The \"open provider page\" button takes you to their official site, and you complete the transfer there.",
    'وعملات تانية غير الجنيه؟': 'Currencies other than the Egyptian pound?',
    'تاب «حوّل أي عملة» بيعرض سعر مرجعي بين البنوك، بيتحدّث مرة في اليوم. ده سعر استرشادي للتحويل بين عملتين، مش عرض بيع من صرّافة، ومش بنحسبه في المقارنة.':
      "The \"convert any currency\" tab shows a reference interbank rate, updated once a day. It is indicative for converting between two currencies, not an exchange offer, and it is not part of the comparison.",
    // suggestions
    'اقتراحات وشكاوى': 'Suggestions and complaints',
    'اكتب اللي عندك واختار يوصلك إزاي — الرسالة بتوصلنا على الإيميل وعلى واتساب، وانت اللي بتدوس إرسال.':
      'Write what you have and pick how it reaches us. The message goes to our email or WhatsApp, and you press send.',
    'اقتراح': 'Suggestion',
    'شكوى': 'Complaint',
    'سعر غلط': 'Wrong rate',
    'رسالتك': 'Your message',
    'اسمك أو رقمك (اختياري)': 'Your name or number (optional)',
    'ابعت على الإيميل': 'Send by email',
    'ابعت على واتساب': 'Send on WhatsApp',
    'الزرار بيفتح تطبيق الإيميل أو واتساب عندك والرسالة جاهزة — إنت اللي بتدوس إرسال.':
      'The button opens your email app or WhatsApp with the message ready. You press send.',
    'شوفت سعر غلط؟': 'Saw a wrong rate?',
    'ابعتلنا اسم المزوّد والسعر اللي في الموقع والسعر اللي شوفته، وهنراجع المصدر في نفس اليوم.':
      "Send us the provider name, the rate on the site and the rate you saw, and we'll check the source the same day.",
  },
};

/* Dynamic strings built in app.js */
const RN_LIVE = {
  en: {
    highestToday: 'Highest rate today',
    bestRate: 'Best rate',
    marketRate: 'Market rate',
    reading: 'Reading rates…',
    updated: 'Updated',
    every15: 'Every 15 minutes',
    onceDaily: 'Once a day',
    source: 'Source',
    stale: 'stale',
    best: 'Best',
    noteRank: 'Ranked by the highest rate. Fees differ from one provider to another and are on each provider\'s page.',
    noteMissing: (names) => `${names} has no readable rate right now, so we leave it out.`,
    foot: (time, ago) => `Rates are indicative and change during the day. Last reading ${time} (${ago}). Confirm the rate with the provider before you send.`,
    offersCorridor: (country) => `We have no verified provider page for ${country} yet, so no offers are shown here.`,
    marketRef: 'The figure above is an interbank reference rate, not a provider offer.',
    total: 'Total',
    egpPerAed: 'EGP per AED',
  },
};

function rnLang() {
  const saved = localStorage.getItem('rn_lang');
  return RN_READY.includes(saved) ? saved : 'ar';
}

function rnT(arabic) {
  const d = RN_DICT[rnLang()];
  return (d && d[arabic]) || arabic;
}

/* Live helper: L('highestToday', ...args) with Arabic fallback built by the caller */
function rnL(key, ...args) {
  const pack = RN_LIVE[rnLang()];
  const v = pack && pack[key];
  if (!v) return null;
  return typeof v === 'function' ? v(...args) : v;
}

function rnApply() {
  const lang = rnLang();
  const L = RN_LANGS[lang] || RN_LANGS.ar;
  document.documentElement.lang = lang;
  document.documentElement.dir = L.dir;
  const d = RN_DICT[lang];
  if (!d) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const key = n.nodeValue.trim();
    if (key && d[key]) n.nodeValue = n.nodeValue.replace(key, d[key]);
  }
  for (const el of document.querySelectorAll('[placeholder],[aria-label],[title]')) {
    for (const attr of ['placeholder', 'aria-label', 'title']) {
      const v = el.getAttribute(attr);
      if (v && d[v.trim()]) el.setAttribute(attr, d[v.trim()]);
    }
  }
  const sel = document.getElementById('langSel');
  if (sel) sel.value = lang;
}

function rnSwitcher() {
  const sel = document.getElementById('langSel');
  if (!sel) return;
  sel.innerHTML = RN_READY.map((k) => `<option value="${k}">${RN_LANGS[k].name}</option>`).join('');
  sel.value = rnLang();
  sel.addEventListener('change', () => {
    localStorage.setItem('rn_lang', sel.value);
    location.reload();
  });
}

window.rnI18n = { apply: rnApply, t: rnT, L: rnL, lang: rnLang, ready: RN_READY };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { rnSwitcher(); rnApply(); });
} else { rnSwitcher(); rnApply(); }
