/**
 * Liréa Native OS PWA Integration (Kindle Native Level)
 * 1. File Handling API (`window.launchQueue`): Opens .pdf and .epub files double-clicked in Windows/macOS Explorer/Finder.
 * 2. Web Share Target Consumer (`/?shared_import=1`): Imports books shared from Android/iOS system Share Sheet via `/import`.
 */

const SHARE_IMPORT_DB = 'lirea_shared_imports_db';
const SHARE_IMPORT_STORE = 'shared_files';

function openSharedImportsDB() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(SHARE_IMPORT_DB, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(SHARE_IMPORT_STORE)) {
          db.createObjectStore(SHARE_IMPORT_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

export class LireaPWAOSIntegration {
  constructor() {
    this.launchedFilesHistory = [];
    this.launchQueueAttached = false;
  }

  async forwardFileToVaultImporter(file) {
    if (!file) return false;
    this.launchedFilesHistory.push({
      name: file.name || 'unnamed',
      size: file.size || 0,
      type: file.type || '',
      timestampUtc: Date.now()
    });

    // Skip intro if currently playing so user lands directly in their imported book
    if (typeof window.finishIntro === 'function') {
      try { window.finishIntro(); } catch (e) {}
    }

    if (typeof window.handleFileImport === 'function') {
      await window.handleFileImport(file);
      return true;
    }

    // Wait briefly if app.js is still finishing DOMContentLoaded
    return new Promise((resolve) => {
      setTimeout(async () => {
        if (typeof window.handleFileImport === 'function') {
          await window.handleFileImport(file);
          resolve(true);
        } else {
          resolve(false);
        }
      }, 150);
    });
  }

  /**
   * Registers the File Handling API consumer (`window.launchQueue`).
   */
  registerFileHandlingConsumer() {
    if (typeof window === 'undefined') return false;
    if ('launchQueue' in window && window.launchQueue && typeof window.launchQueue.setConsumer === 'function') {
      window.launchQueue.setConsumer(async (launchParams) => {
        if (!launchParams || !Array.isArray(launchParams.files) || launchParams.files.length === 0) {
          return;
        }
        for (const fileHandle of launchParams.files) {
          try {
            const file = typeof fileHandle.getFile === 'function'
              ? await fileHandle.getFile()
              : fileHandle;
            if (file) {
              await this.forwardFileToVaultImporter(file);
            }
          } catch (err) {
            console.warn('[PWA FileHandler] Failed to read launched file handle:', err);
          }
        }
      });
      this.launchQueueAttached = true;
      return true;
    }
    return false;
  }

  /**
   * Consumes any files queued by the Service Worker's Web Share Target (`POST /import`).
   */
  async consumeSharedTargetImports() {
    const db = await openSharedImportsDB();
    if (!db) return 0;

    const sharedItems = await new Promise((resolve) => {
      try {
        const tx = db.transaction(SHARE_IMPORT_STORE, 'readonly');
        const req = tx.objectStore(SHARE_IMPORT_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (e) {
        resolve([]);
      }
    });

    if (sharedItems.length === 0) return 0;

    for (const entry of sharedItems) {
      if (entry && entry.file) {
        await this.forwardFileToVaultImporter(entry.file);
      }
    }

    // Clear processed shared files
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(SHARE_IMPORT_STORE, 'readwrite');
        tx.objectStore(SHARE_IMPORT_STORE).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });

    // Clean up `?shared_import=1` query param without reloading
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('shared_import')) {
        url.searchParams.delete('shared_import');
        window.history.replaceState({}, document.title, url.pathname + url.search);
      }
    } catch (e) {}

    return sharedItems.length;
  }

  init() {
    if (typeof window === 'undefined') return;
    this.registerFileHandlingConsumer();

    const checkShareImport = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('shared_import') === '1') {
          this.consumeSharedTargetImports();
        }
      } catch (e) {}
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', checkShareImport);
    } else {
      checkShareImport();
    }
  }
}

export const pwaOSIntegration = new LireaPWAOSIntegration();
pwaOSIntegration.init();

if (typeof window !== 'undefined') {
  window.__lireaPWAIntegration = pwaOSIntegration;
}
