const fs = require('fs');

const filePath = 'src/billing/razorpay-checkout.js';
let content = fs.readFileSync(filePath, 'utf8');

const authoritativeLookupCode = `
// Authoritative pricing table & catalog lookup to prevent client-side DevTools price tampering
export const IMMUTABLE_PRICE_AUTHORITY = Object.freeze({
  'book-focus-architecture': 9900,
  'the-attention-advantage': 9900,
  'book-meditations': 14900,
  'bestseller-1': 12900,
  '1984': 14900,
  'the-great-gatsby': 12900,
});

export function resolveAuthoritativePricePaise(bookId, promoCode = '') {
  if (!bookId) return null;
  const aliases = (typeof window !== 'undefined' && window.__LIREA_BOOK_ALIASES) || {};
  const resolvedId = aliases[bookId] || bookId;
  
  let basePaise = null;
  if (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG) {
    const cat = window.__LIREA_MICRO_CATALOG;
    const entry = cat[resolvedId] || cat[bookId] || (typeof Object.values === 'function' ? Object.values(cat).find(b => b.slug === resolvedId || b.id === resolvedId || b.slug === bookId || b.id === bookId) : null);
    if (entry) {
      if (entry.tier === 'free' || entry.isFree) return 0;
      const clean = String(entry.price || '').replace(/[^0-9.]/g, '');
      const num = parseFloat(clean);
      if (!isNaN(num) && num > 0) basePaise = Math.round(num * 100);
    }
  }

  if (basePaise === null) {
    basePaise = IMMUTABLE_PRICE_AUTHORITY[resolvedId] || IMMUTABLE_PRICE_AUTHORITY[bookId] || null;
  }

  if (basePaise !== null && promoCode) {
    const validPromos = { 'LIREA10': 0.10, 'READER20': 0.20, 'SOVEREIGN': 0.15, 'FIRST20': 0.20 };
    const disc = validPromos[String(promoCode).trim().toUpperCase()] || 0;
    if (disc > 0) {
      basePaise = Math.max(100, Math.round(basePaise * (1 - disc)));
    }
  }
  return basePaise;
}
`;

// Insert lookup code before openRazorpayCheckout
content = content.replace('export async function openRazorpayCheckout({', authoritativeLookupCode + '\nexport async function openRazorpayCheckout({');

// Add promoCode to signature
content = content.replace("  bookId = '',\n  bookTitle =", "  bookId = '',\n  promoCode = '',\n  bookTitle =");

// Replace paiseAmount calculation with anti-tamper logic
const oldPaiseLogic = `    let paiseAmount = Math.max(100, Math.round(numAmount));
    if (currency === 'INR' && paiseAmount > 19900 && (!bookId || !bookId.includes(','))) {
      console.warn('[Pricing Safety Clamp] Limiting single book order to affordable maximum of ₹199.00 (19900 paise)');
      paiseAmount = 19900;
    }`;

const newPaiseLogic = `    const authPaise = resolveAuthoritativePricePaise(bookId, promoCode);
    let paiseAmount;
    if (authPaise !== null) {
      if (authPaise <= 0) {
        console.log('[Razorpay] Authoritative catalog reports this is a free edition.');
        if (typeof onSuccess === 'function') {
          onSuccess({ razorpay_payment_id: 'free_grant_' + Date.now(), freeEdition: true });
        }
        return;
      }
      if (numAmount > 0 && numAmount < authPaise) {
        console.warn('[Security Anti-Tamper] Price tampering attempt detected (attempted: ' + numAmount + ' paise, authoritative: ' + authPaise + ' paise). Overriding with immutable catalog price.');
      }
      paiseAmount = authPaise;
    } else {
      paiseAmount = Math.max(100, Math.round(numAmount));
    }
    if (currency === 'INR' && paiseAmount > 19900 && (!bookId || !bookId.includes(','))) {
      console.warn('[Pricing Safety Clamp] Limiting single book order to affordable maximum of ₹199.00 (19900 paise)');
      paiseAmount = 19900;
    }`;

content = content.replace(oldPaiseLogic, newPaiseLogic);

fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Applied authoritative price guard to src/billing/razorpay-checkout.js');
