// EmiCheck Service Worker v19 — Offline PWA + ONNX PP-OCR & Tesseract WASM Cache (separata dai 10 MB Archivio)
const CACHE_NAME = 'emicheck-pwa-v19';
const AI_MODELS_CACHE = 'emicheck-ai-models-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './manifest.json?v=19',
  './icon-192.svg',
  './icon-192.svg?v=19',
  './icon-192.png',
  './icon-192.png?v=19',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './apple-touch-icon.png?v=19',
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
        keys.map((key) => (key !== CACHE_NAME && key !== AI_MODELS_CACHE ? caches.delete(key) : Promise.resolve()))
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
  // Cache dedicata e persistente per modelli ONNX PP-OCR, WASM Runtime e Tesseract (non intacca i 10 MB dei rilievi)
  const isOcrAsset = /jsdelivr\.net|unpkg\.com|projectnaptha|tessdata|huggingface\.co|hf\.co|paddleocr|onnx/i.test(url.hostname + url.pathname);
  if (url.origin !== self.location.origin && !isOcrAsset) return;

  if (isOcrAsset && url.origin !== self.location.origin) {
    event.respondWith(
      caches.open(AI_MODELS_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone()).catch(() => {});
            }
            return res;
          });
        })
      )
    );
    return;
  }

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
