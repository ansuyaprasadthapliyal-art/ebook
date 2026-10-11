/**
 * Reading telemetry & analytics tracking event emitter for Liréa Books.
 * In Phase 1, this acts as a pure in-memory event bus.
 * Zero network requests or Supabase calls are made.
 */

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
   * @param {string} event
   * @param {Object} payload
   * @param {string} payload.bookId
   * @param {number} payload.chapterIndex
   * @param {{ paragraphIndex: number, charOffset: number }} payload.offset
   * @param {number} [payload.wordsVisible]
   * @param {number} [payload.timestamp]
   * @param {Object} [payload.metadata]
   */
  emit(event, payload = {}) {
    const eventData = {
      event,
      bookId: payload.bookId || 'unknown',
      chapterIndex: typeof payload.chapterIndex === 'number' ? payload.chapterIndex : 0,
      offset: {
        paragraphIndex: (payload.offset && typeof payload.offset.paragraphIndex === 'number') ? payload.offset.paragraphIndex : 0,
        charOffset: (payload.offset && typeof payload.offset.charOffset === 'number') ? payload.offset.charOffset : 0
      },
      wordsVisible: typeof payload.wordsVisible === 'number' ? payload.wordsVisible : (countWords(payload.visibleText) || 0),
      timestamp: payload.timestamp || Date.now(),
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

if (typeof window !== 'undefined') {
  window.__lireaTracking = readerTracking;
}
