// Liréa Service Worker — Offline PWA & Asset Cache (Network-First for fresh updates, Offline-Fallback for reliability)
const CACHE_NAME = 'lirea-cache-v110';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './style.css?v=v110_permanent_audio_fix',
  './app.js?v=v110_permanent_audio_fix',
  './favicon.ico',
  './icon-seal-32.png',
  './icon-seal-192.png',
  './icon-seal-512.png',
  './icon-seal-maskable-192.png',
  './icon-seal-maskable-512.png',
  './logo-seal.png?v=3',
  './manifest.json',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Bypass API and videos from hard service worker cache
  if (url.pathname.startsWith('/api/') || url.pathname.endsWith('.mp4')) {
    return;
  }

  // Network-First with Offline Cache Fallback: ensures latest changes are always received
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const toCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, toCache)).catch(() => {});
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
