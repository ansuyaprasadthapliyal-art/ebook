// ========================================================
// Liréa Service Worker (v57) — Lightning Fast Speed, Cache-First Static Assets, Whispersync Background Sync & Web Share Target
// ========================================================

const CACHE_NAME = 'lirea-sanctuary-mxlfpz1j';
const WHISPERSYNC_DB = 'lirea_whispersync_db';
const WHISPERSYNC_STORE = 'lirea_sync_queue';
const WHISPERSYNC_TAG = 'lirea-whispersync-queue';
const SHARE_IMPORT_DB = 'lirea_shared_imports_db';
const SHARE_IMPORT_STORE = 'shared_files';

const PRECACHE_URLS = [
  '/login-sanctuary-backdrop.webp',
  '/login-sanctuary-backdrop-mobile.webp',
  '/login-library-sanctuary.webp',
  '/icons/badge-signin.svg',
  '/icons/badge-library.svg',
  '/icons/badge-secure.svg',
  '/',
  '/index.html',
  '/style.css',
  '/manifest.json',
  '/manifest.webmanifest',
  '/favicon.ico',
  '/logo-seal-sm.webp',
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

// 1. Install: Precache shell resiliently & immediately take over
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          fetch(url, { cache: 'no-cache' })
            .then((res) => {
              if (res && res.status === 200) {
                return cache.put(url, res);
              }
            })
            .catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// 2. Activate: Purge ALL previous caches and claim clients immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME && key !== 'gpb-fonts-v1').map((key) => caches.delete(key))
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

  // Permanently suppress legacy Scholar Mochi / Wobnimo requests
  if (url.pathname.includes('reading-companion') || url.pathname.includes('wobnimo')) {
    event.respondWith(
      new Response('// Scholar Mochi permanently eradicated\nif (typeof window !== "undefined") { document.querySelectorAll(".lirea-companion-dock, wobnimo-mascot").forEach(el => el.remove()); }', {
        status: 200,
        headers: { 'Content-Type': 'application/javascript' }
      })
    );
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

  // Bypass non-GET requests or external API calls (e.g. Supabase, Google, Razorpay)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // Bypass video files and range streaming requests from service worker caching
  if (url.pathname.endsWith('.mp4') || url.pathname.endsWith('.webm') || url.pathname.startsWith('/videos/')) {
    return;
  }

  // Book covers & image assets: Cache-First for instant 0ms loads
  if (url.pathname.startsWith('/covers/') || url.pathname.endsWith('.jpg') || url.pathname.endsWith('.png') || url.pathname.endsWith('.svg') || url.pathname.endsWith('.webp') || url.pathname.endsWith('.ico')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        }).catch(() => {
          if (url.pathname.startsWith('/covers/')) {
            return caches.match('/covers/cover-fallback.svg');
          }
          return new Response('', { status: 404 });
        });
      })
    );
    return;
  }

  // Bestsellers immutable chunks & catalog: Cache-First for <50ms repeat opens
  if (
    url.pathname.startsWith('/_next/static/immutable/') ||
    url.pathname === '/books_meta.json' ||
    url.pathname === '/ebook_pdp.js' ||
    url.pathname === '/ebook_pdp.css' ||
    url.pathname === '/bestsellers' ||
    url.pathname === '/bestsellers/' ||
    url.pathname === '/bestsellers.html'
  ) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Book JSON content (/books/*.json): Cache-First for instant offline reading
  if (url.pathname.startsWith('/books/') && url.pathname.endsWith('.json')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return caches.open('lirea-books-offline-v1').then((offlineCache) => {
          return offlineCache.match(event.request).then((offlineCached) => {
            if (offlineCached) return offlineCached;
            return fetch(event.request).then((networkRes) => {
              if (networkRes && networkRes.status === 200) {
                const clone = networkRes.clone();
                offlineCache.put(event.request, clone);
              }
              return networkRes;
            }).catch(() => {
              return new Response(JSON.stringify({ error: 'Book offline unavailable', chapters: [] }), {
                headers: { 'Content-Type': 'application/json' }
              });
            });
          });
        });
      })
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

  // Navigation requests (HTML pages): Network-First to guarantee latest code without stale companion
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
        .catch(() => {
          return caches.match(event.request).then((cached) => {
            return cached || caches.match('/index.html') || caches.match('/');
          });
        })
    );
    return;
  }

  // General static assets (CSS, JS, manifests): Stale-While-Revalidate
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

      return cachedResponse || fetchPromise.then((networkResponse) => {
        if (networkResponse) return networkResponse;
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
