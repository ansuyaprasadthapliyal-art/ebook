/**
 * Liréa Books — Production Rate Limiting & Anti-Abuse Engine
 * Implements sliding-window counter algorithm with RFC-compliant headers
 * and tiered rate limiting for sensitive endpoints (Auth, Checkout, Search).
 */

class SlidingWindowRateLimiter {
  constructor() {
    this.windows = new Map(); // key -> Array<timestamp>
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000);
    if (this.cleanupInterval.unref) this.cleanupInterval.unref();
  }

  /**
   * Checks if a request is allowed
   * @param {string} key Unique identifier (e.g., client IP or User ID + route)
   * @param {number} limit Max allowed requests within window
   * @param {number} windowMs Time window in milliseconds
   * @returns {{ allowed: boolean, remaining: number, resetMs: number, total: number }}
   */
  check(key, limit, windowMs) {
    const now = Date.now();
    const windowStart = now - windowMs;

    let timestamps = this.windows.get(key) || [];
    // Discard timestamps outside the current window
    timestamps = timestamps.filter(ts => ts > windowStart);

    if (timestamps.length >= limit) {
      const oldest = timestamps[0];
      const resetMs = Math.max(0, (oldest + windowMs) - now);
      return {
        allowed: false,
        remaining: 0,
        resetMs,
        total: limit,
      };
    }

    timestamps.push(now);
    this.windows.set(key, timestamps);

    return {
      allowed: true,
      remaining: limit - timestamps.length,
      resetMs: windowMs,
      total: limit,
    };
  }

  cleanup() {
    const now = Date.now();
    for (const [key, timestamps] of this.windows.entries()) {
      const valid = timestamps.filter(ts => now - ts < 3600000);
      if (valid.length === 0) {
        this.windows.delete(key);
      } else {
        this.windows.set(key, valid);
      }
    }
  }
}

export const rateLimiter = new SlidingWindowRateLimiter();

/**
 * Express middleware factory for route-specific rate limiting
 */
export function createRateLimitMiddleware({
  limit = 60,
  windowMs = 60000,
  keyGenerator = (req) => req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || req.socket.remoteAddress || 'unknown',
  message = 'Too many requests, please slow down and try again later.',
} = {}) {
  return (req, res, next) => {
    const key = `${req.baseUrl || ''}${req.path}:${keyGenerator(req)}`;
    const result = rateLimiter.check(key, limit, windowMs);

    res.setHeader('RateLimit-Limit', limit);
    res.setHeader('RateLimit-Remaining', result.remaining);
    res.setHeader('RateLimit-Reset', Math.ceil(result.resetMs / 1000));

    if (!result.allowed) {
      res.setHeader('Retry-After', Math.ceil(result.resetMs / 1000));
      return res.status(429).json({
        error: 'Too Many Requests',
        message,
        retryAfterSeconds: Math.ceil(result.resetMs / 1000),
      });
    }

    next();
  };
}

// Preset rate limiters for typical tiers
export const apiGeneralLimiter = createRateLimitMiddleware({ limit: 120, windowMs: 60000 });
export const paymentCheckoutLimiter = createRateLimitMiddleware({ limit: 15, windowMs: 60000, message: 'Too many payment requests initiated. Please wait a minute.' });
export const authRateLimiter = createRateLimitMiddleware({ limit: 10, windowMs: 60000, message: 'Too many authentication attempts. Please wait before retrying.' });
