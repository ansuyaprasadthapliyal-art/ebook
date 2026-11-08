/**
 * Reading telemetry, dynamic WPM calculation & analytics tracking event emitter for Liréa Books.
 * - Counts words on current page (`reader:page_view`) and measures reading duration until `reader:page_turn`
 * - Maintains a 5-page rolling average WPM in `localStorage` (`lirea_rolling_wpm_v1` / `lirea_wpm_samples_v1`)
 */

const WPM_SAMPLES_KEY = 'lirea_wpm_samples_v1';
const ROLLING_WPM_KEY = 'lirea_rolling_wpm_v1';
const DEFAULT_WPM = 230;
const MIN_VALID_WPM = 60;
const MAX_VALID_WPM = 750;
const MAX_ROLLING_SAMPLES = 5;

export function countWords(text) {
  if (!text || typeof text !== 'string') return 0;
  const matches = text.trim().match(/[\p{L}\p{N}]+/gu);
  return matches ? matches.length : 0;
}

export class ReaderTrackingEmitter {
  constructor() {
    this.listeners = new Map();
    this.history = [];
    this.maxHistory = 100;
    this.activePageTimer = null;
    this.wpmSamples = this._loadStoredSamples();
  }

  _loadStoredSamples() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(WPM_SAMPLES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(n => typeof n === 'number' && n >= MIN_VALID_WPM && n <= MAX_VALID_WPM).slice(-MAX_ROLLING_SAMPLES);
        }
      }
    } catch (e) {}
    return [];
  }

  _persistWpmSamples() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(WPM_SAMPLES_KEY, JSON.stringify(this.wpmSamples));
      localStorage.setItem(ROLLING_WPM_KEY, String(this.getRollingWpm()));
    } catch (e) {}
  }

  /**
   * Records a single page reading sample (words read over durationMs) and updates the 5-page rolling WPM.
   */
  recordPageWpmSample(wordsOnPage, durationMs) {
    const words = Number(wordsOnPage) || 0;
    const ms = Number(durationMs) || 0;
    if (words < 5 || ms < 500) return this.getRollingWpm();

    const minutes = ms / 60000;
    const rawWpm = Math.round(words / minutes);
    const clampedWpm = Math.max(MIN_VALID_WPM, Math.min(MAX_VALID_WPM, rawWpm));

    this.wpmSamples.push(clampedWpm);
    if (this.wpmSamples.length > MAX_ROLLING_SAMPLES) {
      this.wpmSamples.shift();
    }
    this._persistWpmSamples();
    return this.getRollingWpm();
  }

  /**
   * Returns the rolling average WPM across the last 5 pages (or DEFAULT_WPM = 230 if no samples yet).
   */
  getRollingWpm() {
    if (!this.wpmSamples || this.wpmSamples.length === 0) {
      if (typeof window !== 'undefined') {
        try {
          const saved = Number(localStorage.getItem(ROLLING_WPM_KEY));
          if (saved >= MIN_VALID_WPM && saved <= MAX_VALID_WPM) return Math.round(saved);
        } catch (e) {}
      }
      return DEFAULT_WPM;
    }
    const sum = this.wpmSamples.reduce((acc, v) => acc + v, 0);
    return Math.round(sum / this.wpmSamples.length);
  }

  getWpmSamples() {
    return [...this.wpmSamples];
  }

  /**
   * Subscribe to a reader telemetry event.
   * @param {string} event - e.g. 'reader:page_view', 'reader:page_turn', 'reader:tab_visibility', 'reader:user_activity'
   * @param {Function} callback
   * @returns {Function} Unsubscribe function
   */
  on(event, callback) {
    if (typeof callback !== 'function') return () => {};
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
    return () => {
      const handlers = this.listeners.get(event);
      if (handlers) handlers.delete(callback);
    };
  }

  /**
   * Emit a reader telemetry event with standard anchor & word count payload.
   * Automatically tracks page reading duration between `reader:page_view` and `reader:page_turn`.
   */
  emit(event, payload = {}) {
    const now = payload.timestamp || Date.now();
    const wordsVisible = typeof payload.wordsVisible === 'number'
      ? payload.wordsVisible
      : (countWords(payload.visibleText) || 0);

    // WPM Timer State Machine:
    // Start timer on `reader:page_view`; stop & compute WPM on `reader:page_turn` (and restart for the new page)
    if (event === 'reader:page_view') {
      this.activePageTimer = {
        bookId: payload.bookId || 'unknown',
        startedAt: now,
        wordsOnPage: Math.max(20, wordsVisible || 180)
      };
    } else if (event === 'reader:page_turn') {
      if (this.activePageTimer && (!payload.bookId || this.activePageTimer.bookId === payload.bookId)) {
        const elapsedMs = now - this.activePageTimer.startedAt;
        // Filter out accidental sub-second double taps (< 800ms) and walk-away idle sessions (> 15 mins)
        if (elapsedMs >= 800 && elapsedMs <= 900000) {
          this.recordPageWpmSample(this.activePageTimer.wordsOnPage, elapsedMs);
        }
      }
      // Restart timer for the newly turned-to page
      this.activePageTimer = {
        bookId: payload.bookId || 'unknown',
        startedAt: now,
        wordsOnPage: Math.max(20, wordsVisible || 180)
      };
    }

    const eventData = {
      event,
      bookId: payload.bookId || 'unknown',
      chapterIndex: typeof payload.chapterIndex === 'number' ? payload.chapterIndex : 0,
      offset: {
        paragraphIndex: (payload.offset && typeof payload.offset.paragraphIndex === 'number') ? payload.offset.paragraphIndex : 0,
        charOffset: (payload.offset && typeof payload.offset.charOffset === 'number') ? payload.offset.charOffset : 0
      },
      wordsVisible,
      rollingWpm: this.getRollingWpm(),
      timestamp: now,
      metadata: payload.metadata || {}
    };

    // Keep an in-memory ring buffer for verification and testing
    this.history.push(eventData);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }

    const handlers = this.listeners.get(event);
    if (handlers && handlers.size > 0) {
      handlers.forEach(fn => {
        try {
          fn(eventData);
        } catch (err) {
          console.warn(`[ReaderTracking] Handler error for ${event}:`, err);
        }
      });
    }

    // Also notify wildcard listeners if any
    const allHandlers = this.listeners.get('*');
    if (allHandlers && allHandlers.size > 0) {
      allHandlers.forEach(fn => {
        try {
          fn(eventData);
        } catch (err) {
          console.warn(`[ReaderTracking] Wildcard handler error for ${event}:`, err);
        }
      });
    }

    return eventData;
  }

  getRecentEvents(limit = 10) {
    return this.history.slice(-limit);
  }

  clearHistory() {
    this.history.length = 0;
  }
}

