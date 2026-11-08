/**
 * Liréa Books — Offline PWA Manager & Storage Engine
 * Manages Cache Storage and IndexedDB for 100% offline reading.
 * Provides floating online/offline status notifications and book download capabilities.
 */

const OFFLINE_CACHE_NAME = 'lirea-books-offline-v1';
const OFFLINE_DB_NAME = 'lirea_offline_sanctuary_db';
const OFFLINE_STORE_NAME = 'offline_books';

function openOfflineDB() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(OFFLINE_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(OFFLINE_STORE_NAME)) {
          db.createObjectStore(OFFLINE_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

export class LireaOfflineManager {
  constructor() {
    this.isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    this.downloadedBooks = new Set();
    this.statusBanner = null;
    this.init();
  }

  async init() {
    if (typeof window === 'undefined') return;

    // Load list of already downloaded books
    await this.refreshDownloadedSet();

    // Setup network listeners
    window.addEventListener('online', () => this.handleNetworkChange(true));
    window.addEventListener('offline', () => this.handleNetworkChange(false));

    // Show initial banner if already offline
    if (!this.isOnline) {
      this.showStatusBanner(false);
    }
  }

  async refreshDownloadedSet() {
    const list = await this.getAllDownloadedBooks();
    this.downloadedBooks = new Set(list.map(b => b.id));
  }

  handleNetworkChange(isOnline) {
    this.isOnline = isOnline;
    this.showStatusBanner(isOnline);
    window.dispatchEvent(new CustomEvent('lirea:network_status', { detail: { isOnline } }));
  }

  showStatusBanner(isOnline) {
    if (!this.statusBanner) {
      this.statusBanner = document.createElement('div');
      this.statusBanner.id = 'lirea-network-status-banner';
      this.statusBanner.style.cssText = `
        position: fixed;
        bottom: 74px;
        left: 50%;
        transform: translateX(-50%) translateY(20px);
        background: rgba(22, 27, 34, 0.94);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(212, 163, 89, 0.35);
        color: #f0f6fc;
        padding: 9px 18px;
        border-radius: 9999px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-size: 0.85rem;
        font-weight: 500;
        letter-spacing: 0.02em;
        z-index: 999999;
        display: flex;
        align-items: center;
        gap: 8px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
        opacity: 0;
        pointer-events: none;
        transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
      `;
      document.body.appendChild(this.statusBanner);
    }

    if (isOnline) {
      this.statusBanner.style.borderColor = 'rgba(74, 222, 128, 0.4)';
      this.statusBanner.innerHTML = `
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4ade80;"></span>
        <span>Connected &bull; Whispersync active</span>
      `;
      this.statusBanner.style.opacity = '1';
      this.statusBanner.style.transform = 'translateX(-50%) translateY(0)';
      setTimeout(() => {
        if (this.statusBanner) {
          this.statusBanner.style.opacity = '0';
          this.statusBanner.style.transform = 'translateX(-50%) translateY(20px)';
        }
      }, 3200);
    } else {
      this.statusBanner.style.borderColor = 'rgba(234, 179, 8, 0.5)';
      this.statusBanner.innerHTML = `
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#eab308;"></span>
        <span>Offline Sanctuary Mode &bull; Reading from local cache</span>
      `;
      this.statusBanner.style.opacity = '1';
      this.statusBanner.style.transform = 'translateX(-50%) translateY(0)';
    }
  }

  async isBookDownloaded(bookId) {
    if (!bookId) return false;
    if (this.downloadedBooks.has(bookId)) return true;
    const db = await openOfflineDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(OFFLINE_STORE_NAME, 'readonly');
        const req = tx.objectStore(OFFLINE_STORE_NAME).get(bookId);
        req.onsuccess = () => resolve(!!req.result);
        req.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async downloadBook(book) {
    if (!book || !book.id) return { success: false, error: 'Invalid book' };

    try {
      // 1. Fetch and store book JSON
      let bookData = null;
      const jsonUrl = `/books/${book.id}.json`;
      const response = await fetch(jsonUrl);
      if (response.ok) {
        bookData = await response.json();
        // Also cache response in Cache Storage
        if ('caches' in window) {
          const cache = await caches.open(OFFLINE_CACHE_NAME);
          await cache.put(jsonUrl, new Response(JSON.stringify(bookData), {
            headers: { 'Content-Type': 'application/json' }
          }));
          if (book.cover) {
            try {
              const coverRes = await fetch(book.cover);
              if (coverRes.ok) await cache.put(book.cover, coverRes);
            } catch (_) {}
          }
        }
      }

      // 2. Persist in IndexedDB
      const db = await openOfflineDB();
      if (db) {
        await new Promise((resolve, reject) => {
          const tx = db.transaction(OFFLINE_STORE_NAME, 'readwrite');
          const store = tx.objectStore(OFFLINE_STORE_NAME);
          store.put({
            id: book.id,
            title: book.title || 'Untitled',
            author: book.author || 'Unknown',
            cover: book.cover || '',
            price: book.price || 'FREE',
            tier: book.tier || 'free',
            category: book.category || 'Classics',
            downloadedAt: Date.now(),
            chaptersCount: bookData?.chapters?.length || 1,
            bookData: bookData || null
          });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        });
      }

      this.downloadedBooks.add(book.id);
      window.dispatchEvent(new CustomEvent('lirea:book_downloaded', { detail: { bookId: book.id } }));
      return { success: true };
    } catch (err) {
      console.error('[OfflineManager] Failed to download book:', err);
      return { success: false, error: err.message };
    }
  }

  async removeDownloadedBook(bookId) {
    if (!bookId) return false;
    const db = await openOfflineDB();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(OFFLINE_STORE_NAME, 'readwrite');
          tx.objectStore(OFFLINE_STORE_NAME).delete(bookId);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    if ('caches' in window) {
      try {
        const cache = await caches.open(OFFLINE_CACHE_NAME);
        await cache.delete(`/books/${bookId}.json`);
      } catch (_) {}
    }

    this.downloadedBooks.delete(bookId);
    window.dispatchEvent(new CustomEvent('lirea:book_removed_offline', { detail: { bookId } }));
    return true;
  }

  async getAllDownloadedBooks() {
    const db = await openOfflineDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(OFFLINE_STORE_NAME, 'readonly');
        const req = tx.objectStore(OFFLINE_STORE_NAME).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }
}

export const offlineManager = new LireaOfflineManager();

if (typeof window !== 'undefined') {
  window.__lireaOfflineManager = offlineManager;
}
