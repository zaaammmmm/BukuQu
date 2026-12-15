const FALLBACK_CACHE_NAME = 'bukuqu-shell-v2';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

async function resolveCachePlan() {
  try {
    const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data.cacheName === 'string' && Array.isArray(data.assets)) {
        return {
          cacheName: data.cacheName,
          assets: Array.from(new Set([...CORE_ASSETS, ...data.assets])),
        };
      }
    }
  } catch {
    // Fallback to core assets if manifest fetch fails
  }
  return { cacheName: FALLBACK_CACHE_NAME, assets: CORE_ASSETS };
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    resolveCachePlan().then(async ({ cacheName, assets }) => {
      const cache = await caches.open(cacheName);
      await Promise.all(
        assets.map((asset) => cache.add(asset).catch(() => {}))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    resolveCachePlan().then(async ({ cacheName }) => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith('bukuqu-shell-') && k !== cacheName)
          .map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/precache-manifest.json') return;

  // Navigation: try network, fall back to cached app shell, then offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(FALLBACK_CACHE_NAME).then((c) => c.put('/index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cachedShell = await caches.match('/index.html');
          if (cachedShell) return cachedShell;
          const offline = await caches.match('/offline.html');
          return offline || Response.error();
        })
    );
    return;
  }

  // Static same-origin assets: cache-first across active precache buckets
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(FALLBACK_CACHE_NAME).then((c) => c.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('/offline.html'));
    })
  );
});