export const readerTracking = new ReaderTrackingEmitter();

/**
 * Hardware & Platform Detection for Live Telemetry
 */
export function detectDevice() {
  if (typeof window === 'undefined') return { deviceType: 'Desktop', os: 'Unknown', browser: 'Unknown' };
  const ua = navigator.userAgent || '';
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(ua);
  const isTablet = /(iPad|Tablet|PlayBook|Silk)|(Android(?!.*Mobile))/i.test(ua);
  return {
    deviceType: isTablet ? 'Tablet' : (isMobile ? 'Mobile' : 'Desktop'),
    os: /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'macOS' : /Win/.test(ua) ? 'Windows' : 'Linux',
    browser: /Chrome/.test(ua) && !/Edg/.test(ua) ? 'Chrome' : /Safari/.test(ua) && !/Chrome/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : /Edg/.test(ua) ? 'Edge' : 'Browser',
    screenWidth: window.screen ? window.screen.width : 0
  };
}

let _heartbeatTimer = null;
export function dispatchReaderHeartbeat(payload = {}) {
  if (typeof window === 'undefined') return;
  clearTimeout(_heartbeatTimer);
  _heartbeatTimer = setTimeout(async () => {
    try {
      let uid = localStorage.getItem('lirea_reader_uid');
      if (!uid) {
        uid = 'reader_' + Math.random().toString(36).slice(2, 9);
        localStorage.setItem('lirea_reader_uid', uid);
      }
      const body = {
        userId: uid,
        bookId: payload.bookId || 'active-book',
        bookTitle: payload.bookTitle || '',
        normalizedPage: payload.page || 1,
        totalPages: payload.totalPages || 100,
        progressPct: payload.pct || 0,
        durationSec: payload.durationSec || 15,
        deviceInfo: detectDevice()
      };
      await fetch('/api/telemetry/heartbeat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true
      });
    } catch (_) {}
  }, 1200);
}

// Automatically subscribe to page turn events
readerTracking.on('reader:page_turn', (data) => {
  dispatchReaderHeartbeat(data);
});

if (typeof window !== 'undefined') {
  window.__lireaTracking = readerTracking;
  window.dispatchReaderHeartbeat = dispatchReaderHeartbeat;
}
