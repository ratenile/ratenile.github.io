/* RateNile — offline shell.
   v3: navigations are network-first, so a new deploy shows up on the next open
   instead of being served from an old cache. Old caches are dropped on activate. */
const CACHE = 'ratenile-v12';
const ASSETS = ['./', './index.html', './provider.html', './sources.html', './business.html', './link.html', './widget.html', './styles.css', './app.js', './i18n.js', './provider.js', './currencies.js', './install.js', './icon.svg', './brand/icon-192.png', './brand/icon-512.png', './manifest.webmanifest', './fonts/plex-local.css'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const putCopy = (req, res) => {
  const copy = res.clone();
  caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
  return res;
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Pages: always try the network first. A deploy is visible on the next open,
  // and the cached copy is only there for offline.
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(
      fetch(req)
        .then((r) => putCopy(req, r))
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }

  // Rates data: network first, cache as the offline fallback.
  if (url.pathname.includes('/data/')) {
    e.respondWith(fetch(req).then((r) => putCopy(req, r)).catch(() => caches.match(req)));
    return;
  }

  // Scripts and styles: network first too, so a new build never gets stuck
  // behind an old cached copy. Fonts and images can stay cache-first.
  if (/\.(js|css)$/.test(url.pathname)) {
    e.respondWith(
      fetch(req).then((r) => putCopy(req, r)).catch(() => caches.match(req))
    );
    return;
  }

  // Everything else: serve from cache, refresh in the background.
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((r) => putCopy(req, r)).catch(() => hit);
      return hit || net;
    })
  );
});
