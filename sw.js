// EmiCheck Service Worker v18 — Offline Cache, Local Neural OCR WASM Cache & Auto-Update
const CACHE_NAME = 'emicheck-pwa-v18';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './manifest.json?v=18',
  './icon-192.svg',
  './icon-192.svg?v=18',
  './icon-192.png',
  './icon-192.png?v=18',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './apple-touch-icon.png?v=18',
  './EmiCheck.ico'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' }))))
    )
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : Promise.resolve()))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Cache offline anche per WebAssembly e traineddata di Tesseract.js (nessuna chiave richiesta)
  const isOcrAsset = /jsdelivr\.net|unpkg\.com|projectnaptha|tessdata/i.test(url.hostname + url.pathname);
  if (url.origin !== self.location.origin && !isOcrAsset) return;

  if (url.origin === self.location.origin && (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/'))) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const netFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return cached || netFetch;
    })
  );
});
