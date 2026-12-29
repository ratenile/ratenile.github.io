/* RateNile — "add to home screen".
   The card sits under the converter on the main screen. Android and desktop
   Chrome get the browser's own install prompt; iPhone Safari has no such
   prompt, so it shows the Share → Add to Home Screen steps instead.
   Nothing shows once the site is already running as an installed app. */
(function () {
  const card = document.getElementById('installCard');
  if (!card) return;

  const go = document.getElementById('installGo');
  const stepsIOS = document.getElementById('stepsIOS');
  const stepsOther = document.getElementById('stepsOther');
  const inAppNote = document.getElementById('installInApp');
  const x = document.getElementById('installX');
  const opener = document.getElementById('installOpen');
  const t = (s) => (window.rnI18n && window.rnI18n.t ? window.rnI18n.t(s) : s);

  const KEY = 'rn_install_dismissed';
  const DAY = 86400000;

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInApp = /(FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|Twitter|Snapchat|Pinterest|MicroMessenger)/i.test(ua);

  const standalone = () =>
    (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ||
    (window.matchMedia && matchMedia('(display-mode: minimal-ui)').matches) ||
    navigator.standalone === true;

  let promptEvent = null;

  function setSteps(which) {
    if (stepsIOS) stepsIOS.hidden = which !== 'ios';
    if (stepsOther) stepsOther.hidden = which !== 'other';
  }

  function openCard(which) {
    card.hidden = false;
    setSteps(which);
    if (go) go.textContent = t('إخفاء الخطوات');
  }

  function closeSteps() {
    setSteps('none');
    if (go) go.textContent = t('أضف للشاشة الرئيسية');
  }

  // Installed already, or dismissed in the last two weeks: stay out of the way.
  if (standalone()) {
    card.hidden = true;
    if (opener) opener.addEventListener('click', () => openCard(isIOS ? 'ios' : 'other'));
    return;
  }
  let dismissedAt = 0;
  try { dismissedAt = Number(localStorage.getItem(KEY) || 0); } catch (e) {}
  const quiet = dismissedAt && Date.now() - dismissedAt < 14 * DAY;
  card.hidden = !!quiet;
  if (isInApp) setSteps('none');

  // Chrome offers a real one-tap install; capture it so our button can call it.
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    promptEvent = e;
    if (go) go.textContent = t('أضف للشاشة الرئيسية');
    setSteps('none');
    card.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    card.hidden = true;
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  });

  if (inAppNote) inAppNote.hidden = !isInApp;

  if (go) {
    go.addEventListener('click', async () => {
      const showingSteps = (stepsIOS && !stepsIOS.hidden) || (stepsOther && !stepsOther.hidden);
      if (promptEvent) {
        promptEvent.prompt();
        try { await promptEvent.userChoice; } catch (e) {}
        promptEvent = null;
        card.hidden = true;
        return;
      }
      if (showingSteps) { closeSteps(); return; }
      openCard(isIOS ? 'ios' : 'other');
    });
  }

  if (x) {
    x.addEventListener('click', () => {
      card.hidden = true;
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    });
  }

  // The header pill is the way back once the card has been dismissed.
  if (opener) {
    opener.addEventListener('click', () => {
      card.hidden = false;
      openCard(isIOS || isInApp ? 'ios' : 'other');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Register the service worker so the installed app opens offline too.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
