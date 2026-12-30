const CACHE_NAME = 'emicheck-native-v13';
const AI_CACHE_NAME = 'emicheck-keyless-ai-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './icon-192.svg',
  './screenshot-mobile.png',
  './screenshot-wide.png'
];

const TRUSTED_AI_HOSTS = [
  'cdn.jsdelivr.net',
  'unpkg.com',
  'huggingface.co'
];

function isTrustedAiAsset(urlObj) {
  return TRUSTED_AI_HOSTS.some((h) => urlObj.hostname === h || urlObj.hostname.endsWith('.' + h));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => (res && res.ok ? cache.put(url, res) : cache.add(url)))
            .catch(() => cache.add(url))
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== AI_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);

  // Cache-First per i pesi ONNX / WASM dell'IA locale senza chiavi (uso 100% offline dopo il 1° avvio)
  if (reqUrl.origin !== self.location.origin) {
    if (!isTrustedAiAsset(reqUrl)) return;
    event.respondWith(
      caches.open(AI_CACHE_NAME).then((aiCache) =>
        aiCache.match(event.request).then((cachedAi) => {
          if (cachedAi) return cachedAi;
          return fetch(event.request).then((netRes) => {
            if (netRes && netRes.status === 200) {
              aiCache.put(event.request, netRes.clone());
            }
            return netRes;
          });
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
