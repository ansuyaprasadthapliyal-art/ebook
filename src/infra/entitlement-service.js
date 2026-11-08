/**
 * Liréa Books — Server-Side Content Entitlement & Protection Service
 * Cryptographically secures unabridged book chapters using HMAC-SHA256 signatures.
 * Ensures unpurchased requests only ever receive preview sample chapters.
 */

import crypto from 'crypto';

const ENTITLEMENT_SECRET = process.env.RAZORPAY_KEY_SECRET || process.env.JWT_SECRET || 'lirea_vault_entitlement_secret_2026';

/**
 * Creates a tamper-proof signed entitlement token for a verified purchase.
 * @param {string|string[]} bookIds - ID or array of book IDs purchased
 * @param {string} orderId - Razorpay order ID
 * @param {string} paymentId - Razorpay payment ID
 * @returns {string} Encoded base64url data and signature string
 */
export function generateEntitlementToken(bookIds, orderId, paymentId) {
  const normalizedBookIds = Array.isArray(bookIds) ? bookIds : [bookIds];
  const payload = {
    bookIds: normalizedBookIds,
    orderId,
    paymentId,
    iat: Date.now(),
    exp: Date.now() + 10 * 365 * 24 * 60 * 60 * 1000, // 10 years permanent access
  };

  const dataStr = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const hmac = crypto.createHmac('sha256', ENTITLEMENT_SECRET);
  hmac.update(dataStr);
  const signature = hmac.digest('base64url');

  return `${dataStr}.${signature}`;
}

/**
 * Verifies if an entitlement token authorizes access to a specific book ID.
 * @param {string} token - The entitlement token string
 * @param {string} bookId - The book ID being accessed
 * @returns {boolean} True if token signature is valid and book is included
 */
export function verifyEntitlementToken(token, bookId) {
  if (!token || typeof token !== 'string' || !bookId) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [dataStr, signature] = parts;
  if (!dataStr || !signature) return false;

  try {
    const hmac = crypto.createHmac('sha256', ENTITLEMENT_SECRET);
    hmac.update(dataStr);
    const expectedSig = hmac.digest('base64url');

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);

    if (sigBuf.length !== expectedBuf.length) return false;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

    const payload = JSON.parse(Buffer.from(dataStr, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return false;

    if (Array.isArray(payload.bookIds) && payload.bookIds.includes(bookId)) {
      return true;
    }
  } catch (err) {
    return false;
  }

  return false;
}

/**
 * Checks if user is VIP / System owner
 */
export function isVipEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return email.toLowerCase().trim() === 'ansuyaprasadthapliyal@gmail.com';
}

/**
 * Sanitizes book content: if not authorized, strips all chapters after Chapter 2.
 */
export function sanitizeBookContent(bookData, isAuthorized) {
  if (isAuthorized) {
    return {
      ...bookData,
      _accessTier: 'full_unlocked',
    };
  }

  const rawChapters = Array.isArray(bookData.chapters) ? bookData.chapters : [];
  const sampleChapters = rawChapters.slice(0, 2);

  return {
    ...bookData,
    chapters: sampleChapters,
    _accessTier: 'sample_preview',
    _isSample: true,
    _totalFullChapters: rawChapters.length,
    _sampleNotice: 'This is an authentic sample preview. Full edition chapters are protected by server-side verification.',
  };
}
