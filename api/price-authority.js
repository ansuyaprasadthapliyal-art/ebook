import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Cache the parsed micro catalog
let pdpCatalogCache = null;
function getPdpCatalog() {
  if (pdpCatalogCache) return pdpCatalogCache;
  try {
    const candidates = [
      path.join(__dirname, '..', 'books', 'pdp_catalog_micro.json'),
      path.join(__dirname, '..', 'public', 'books', 'pdp_catalog_micro.json'),
      path.join(process.cwd(), 'books', 'pdp_catalog_micro.json'),
      path.join(process.cwd(), 'public', 'books', 'pdp_catalog_micro.json')
    ];
    for (const p of candidates) {
      if (fs.existsSync(p)) {
        pdpCatalogCache = JSON.parse(fs.readFileSync(p, 'utf8'));
        return pdpCatalogCache;
      }
    }
  } catch (err) {
    console.warn('[Price Authority]: Failed reading pdp_catalog_micro.json:', err.message);
  }
  return {};
}

// Immutable Fallback Price Map for Key Books (in paise, e.g. 9900 = ₹99.00)
export const IMMUTABLE_BOOK_PRICES = {
  'book-focus-architecture': 9900,  // ₹99.00
  'book-focus-advantage': 9900,     // ₹99.00
  'book-meditations': 14900,        // ₹149.00
  'book-paid-1': 9900,              // ₹99.00
};

// Official Valid Server-Enforced Promo Codes
export const VALID_PROMO_CODES = {
  'LIREA10': 0.10,   // 10% OFF
  'SOVEREIGN': 0.10, // 10% OFF
  'READER20': 0.20,  // 20% OFF
  'FIRST20': 0.20,   // 20% OFF
};

/**
 * Calculates authoritative, tamper-proof order amount strictly on the server.
 * Any client-supplied 'amount' is completely ignored.
 *
 * @param {Object} params
 * @param {string} [params.bookId]
 * @param {string[]} [params.bookIds]
 * @param {string} [params.promoCode]
 * @param {string} [params.currency='INR']
 * @returns {{amount: number, currency: string, appliedDiscount: number, promoCode: string|null, bookIds: string[], bookId: string, bookTitle: string}}
 */
export function calculateAuthoritativeAmount({ bookId, bookIds = [], promoCode, currency = 'INR' } = {}) {
  const targetIds = Array.isArray(bookIds) && bookIds.length > 0
    ? bookIds.map(x => String(x).trim()).filter(Boolean)
    : (bookId ? [String(bookId).trim()] : []);

  if (targetIds.length === 0) {
    const error = new Error('Mandatory bookId or bookIds required. Unspecified purchases are prohibited.');
    error.statusCode = 400;
    throw error;
  }

  const catalog = getPdpCatalog();
  let totalPaise = 0;
  const bookTitles = [];

  for (const rawId of targetIds) {
    const id = String(rawId).trim();
    let bookPaise = 0;
    let bookTitle = 'Liréa Collector Edition';

    if (IMMUTABLE_BOOK_PRICES[id]) {
      bookPaise = IMMUTABLE_BOOK_PRICES[id];
      bookTitle = (catalog[id] && catalog[id].title) || 'The Attention Advantage';
    } else if (catalog[id]) {
      const entry = catalog[id];
      bookTitle = entry.title || id;
      if (entry.price && entry.price !== 'FREE') {
        const parsed = parseFloat(entry.price.replace(/[^0-9.]/g, ''));
        if (!isNaN(parsed) && parsed > 0) {
          bookPaise = Math.round(parsed * 100);
        }
      }
    }

    // Single book safety boundaries:
    // If not found in catalog, default to standard single book price ₹149.00
    if (!bookPaise || bookPaise <= 0) {
      bookPaise = 14900;
    }

    // Affordable ceiling: single book capped at ₹199.00 (19900 paise)
    if (bookPaise > 19900) {
      bookPaise = 19900;
    }
    // Floor safety: single paid book never below ₹99.00 (9900 paise) before discount
    if (bookPaise < 9900) {
      bookPaise = 9900;
    }

    totalPaise += bookPaise;
    bookTitles.push(bookTitle);
  }

  // Multi-book cart safety ceiling: maximum ₹599.00 (59900 paise)
  if (targetIds.length > 1 && totalPaise > 59900) {
    totalPaise = 59900;
  }

  // Authoritative Promo Code Verification
  let discountFraction = 0;
  const cleanPromo = String(promoCode || '').trim().toUpperCase();
  if (cleanPromo && VALID_PROMO_CODES[cleanPromo]) {
    discountFraction = VALID_PROMO_CODES[cleanPromo];
  }

  if (discountFraction > 0) {
    totalPaise = Math.round(totalPaise * (1 - discountFraction));
  }

  // Hard floor: never lower than 100 paise (₹1.00)
  totalPaise = Math.max(100, Math.round(totalPaise));

  return {
    amount: totalPaise,
    currency: (currency || 'INR').toUpperCase(),
    appliedDiscount: discountFraction,
    promoCode: cleanPromo || null,
    bookIds: targetIds,
    bookId: targetIds[0],
    bookTitle: bookTitles.join(', ').slice(0, 200),
  };
}
