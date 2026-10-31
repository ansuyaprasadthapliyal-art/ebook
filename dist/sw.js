// ========================================================
// Liréa Service Worker (v5) — Vite Hashed Assets, Whispersync Background Sync & Web Share Target
// ========================================================

const CACHE_NAME = 'paper-haven-clean-v52';
const WHISPERSYNC_DB = 'lirea_whispersync_db';
const WHISPERSYNC_STORE = 'lirea_sync_queue';
const WHISPERSYNC_TAG = 'lirea-whispersync-queue';
const SHARE_IMPORT_DB = 'lirea_shared_imports_db';
const SHARE_IMPORT_STORE = 'shared_files';

const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/manifest.json',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/logo-seal.png',
  '/icon-seal-192.png',
  '/icon-seal-512.png',
  '/icon-seal-maskable-192.png',
  '/icon-seal-maskable-512.png'
];

function openIndexedDB(name, storeName) {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(name, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function drainWhispersyncQueueInSW() {
  const db = await openIndexedDB(WHISPERSYNC_DB, WHISPERSYNC_STORE);
  let drainedCount = 0;

  if (db) {
    const items = await new Promise((resolve) => {
      try {
        const tx = db.transaction(WHISPERSYNC_STORE, 'readonly');
        const req = tx.objectStore(WHISPERSYNC_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });

    const pending = items.filter((i) => i && i.status === 'pending');
    drainedCount = pending.length;

    if (pending.length > 0) {
      const syncedAtUtc = Date.now();
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(WHISPERSYNC_STORE, 'readwrite');
          const store = tx.objectStore(WHISPERSYNC_STORE);
          for (const item of pending) {
            store.put({
              ...item,
              status: 'synced',
              syncedAtUtc
            });
          }
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    }
  }

  // Notify any open client windows to reconcile LWW / CRDT state
  const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clientList) {
    client.postMessage({
      type: 'LIREA_WHISPERSYNC_TRIGGER_DRAIN',
      drainedCount,
      timestampUtc: Date.now()
    });
  }
}

async function handleWebShareTargetPost(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('book');
    if (files && files.length > 0) {
      const db = await openIndexedDB(SHARE_IMPORT_DB, SHARE_IMPORT_STORE);
      if (db) {
        await new Promise((resolve) => {
          try {
            const tx = db.transaction(SHARE_IMPORT_STORE, 'readwrite');
            const store = tx.objectStore(SHARE_IMPORT_STORE);
            files.forEach((file, idx) => {
              if (file && file.name) {
                store.put({
                  id: `shared_${Date.now()}_${idx}`,
                  file,
                  name: file.name,
                  type: file.type || '',
                  timestampUtc: Date.now()
                });
              }
            });
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) {
            resolve(false);
          }
        });
      }
    }
  } catch (e) {
    // Graceful fallback if multipart body parsing fails
  }
  return Response.redirect('/?shared_import=1', 303);
}

// 1. Install: Precache shell & immediately take over
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_URLS);
    }).then(() => self.skipWaiting())
  );
});

// 2. Activate: Purge ALL previous caches and claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Background Sync: Drain Whispersync offline queue when connectivity returns
self.addEventListener('sync', (event) => {
  if (event.tag === WHISPERSYNC_TAG) {
    event.waitUntil(drainWhispersyncQueueInSW());
  }
});

// 4. Fetch: Handle Web Share Target POST /import, navigation, hashed assets, and static files
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Web Share Target API: intercept POST /import from mobile OS share sheet
  if (event.request.method === 'POST' && url.origin === self.location.origin && url.pathname === '/import') {
    event.respondWith(handleWebShareTargetPost(event.request));
    return;
  }

  // Google Fonts caching for offline reading
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open('gpb-fonts-v1').then((c) => c.put(event.request, clone));
          }
          return res;
        }).catch(() => caches.match(event.request));
      })
    );
    return;
  }

  // Bypass non-GET requests or external API calls (e.g. Supabase, Google)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // Bypass video files and range streaming requests from service worker caching
  if (url.pathname.endsWith('.mp4') || url.pathname.endsWith('.webm') || url.pathname.startsWith('/videos/')) {
    return;
  }

  // Navigation requests (HTML pages): Network-first with fast fallback to cached /index.html
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html').then((cached) => cached || caches.match('/')))
    );
    return;
  }

  // Vite's hashed assets (/assets/*): Cache-first (immutable by content hash)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // General static assets (CSS, JS, images, icons, manifest): Stale-While-Revalidate for 0ms loads
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => null);

      // Return cached copy instantly if present; otherwise await network response
      return cachedResponse || fetchPromise.then((networkResponse) => {
        if (networkResponse) return networkResponse;
        if (url.pathname.endsWith('.html') || event.request.mode === 'navigate') {
          return caches.match('/index.html');
        }
        return new Response('Offline: Resource not in local cache', { status: 503, statusText: 'Offline' });
      });
    })
  );
});

// 5. Message Event: Allow window to request skipWaiting or manual sync drain
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'TRIGGER_DRAIN_SYNC') {
    event.waitUntil(drainWhispersyncQueueInSW());
  }
});
