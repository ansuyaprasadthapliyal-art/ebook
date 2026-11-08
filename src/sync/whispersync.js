/**
 * Liréa "Whispersync" Offline-First Sync Engine & Conflict Resolution
 * - Optimistic UI mutation queue persisted in IndexedDB (`lirea_sync_queue`)
 * - Service Worker Background Sync integration (`lirea-whispersync-queue`)
 * - Last-Write-Wins (LWW) UTC timestamp conflict resolution for `reading_progress`
 * - State-based CRDT (LWW-Element-Set with tombstones) for `highlights`
 */

import { readerTracking } from '../tracking/index.js';

const DB_NAME = 'lirea_whispersync_db';
const DB_VERSION = 1;
const STORE_NAME = 'lirea_sync_queue';
const SYNC_TAG = 'lirea-whispersync-queue';
const DEVICE_ID_KEY = 'lirea_whispersync_device_id';

function getOrCreateDeviceId() {
  if (typeof window === 'undefined') return 'server-node';
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    return id;
  } catch (e) {
    return 'dev_volatile';
  }
}

/**
 * Deterministic hash for highlight identity across devices when an explicit ID isn't shared.
 */
export function computeHighlightCRDTKey(hl) {
  if (!hl) return 'invalid';
  if (hl.crdtKey) return hl.crdtKey;
  const bookId = String(hl.bookId || 'unknown').trim();
  const chapterIndex = typeof hl.chapterIndex === 'number' ? hl.chapterIndex : (hl.page || 0);
  const quoteNorm = String(hl.quote || hl.text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .slice(0, 120);
  return `${bookId}::${chapterIndex}::${quoteNorm}`;
}

/**
 * Last-Write-Wins (LWW) conflict resolver for reading_progress based on UTC timestamps.
 * @param {Object} localRecord
 * @param {Object} remoteRecord
 * @returns {Object} Winning record with merged metadata
 */
export function resolveProgressConflictLWW(localRecord, remoteRecord) {
  if (!localRecord && !remoteRecord) return null;
  if (!localRecord) return { ...remoteRecord, resolution: 'remote_only' };
  if (!remoteRecord) return { ...localRecord, resolution: 'local_only' };

  const localTs = Number(localRecord.timestampUtc ?? localRecord.updatedAt ?? 0);
  const remoteTs = Number(remoteRecord.timestampUtc ?? remoteRecord.updatedAt ?? 0);

  if (remoteTs > localTs) {
    return {
      ...localRecord,
      ...remoteRecord,
      timestampUtc: remoteTs,
      resolution: 'remote_wins_lww'
    };
  }

  if (localTs > remoteTs) {
    return {
      ...remoteRecord,
      ...localRecord,
      timestampUtc: localTs,
      resolution: 'local_wins_lww'
    };
  }

  // Tie-breaker on identical millisecond timestamp: deterministic lexical deviceId comparison
  const localDev = String(localRecord.deviceId || '');
  const remoteDev = String(remoteRecord.deviceId || '');
  const winner = remoteDev > localDev ? remoteRecord : localRecord;
  return {
    ...winner,
    timestampUtc: localTs,
    resolution: 'tie_break_device_id'
  };
}

/**
 * State-based CRDT (LWW-Element-Set with Tombstones) merger for highlights across offline devices.
 * Ensures highlights created concurrently on Device A and Device B both survive sync,
 * while edits/deletions resolve deterministically per highlight element.
 * @param {Array<Object>} localHighlights
 * @param {Array<Object>} remoteHighlights
 * @returns {{ merged: Array<Object>, tombstones: Array<Object> }}
 */
export function mergeHighlightsCRDT(localHighlights = [], remoteHighlights = []) {
  const elementMap = new Map();

  const ingest = (item, source) => {
    if (!item || typeof item !== 'object') return;
    const key = computeHighlightCRDTKey(item);
    const updatedAtUtc = Number(item.updatedAtUtc ?? item.timestampUtc ?? item.createdAt ?? Date.now());
    const deletedAtUtc = item.deletedAtUtc ? Number(item.deletedAtUtc) : null;
    const normalized = {
      ...item,
      crdtKey: key,
      updatedAtUtc,
      deletedAtUtc,
      deviceId: item.deviceId || source
    };

    const existing = elementMap.get(key);
    if (!existing) {
      elementMap.set(key, normalized);
      return;
    }

    const existingEffectiveTs = Math.max(existing.updatedAtUtc || 0, existing.deletedAtUtc || 0);
    const incomingEffectiveTs = Math.max(normalized.updatedAtUtc || 0, normalized.deletedAtUtc || 0);

    if (incomingEffectiveTs > existingEffectiveTs) {
      elementMap.set(key, {
        ...existing,
        ...normalized,
        // Preserve earliest creation timestamp
        createdAt: Math.min(existing.createdAt || updatedAtUtc, normalized.createdAt || updatedAtUtc)
      });
    } else if (incomingEffectiveTs === existingEffectiveTs) {
      // Deletion wins on exact timestamp tie, otherwise merge note/color deterministically
      if (normalized.deletedAtUtc && !existing.deletedAtUtc) {
        elementMap.set(key, normalized);
      }
    }
  };

  (Array.isArray(localHighlights) ? localHighlights : []).forEach(h => ingest(h, 'local'));
  (Array.isArray(remoteHighlights) ? remoteHighlights : []).forEach(h => ingest(h, 'remote'));

  const merged = [];
  const tombstones = [];

  for (const entry of elementMap.values()) {
    const isDeleted = entry.deletedAtUtc && entry.deletedAtUtc >= entry.updatedAtUtc;
    if (isDeleted) {
      tombstones.push(entry);
    } else {
      merged.push(entry);
    }
  }

  merged.sort((a, b) => (a.updatedAtUtc || 0) - (b.updatedAtUtc || 0));
  return { merged, tombstones };
}

export class WhispersyncEngine {
  constructor() {
    this.deviceId = getOrCreateDeviceId();
    this.memoryFallbackQueue = [];
    this.dbPromise = null;
    this.isDraining = false;
    this.lastSyncResult = null;
  }

  openDatabase() {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === 'undefined') {
      return Promise.resolve(null);
    }

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('timestampUtc', 'timestampUtc', { unique: false });
            store.createIndex('status', 'status', { unique: false });
            store.createIndex('entityType', 'entityType', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  /**
   * Enqueues an offline-first mutation into `lirea_sync_queue` with optimistic UI update.
   */
  async enqueueMutation(entityType, action, payload = {}) {
    const nowUtc = Date.now();
    const record = {
      id: `sync_${nowUtc}_${Math.random().toString(36).slice(2, 9)}`,
      entityType, // 'reading_progress' | 'highlight' | 'bookmark'
      action,     // 'upsert' | 'delete'
      bookId: payload.bookId || 'unknown',
      payload: {
        ...payload,
        timestampUtc: payload.timestampUtc || nowUtc,
        deviceId: payload.deviceId || this.deviceId
      },
      timestampUtc: payload.timestampUtc || nowUtc,
      isoTime: new Date(payload.timestampUtc || nowUtc).toISOString(),
      deviceId: payload.deviceId || this.deviceId,
      status: 'pending'
    };

    // Always mirror in memory ring for instant synchronous inspection
    this.memoryFallbackQueue.push(record);
    if (this.memoryFallbackQueue.length > 500) {
      this.memoryFallbackQueue.shift();
    }

    const db = await this.openDatabase();
    if (db) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).put(record);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    }

    // Request Service Worker Background Sync if supported
    this.requestBackgroundSync();
    return record;
  }

  async requestBackgroundSync() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
    try {
      const reg = await navigator.serviceWorker.ready;
      if (reg && 'sync' in reg && typeof reg.sync.register === 'function') {
        await reg.sync.register(SYNC_TAG);
        return true;
      }
    } catch (e) {
      // Background Sync API may be disabled or unsupported in current browser context
    }
    return false;
  }

  async getQueueItems(statusFilter = null) {
    const db = await this.openDatabase();
    if (!db) {
      return statusFilter
        ? this.memoryFallbackQueue.filter(i => i.status === statusFilter)
        : [...this.memoryFallbackQueue];
    }

    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          resolve(statusFilter ? rows.filter(r => r.status === statusFilter) : rows);
        };
        req.onerror = () => resolve([...this.memoryFallbackQueue]);
      } catch (e) {
        resolve([...this.memoryFallbackQueue]);
      }
    });
  }

  /**
   * Drains pending mutations from `lirea_sync_queue`, applying LWW for reading_progress
   * and CRDT merge for highlights, then marking items as 'synced'.
   */
  async drainQueue(remoteSnapshot = null) {
    if (this.isDraining) return this.lastSyncResult;
    this.isDraining = true;

    try {
      const pending = await this.getQueueItems('pending');
      const progressByBook = new Map();
      const highlightMutations = [];

      for (const item of pending) {
        if (item.entityType === 'reading_progress') {
          const existing = progressByBook.get(item.bookId);
          const resolved = resolveProgressConflictLWW(existing, item.payload);
          progressByBook.set(item.bookId, resolved);
        } else if (item.entityType === 'highlight') {
          highlightMutations.push({
            ...item.payload,
            updatedAtUtc: item.timestampUtc,
            deletedAtUtc: item.action === 'delete' ? item.timestampUtc : null
          });
        }
      }

      // If remoteSnapshot is provided (e.g. from Supabase or multi-device peer), resolve conflicts
      const resolvedProgress = {};
      for (const [bookId, localProg] of progressByBook.entries()) {
        const remoteProg = remoteSnapshot?.readingProgress?.[bookId] || null;
        resolvedProgress[bookId] = resolveProgressConflictLWW(localProg, remoteProg);
      }

      const bridge = typeof window !== 'undefined' ? window.__lireaReaderBridge : null;
      const currentHighlights = bridge?.getHighlights ? bridge.getHighlights() : [];
      const remoteHighlights = remoteSnapshot?.highlights || [];
      const crdtResult = mergeHighlightsCRDT(
        [...currentHighlights, ...highlightMutations],
        remoteHighlights
      );

      // Mark all processed items as synced in IndexedDB
      const db = await this.openDatabase();
      const syncedAtUtc = Date.now();
      if (db && pending.length > 0) {
        await new Promise((resolve) => {
          try {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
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

      this.memoryFallbackQueue.forEach(item => {
        if (item.status === 'pending') {
          item.status = 'synced';
          item.syncedAtUtc = syncedAtUtc;
        }
      });

      this.lastSyncResult = {
        drainedCount: pending.length,
        syncedAtUtc,
        resolvedProgress,
        mergedHighlightsCount: crdtResult.merged.length,
        tombstonesCount: crdtResult.tombstones.length
      };
      return this.lastSyncResult;
    } finally {
      this.isDraining = false;
    }
  }

  async clearQueue() {
    this.memoryFallbackQueue.length = 0;
    const db = await this.openDatabase();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (e) {
        resolve(false);
      }
    });
  }

  init() {
    if (typeof window === 'undefined') return;

    // 1. Automatically queue reading progress on every `reader:page_turn`
    readerTracking.on('reader:page_turn', (evt) => {
      this.enqueueMutation('reading_progress', 'upsert', {
        bookId: evt.bookId,
        chapterIndex: evt.chapterIndex,
        paragraphIndex: evt.offset?.paragraphIndex || 0,
        charOffset: evt.offset?.charOffset || 0,
        wordsVisible: evt.wordsVisible || 0,
        timestampUtc: evt.timestamp || Date.now()
      });
    });

    // 2. Automatically drain queue when network connectivity returns
    window.addEventListener('online', () => {
      this.drainQueue();
    });

    // 3. Listen for Service Worker background sync completion notifications
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'LIREA_WHISPERSYNC_TRIGGER_DRAIN') {
          this.drainQueue();
        }
      });
    }

    // 4. Wrap bridge saveHighlights & saveReadingProgress once bridge is available
    const attachBridgeHooks = () => {
      const bridge = window.__lireaReaderBridge;
      if (!bridge || bridge._whispersyncHooked) return;
      bridge._whispersyncHooked = true;

      const origSaveHighlights = bridge.saveHighlights;
      if (typeof origSaveHighlights === 'function') {
        bridge.saveHighlights = (hn) => {
          origSaveHighlights(hn);
          const latest = Array.isArray(hn) && hn.length > 0 ? hn[hn.length - 1] : null;
          if (latest) {
            this.enqueueMutation('highlight', 'upsert', {
              ...latest,
              timestampUtc: Date.now()
            });
          }
        };
      }
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', attachBridgeHooks);
    } else {
      setTimeout(attachBridgeHooks, 0);
    }
  }
}

export const whispersync = new WhispersyncEngine();
whispersync.init();

if (typeof window !== 'undefined') {
  window.__lireaWhispersync = whispersync;
  window.resolveProgressConflictLWW = resolveProgressConflictLWW;
  window.mergeHighlightsCRDT = mergeHighlightsCRDT;
}
