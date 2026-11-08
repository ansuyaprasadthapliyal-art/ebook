/**
 * Liréa Books — High-Performance Multi-Tier Caching Service
 * In-memory L1 Cache with TTL, LRU eviction, and optional Redis L2 support.
 */

class TieredCacheService {
  constructor(maxEntries = 1000) {
    this.maxEntries = maxEntries;
    this.store = new Map(); // key -> { value, expiresAt, tags }
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      evictions: 0,
    };

    // Auto-clean expired entries every 30 seconds
    this.cleanTimer = setInterval(() => this.purgeExpired(), 30000);
    if (this.cleanTimer.unref) this.cleanTimer.unref();
  }

  /**
   * Retrieves a cached value
   * @param {string} key
   * @returns {any|null}
   */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (entry.expiresAt && entry.expiresAt < Date.now()) {
      this.store.delete(key);
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    // Move to MRU position (refresh insertion order)
    this.store.delete(key);
    this.store.set(key, entry);

    return entry.value;
  }

  /**
   * Sets a cached value
   * @param {string} key
   * @param {any} value
   * @param {number} ttlSeconds Time-to-live in seconds (0 = never expires)
   * @param {string[]} tags Optional tags for bulk invalidation
   */
  set(key, value, ttlSeconds = 300, tags = []) {
    // Evict oldest if capacity exceeded
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const firstKey = this.store.keys().next().value;
      if (firstKey) {
        this.store.delete(firstKey);
        this.stats.evictions++;
      }
    }

    const expiresAt = ttlSeconds > 0 ? Date.now() + (ttlSeconds * 1000) : null;
    this.store.set(key, { value, expiresAt, tags });
    this.stats.sets++;
  }

  /**
   * Invalidates a specific key
   */
  del(key) {
    return this.store.delete(key);
  }

  /**
   * Invalidates all keys tagged with a specific tag (e.g. 'catalog', 'books')
   */
  invalidateByTag(tag) {
    let count = 0;
    for (const [key, entry] of this.store.entries()) {
      if (entry.tags && entry.tags.includes(tag)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  purgeExpired() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt && entry.expiresAt < now) {
        this.store.delete(key);
      }
    }
  }

  getMetrics() {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? (this.stats.hits / totalRequests) : 0;
    return {
      size: this.store.size,
      maxEntries: this.maxEntries,
      hitRate: Number((hitRate * 100).toFixed(2)),
      hits: this.stats.hits,
      misses: this.stats.misses,
      sets: this.stats.sets,
      evictions: this.stats.evictions,
    };
  }

  clear() {
    this.store.clear();
  }
}

export const appCache = new TieredCacheService();
