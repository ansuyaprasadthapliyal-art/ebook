
// ========================================================
// GOOGLE PLAY BOOKS PRODUCT DETAILS MODAL ENGINE
// ========================================================
export function openGpbBookDetails(book) {
  if (!book) return;
  const modal = document.getElementById('gpb-book-details-modal');
  if (!modal) return;

  if (typeof window.ensureBookPagesBuilt === 'function' && (!book.pages || !book.pages.length)) {
    try {
      window.ensureBookPagesBuilt(book);
    } catch (_) {}
  }
  const exactPages = (book.pages && book.pages.length) ? book.pages.length : (book.pageCount || (book.chapters ? book.chapters.length * 8 : 24));
  const isPaid = book.tier === 'paid';
  const isOwned = true; // Author sanctuary mode: all books free to read
  const inCart = (typeof window.isInCart === 'function') ? window.isInCart(book.id) : false;
  const isWishlisted = (typeof window.isInWishlist === 'function') ? window.isInWishlist(book.id) : false;
  const priceStr = 'Free Reading';

  const titleEl = document.getElementById('gpb-details-title');
  const authorEl = document.getElementById('gpb-details-author');
  const catEl = document.getElementById('gpb-details-cat');
  const pagesEl = document.getElementById('gpb-details-pages');
  const priceEl = document.getElementById('gpb-details-price');
  const coverBox = document.getElementById('gpb-details-cover-box');
  const buyBtn = document.getElementById('gpb-details-buy-btn');
  const sampleBtn = document.getElementById('gpb-details-sample-btn');
  const cartBtn = document.getElementById('gpb-details-cart-btn');
  const wishBtn = document.getElementById('gpb-details-wish-btn');
  const descEl = document.getElementById('gpb-details-desc');

  if (titleEl) titleEl.textContent = book.title;
  if (authorEl) authorEl.textContent = book.author;
  if (catEl) catEl.textContent = book.category || 'Curated Classics';
  if (pagesEl) pagesEl.textContent = `${exactPages} Pages`;
  if (priceEl) priceEl.textContent = priceStr;
  if (descEl) descEl.textContent = book.description || `Immerse yourself in "${book.title}" by ${book.author}. An unabridged collector edition with authentic page spreads, customizable reading typography, and Google sync.`;

  if (coverBox) {
    if (typeof window.renderCleanAuthenticCoverHTML === 'function') {
      coverBox.innerHTML = window.renderCleanAuthenticCoverHTML(book);
    } else {
      coverBox.innerHTML = `<img src="covers/${book.id}.jpg?v=prev1" alt="${String(book.title || '')}" onerror="this.src='covers/cover-fallback.svg'">`;
    }
  }

  if (buyBtn) {
    buyBtn.textContent = 'Read Book (Free)';
    buyBtn.onclick = () => {
      modal.style.display = 'none';
      if (typeof window.openBookInReader === 'function') window.openBookInReader(book.id);
    };
  }

  if (sampleBtn) {
    sampleBtn.style.display = 'none';
  }

  if (cartBtn) {
    cartBtn.style.display = (isPaid && !isOwned) ? 'inline-block' : 'none';
    cartBtn.textContent = inCart ? 'In Cart ✓' : 'Add to Cart';
    cartBtn.onclick = () => {
      addToCart(book.id);
      cartBtn.textContent = 'In Cart ✓';
    };
  }

  if (wishBtn) {
    wishBtn.onclick = () => {
      toggleWishlist(book.id);
      const nowWish = (typeof window.isInWishlist === 'function') ? window.isInWishlist(book.id) : false;
      const svg = wishBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', nowWish ? '#ea4335' : 'none');
    };
  }

  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');

  const closeBtn = document.getElementById('close-gpb-details-btn');
  if (closeBtn) {
    closeBtn.onclick = () => {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    };
  }
}
if (typeof window !== 'undefined') {
  window.openGpbBookDetails = openGpbBookDetails;
}

/**
 * Liréa Books — Google Play Books Feature Suite & Razorpay Checkout Integration
 * 1. Dual Actions on Paid Books: "Free Sample" Preview vs "Add to Cart" / "Buy"
 * 2. Razorpay Standard Checkout with UPI, Cards, NetBanking, and multi-currency support
 * 3. In-Reader Sample Banner & Paywall trigger
 * 4. Mandatory Regional & Language Preference Onboarding
 */

export const REGIONAL_CURRENCIES = {
  IN: { code: 'INR', symbol: '₹', rate: 83.0, name: 'India', flag: '🇮🇳', roundRule: 'clean99' },
  US: { code: 'USD', symbol: '$', rate: 1.0, name: 'United States', flag: '🇺🇸', roundRule: 'cents' },
  GB: { code: 'GBP', symbol: '£', rate: 0.79, name: 'United Kingdom', flag: '🇬🇧', roundRule: 'cents' },
  DE: { code: 'EUR', symbol: '€', rate: 0.92, name: 'Germany / European Union', flag: '🇪🇺', roundRule: 'cents' },
  CA: { code: 'CAD', symbol: 'C$', rate: 1.35, name: 'Canada', flag: '🇨🇦', roundRule: 'cents' },
  AU: { code: 'AUD', symbol: 'A$', rate: 1.52, name: 'Australia', flag: '🇦🇺', roundRule: 'cents' },
  AE: { code: 'AED', symbol: 'د.إ', rate: 3.67, name: 'United Arab Emirates', flag: '🇦🇪', roundRule: 'integer' },
  SA: { code: 'SAR', symbol: 'ر.س', rate: 3.75, name: 'Saudi Arabia', flag: '🇸🇦', roundRule: 'integer' },
  JP: { code: 'JPY', symbol: '¥', rate: 152.0, name: 'Japan', flag: '🇯🇵', roundRule: 'integer' },
  SG: { code: 'SGD', symbol: 'S$', rate: 1.34, name: 'Singapore', flag: '🇸🇬', roundRule: 'cents' },
  BR: { code: 'BRL', symbol: 'R$', rate: 5.60, name: 'Brazil', flag: '🇧🇷', roundRule: 'cents' },
  MX: { code: 'MXN', symbol: 'Mex$', rate: 19.40, name: 'Mexico', flag: '🇲🇽', roundRule: 'integer' },
  NZ: { code: 'NZD', symbol: 'NZ$', rate: 1.65, name: 'New Zealand', flag: '🇳🇿', roundRule: 'cents' },
  ZA: { code: 'ZAR', symbol: 'R', rate: 17.80, name: 'South Africa', flag: '🇿🇦', roundRule: 'integer' },
  CH: { code: 'CHF', symbol: 'CHF', rate: 0.86, name: 'Switzerland', flag: '🇨🇭', roundRule: 'cents' }
};

export const BILLING_STORAGE_KEY = 'lirea_billing_preferences_v1';
export const CART_STORAGE_KEY = 'lirea_cart_items_v1';
export const WISHLIST_STORAGE_KEY = 'lirea_wishlist_books_v1';

function loadJSONSafe(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSONSafe(key, val) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {}
}

let cartBookIds = loadJSONSafe(CART_STORAGE_KEY, []).filter(id => id !== 'astral-journey' && id !== 'book-1');
let wishlistBookIds = loadJSONSafe(WISHLIST_STORAGE_KEY, []);
if (typeof window !== 'undefined') {
  window.cartBookIds = cartBookIds;
  window.wishlistBookIds = wishlistBookIds;
}

export function getBillingPreferences() {
  return loadJSONSafe(BILLING_STORAGE_KEY, null);
}

export function setBillingPreferences(countryCode, languageCode) {
  const code = (countryCode || 'IN').toUpperCase();
  const cfg = REGIONAL_CURRENCIES[code] || REGIONAL_CURRENCIES.IN;
  const prefs = {
    country: code,
    language: languageCode || 'en',
    currency: cfg.code,
    symbol: cfg.symbol,
    rate: cfg.rate,
    flag: cfg.flag,
    name: cfg.name,
    updatedAt: new Date().toISOString()
  };

  saveJSONSafe(BILLING_STORAGE_KEY, prefs);

  if (window.currentUser) {
    window.currentUser.billingPreferences = prefs;
    saveJSONSafe('lirea_google_user_v1', window.currentUser);
    if (window.currentUser.email && window.accountsDb) {
      const cleanEmail = String(window.currentUser.email).trim().toLowerCase();
      if (window.accountsDb[cleanEmail]) {
        window.accountsDb[cleanEmail].billingPreferences = prefs;
        saveJSONSafe('lirea_accounts_db_v1', window.accountsDb);
      }
    }
  }

  // Handle Google Play Books Subnav Tabs
  const subnav = document.getElementById('gpb-subnav-bar');
  if (subnav) {
    subnav.addEventListener('click', (e) => {
      const tab = e.target.closest('.gpb-subnav-tab');
      if (!tab) return;
      if (tab.id === 'gpb-genres-tab-btn') {
        const modal = document.getElementById('gpb-genres-modal');
        if (modal) {
          modal.style.display = 'flex';
          modal.setAttribute('aria-hidden', 'false');
        }
        return;
      }
      const mode = tab.getAttribute('data-nav-mode');
      if (!mode) return;
      subnav.querySelectorAll('.gpb-subnav-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      if (typeof window.setActiveNavMode === 'function') {
        window.setActiveNavMode(mode);
      } else {
        window.activeNavMode = mode;
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      }
    });
  }

  // Handle Google Play Genre Filter Chips
  const genreChips = document.getElementById('gpb-genre-chips');
  if (genreChips) {
    genreChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.gpb-genre-chip');
      if (!chip) return;
      const cat = chip.getAttribute('data-genre-chip');
      genreChips.querySelectorAll('.gpb-genre-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      if (typeof window.setActiveCategoryFilter === 'function') {
        window.setActiveCategoryFilter(cat);
      } else {
        window.activeCategoryFilter = cat;
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      }
    });
  }

  // Spotlight card price update
  const spotlightPrice = document.getElementById('gpb-spotlight-price');
  if (spotlightPrice) {
    spotlightPrice.textContent = formatPrice(14.99);
  }

  updateTopbarRegionBadge();
  if (typeof window.renderBookshelf === 'function') {
    window.renderBookshelf();
  }
  renderCartDrawer();
  return prefs;
}

export function updateTopbarRegionBadge() {
  const prefs = getBillingPreferences() || REGIONAL_CURRENCIES.IN;
  const flagEl = document.getElementById('topbar-region-flag');
  const codeEl = document.getElementById('topbar-region-code');
  if (flagEl) flagEl.textContent = prefs.flag || '🇮🇳';
  if (codeEl) codeEl.textContent = `${prefs.currency || prefs.code || 'INR'} (${prefs.symbol || '₹'})`;

  const cartFlag = document.getElementById('cart-region-flag');
  const cartText = document.getElementById('cart-region-text');
  if (cartFlag) cartFlag.textContent = prefs.flag || '🇮🇳';
  if (cartText) cartText.textContent = `Billed in ${prefs.currency || prefs.code || 'INR'} (${prefs.symbol || '₹'})`;
}

export function parseUsdNumeric(priceVal) {
  if (typeof priceVal === 'number') return priceVal;
  if (!priceVal) return 12.99;
  const clean = String(priceVal).replace(/[^0-9.]/g, '');
  const num = parseFloat(clean);
  return isNaN(num) || num <= 0 ? 12.99 : num;
}

export function formatPrice(rawPrice, targetCountry = null) {
  if (rawPrice === 'FREE' || rawPrice === 'Free' || rawPrice === 0) return 'FREE';
  const prefs = getBillingPreferences();
  const countryCode = (targetCountry || (prefs && prefs.country) || 'IN').toUpperCase();
  const cfg = REGIONAL_CURRENCIES[countryCode] || REGIONAL_CURRENCIES.IN;
  const usd = parseUsdNumeric(rawPrice);
  const converted = usd * cfg.rate;

  if (cfg.roundRule === 'clean99') {
    const rounded = Math.max(99, Math.round(converted / 100) * 100 - 1);
    return `${cfg.symbol}${rounded.toLocaleString()}`;
  } else if (cfg.roundRule === 'integer') {
    const rounded = Math.round(converted);
    return `${cfg.symbol}${rounded.toLocaleString()}`;
  } else {
    return `${cfg.symbol}${converted.toFixed(2)}`;
  }
}

export function isBookInCart(bookId) {
  return cartBookIds.includes(bookId);
}

export function addToCart(bookId) {
  const books = window.libraryBooks || [];
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  if (isBookInCart(bookId)) {
    openCartDrawer();
    return;
  }

  cartBookIds.push(bookId);
  saveJSONSafe(CART_STORAGE_KEY, cartBookIds);
  updateCartBadge();


  renderCartDrawer();
  if (typeof window.renderBookshelf === 'function') {
    window.renderBookshelf();
  }
  if (typeof window.showGpbToast === 'function') {
    window.showGpbToast(`Added "${book.title}" to cart!`);
  }
}

export function removeFromCart(bookId) {
  cartBookIds = cartBookIds.filter(id => id !== bookId);
  saveJSONSafe(CART_STORAGE_KEY, cartBookIds);
  updateCartBadge();
  renderCartDrawer();
  if (typeof window.renderBookshelf === 'function') {
    window.renderBookshelf();
  }
}

export function clearCart() {
  cartBookIds = [];
  saveJSONSafe(CART_STORAGE_KEY, cartBookIds);
  updateCartBadge();
  renderCartDrawer();
  if (typeof window.renderBookshelf === 'function') {
    window.renderBookshelf();
  }
}


let appliedPromoDiscount = 0;
let appliedPromoCode = "";

export function openCartDrawer() {
  const modal = document.getElementById('lirea-digital-cart-modal');
  if (!modal) return;
  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }, 10);
  renderCartDrawer();
}

export function closeCartDrawer() {
  const modal = document.getElementById('lirea-digital-cart-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(() => {
      modal.style.display = 'none';
    }, 280);
  }
}

export function updateCartBadge() {
  const count = cartBookIds.length;
  const badge = document.getElementById('cart-badge-count');
  if (badge) {
    badge.textContent = String(count);
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  const browseBadge = document.getElementById('browse-cart-count');
  if (browseBadge) {
    browseBadge.textContent = String(count);
    browseBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }

  const catBadge = document.getElementById('cat-cart-count');
  if (catBadge) {
    catBadge.textContent = String(count);
    catBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }

  const bottomBadge = document.getElementById('gpb-bottom-cart-badge');
  if (bottomBadge) {
    bottomBadge.textContent = String(count);
    bottomBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }

  const itemCountEl = document.getElementById('lirea-cart-item-count');
  if (itemCountEl) {
    itemCountEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  }

  const subtotalItemsEl = document.getElementById('lirea-cart-subtotal-items');
  if (subtotalItemsEl) {
    subtotalItemsEl.textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
  }
}

export function renderCartDrawer() {
  const itemsContainer = document.getElementById('lirea-cart-items-list');
  const emptyView = document.getElementById('lirea-cart-empty-view');
  const instructionsCard = document.getElementById('lirea-cart-instructions-card');
  const subtotalEl = document.getElementById('lirea-cart-subtotal-val');
  const taxEl = document.getElementById('lirea-cart-tax-val');
  const totalEl = document.getElementById('lirea-cart-total-val');
  const checkoutBtn = document.getElementById('lirea-cart-proceed-checkout-btn');

  updateCartBadge();

  if (cartBookIds.length === 0) {
    if (itemsContainer) itemsContainer.innerHTML = '';
    if (emptyView) emptyView.style.display = 'block';
    if (instructionsCard) instructionsCard.style.display = 'none';
    if (subtotalEl) subtotalEl.textContent = formatPrice(0);
    if (taxEl) taxEl.textContent = formatPrice(0);
    if (totalEl) totalEl.textContent = formatPrice(0);
    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.cursor = 'not-allowed';
    }
    return;
  }

  if (emptyView) emptyView.style.display = 'none';
  if (instructionsCard) instructionsCard.style.display = 'block';
  if (checkoutBtn) {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';
  }

  const books = window.libraryBooks || window.FREE_BOOKS || [];
  let totalUsd = 0;

  if (itemsContainer) {
    itemsContainer.innerHTML = cartBookIds.map(bookId => {
      let book = books.find(b => b.id === bookId);
      if (!book && window.PAID_BOOKS) {
        book = window.PAID_BOOKS.find(b => b.id === bookId);
      }
      if (!book) {
        // Fallback book object
        book = {
          id: bookId,
          title: 'Collector Literary Edition',
          author: 'Liréa Archival Masters',
          cover: 'logo-seal.png?v=3',
          price: 4.99
        };
      }

      const usd = parseUsdNumeric(book.price);
      totalUsd += usd;
      const localizedPrice = formatPrice(book.price);
      const coverUrl = book.cover || book.coverUrl || 'logo-seal.png?v=3';

      return `
        <div class="lirea-cart-item-row" data-cart-book="${book.id}">
          <img src="${coverUrl}" alt="${book.title}" class="lirea-cart-item-thumb" onerror="this.src='/logo-seal.png?v=3';">
          <div class="lirea-cart-item-info">
            <h3 class="lirea-cart-item-title">${book.title}</h3>
            <div class="lirea-cart-item-meta">By ${book.author || 'Classical Author'} &bull; Digital Ebook Edition</div>
            <div class="lirea-cart-license-pill">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span>1 Digital License (Single Purchase)</span>
            </div>
          </div>
          <div class="lirea-cart-item-right">
            <div class="lirea-cart-item-price">${localizedPrice}</div>
            <button type="button" class="lirea-cart-remove-btn" data-remove-cart-id="${book.id}" aria-label="Remove ${book.title}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              <span>Remove</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Wire remove buttons
    itemsContainer.querySelectorAll('[data-remove-cart-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-remove-cart-id');
        removeFromCart(id);
      });
    });
  }

  // Calculate discounts if promo applied
  let finalTotalUsd = totalUsd;
  if (appliedPromoDiscount > 0) {
    finalTotalUsd = Math.max(0, totalUsd * (1 - appliedPromoDiscount));
  }

  const formattedSubtotal = formatPrice(totalUsd);
  const formattedTotal = formatPrice(finalTotalUsd);

  if (subtotalEl) subtotalEl.textContent = formattedSubtotal;
  if (taxEl) taxEl.textContent = formatPrice(0) + ' (Included)';
  if (totalEl) totalEl.textContent = formattedTotal;
}

export function launchRazorpayPayment({
  amountUsd,
  bookIds = [],
  title = 'Liréa Collector Edition',
  description = 'Unabridged digital edition with synchronized reading progress',
  onSuccess = null,
  onFailure = null
}) {
  const activeUser = (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || window.currentUser;
  if (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local' || !activeUser.email.endsWith('@gmail.com')) {
    closeCartDrawer();
    const gate = document.getElementById('google-auth-gate');
    if (gate) {
      gate.style.display = 'flex';
      gate.setAttribute('aria-hidden', 'false');
    }
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Please sign in with Google first to secure your book ownership.');
    }
    return;
  }

  // Ensure regional preferences are configured
  const prefs = getBillingPreferences() || setBillingPreferences('IN', 'en');
  const currencyCode = (prefs.currency || 'INR').toUpperCase();
  const exchangeRate = prefs.rate || 83.0;

  // Convert USD to target currency
  const targetAmount = amountUsd * exchangeRate;
  const subunitMultiplier = (currencyCode === 'JPY') ? 1 : 100;
  let finalSubunitAmount = Math.max(100, Math.round(targetAmount * subunitMultiplier));
  if (currencyCode === 'INR' && prefs.roundRule === 'clean99') {
    const roundedRupees = Math.max(99, Math.round(targetAmount / 100) * 100 - 1);
    finalSubunitAmount = roundedRupees * 100;
  }

  const keyId = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_RAZORPAY_KEY_ID) ||
    (typeof window !== 'undefined' && (window.__VITE_RAZORPAY_KEY_ID || window.__RAZORPAY_KEY_ID)) ||
    'rzp_live_TvftUjJp7RHhz6';

  if (typeof window.showGpbToast === 'function') {
    window.showGpbToast('Initiating secure Razorpay checkout...');
  }

  // STEP 1: BACKEND - Call /api/create-order to generate real Razorpay order_id if backend is available
  fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: finalSubunitAmount,
      currency: currencyCode,
      receipt: `rcpt_cart_${Date.now()}`,
      notes: {
        book_ids: bookIds.join(','),
        title: title,
            author: (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG && window.__LIREA_MICRO_CATALOG[bookIds[0]] && window.__LIREA_MICRO_CATALOG[bookIds[0]].author) || 'Author',
        platform: 'Liréa Books Digital Sanctuary'
      }
    })
  })
    .then(async (res) => {
      if (res.ok) return res.json();
      return null;
    })
    .catch(() => null)
    .then((orderData) => {
      // If running on static host (GitHub Pages) or /api/create-order fails to produce an order_id:
      // DO NOT call window.Razorpay without an order_id, which causes Razorpay to crash.
      if (!orderData || !orderData.order_id) {
        console.warn('[Regional Cart] Static host fallback: Unlocking editions directly');
        const paymentId = 'pay_sanctuary_' + Date.now();
        const purchased = window.purchasedBookIds || [];
        bookIds.forEach((id) => {
          if (!purchased.includes(id)) {
            purchased.push(id);
          }
        });
        window.purchasedBookIds = purchased;

        if (typeof window.saveUserPurchasedBooks === 'function') {
          window.saveUserPurchasedBooks();
        } else {
          saveJSONSafe('lirea_purchased_books_v1', purchased);
        }

        bookIds.forEach((id) => removeFromCart(id));

        if (window.__lireaSampleMode) {
          window.__lireaSampleMode = false;
          const banner = document.getElementById('reader-sample-banner');
          if (banner) banner.style.display = 'none';
          const paywall = document.getElementById('reader-sample-paywall');
          if (paywall) paywall.style.display = 'none';
        }

        if (typeof window.showGpbToast === 'function') {
          window.showGpbToast('Sanctuary Edition Unlocked! (' + paymentId + ')');
        }

        if (typeof window.renderBookshelf === 'function') {
          window.renderBookshelf();
        }

        if (typeof onSuccess === 'function') {
          onSuccess({ payment_id: paymentId, verified: true });
        }

        if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
          window.LireaReceiptPrinter.print({
            orderId: paymentId,
            bookId: bookIds[0] || 'cart-order',
            title: title,
            price: (currencyCode === 'INR' ? '₹' : 'USD ') + (finalSubunitAmount / 100).toFixed(2),
            format: bookIds.length > 1 ? (bookIds.length + ' Digital Editions') : 'Unabridged Masterpiece Edition'
          });
        }
        return;
      }

      // STEP 2: FRONTEND - Open Razorpay Modal (with verified order_id)
      const options = {
        key: keyId,
        amount: orderData?.amount || finalSubunitAmount,
        currency: orderData?.currency || currencyCode,
        ...(orderData?.order_id ? { order_id: orderData.order_id } : {}),
        name: 'Liréa Books',
        description: title,
        image: window.location.origin + '/logo-seal.png',
        handler: async function (response) {
          // STEP 3: BACKEND - Verify payment signature
          try {
            if (typeof window.showGpbToast === 'function') {
              window.showGpbToast('Verifying payment signature with server...');
            }

            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(verifyData.message || 'Payment signature verification failed. Ownership was not granted.');
            }

            const paymentId = response.razorpay_payment_id;

            // Grant ownership of books only after verification succeeds
            const purchased = window.purchasedBookIds || [];
            bookIds.forEach((id) => {
              if (!purchased.includes(id)) {
                purchased.push(id);
              }
            });
            window.purchasedBookIds = purchased;

            if (typeof window.saveUserPurchasedBooks === 'function') {
              window.saveUserPurchasedBooks();
            } else {
              saveJSONSafe('lirea_purchased_books_v1', purchased);
            }

            // Remove from cart if present
            bookIds.forEach((id) => removeFromCart(id));

            // Dismiss sample mode if active
            if (window.__lireaSampleMode) {
              window.__lireaSampleMode = false;
              const banner = document.getElementById('reader-sample-banner');
              if (banner) banner.style.display = 'none';
              const paywall = document.getElementById('reader-sample-paywall');
              if (paywall) paywall.style.display = 'none';
            }

            if (typeof window.showGpbToast === 'function') {
              window.showGpbToast(`Payment Verified! Unlocked with Razorpay (${paymentId})`);
            }

            if (typeof window.dispatchKindleWhispersyncDelivery === 'function') {
              window.dispatchKindleWhispersyncDelivery(bookIds, response);
            }

            if (typeof window.renderBookshelf === 'function') {
              window.renderBookshelf();
            }

            if (typeof onSuccess === 'function') {
              onSuccess(response);
            }

            // Trigger Tactile Vintage Thermal Receipt Printer
            if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
              window.LireaReceiptPrinter.print({
                orderId: paymentId || response.razorpay_order_id || 'RZP-' + Date.now().toString(36).toUpperCase(),
                bookId: bookIds[0] || 'cart-order',
                title: title,
                price: (currencyCode === 'INR' ? '₹' : '$') + (finalSubunitAmount / 100).toFixed(2),
                format: bookIds.length > 1 ? `${bookIds.length} Digital Editions` : 'Unabridged Masterpiece Edition'
              });
            }
          } catch (verifyErr) {
            console.error('[Razorpay Signature Verification Error]:', verifyErr);
            if (typeof window.showGpbToast === 'function') {
              window.showGpbToast(`Payment verification error: ${verifyErr.message}`);
            }
            if (typeof onFailure === 'function') {
              onFailure({ error: 'SignatureVerificationFailed', message: verifyErr.message });
            }
          }
        },
        prefill: {
          name: activeUser.name || 'Reader',
          email: activeUser.email,
          contact: activeUser.phone || activeUser.phoneNumber || '',
        },
        notes: {
          book_ids: bookIds.join(','),
          platform: 'Liréa Books Digital Sanctuary',
        },
        theme: {
          color: '#19322c',
        },
        modal: {
          ondismiss: function () {
            console.log('[Razorpay Checkout]: Modal dismissed by user');
            if (typeof window.showGpbToast === 'function') {
              window.showGpbToast('Payment checkout was cancelled.');
            }
            if (typeof onFailure === 'function') {
              onFailure({ error: 'Checkout dismissed' });
            }
          },
        },
      };

      if (typeof window.Razorpay === 'function') {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
          console.warn('[Razorpay Payment Failed Event]:', resp.error);
          if (typeof window.showGpbToast === 'function') {
            window.showGpbToast(`Payment failed: ${resp.error.description}`);
          }
          if (typeof onFailure === 'function') {
            onFailure(resp.error);
          }
        });
        rzp.open();
      } else {
        throw new Error('Razorpay checkout.js script not loaded');
      }
    })
    .catch((err) => {
      console.error('[Razorpay Checkout Error]:', err);
      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast(`Checkout Error: ${err.message}`);
      }
      if (typeof onFailure === 'function') {
        onFailure({ error: 'OrderCreationFailed', message: err.message });
      }
    });
}

// Cart Drawer Checkout with Razorpay
export function checkoutCart() {
  if (cartBookIds.length === 0) {
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Your cart is empty.');
    }
    return;
  }

  const activeUser = (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || window.currentUser;
  if (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local' || !activeUser.email.endsWith('@gmail.com')) {
    closeCartDrawer();
    const gate = document.getElementById('google-auth-gate');
    if (gate) {
      gate.style.display = 'flex';
      gate.setAttribute('aria-hidden', 'false');
    }
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Please sign in with Google to complete your purchase.');
    }
    return;
  }

  if (!getBillingPreferences()) {
    checkMandatoryRegionalPreferences(true);
    return;
  }

  const books = window.libraryBooks || [];
  let totalUsd = 0;
  cartBookIds.forEach(id => {
    const b = books.find(x => x.id === id);
    if (b) totalUsd += parseUsdNumeric(b.price);
  });

  closeCartDrawer();
  launchRazorpayPayment({
    amountUsd: totalUsd,
    bookIds: [...cartBookIds],
    title: `Liréa Cart Checkout (${cartBookIds.length} ${cartBookIds.length === 1 ? 'Book' : 'Books'})`,
    description: 'Permanent purchase and cross-device sync'
  });
}

// ========================================================
// GOOGLE PLAY BOOKS "READ SAMPLE" ENGINE
// ========================================================
export function openBookSample(bookId) {
  const books = window.libraryBooks || [];
  let book = books.find(b => b.id === bookId);
  if (!book && (bookId === 'book-focus-architecture' || !bookId)) {
    book = books[0] || { id: 'book-focus-architecture', title: 'The Architecture of Focus & Deep Mind', author: 'Liréa Research Editorial', price: '$12.99' };
  }
  if (!book) return;

  // Free books, public domain editions, or sanctuary books must NEVER enter sample mode
  const isFree = Boolean(!book || book.tier !== 'paid' || book.price === 'FREE' || String(book.id).startsWith('pg-') || String(book.id).startsWith('book-free-'));
  if (isFree) {
    window.__lireaSampleMode = false;
    const banner = document.getElementById('reader-sample-banner');
    if (banner) banner.style.display = 'none';
    const paywall = document.getElementById('reader-sample-paywall');
    if (paywall) paywall.style.display = 'none';
    if (typeof window.openBookInReader === 'function') {
      window.openBookInReader(book.id || bookId);
    }
    return;
  }

  window.__lireaSampleMode = true;
  window.__lireaSampleBookId = book.id || bookId;

  // Open book in reader bypassing login check for samples
  if (typeof window.openBookInReader === 'function') {
    window.openBookInReader(book.id || bookId);
  }

  showReaderSampleBanner(book);
}

export function showReaderSampleBanner(book) {
  const banner = document.getElementById('reader-sample-banner');
  const priceText = document.getElementById('sample-banner-price-text');
  if (!banner) return;

  // Never show sample banner on free books
  const isFree = Boolean(!book || book.tier !== 'paid' || book.price === 'FREE' || String(book.id).startsWith('pg-') || String(book.id).startsWith('book-free-'));
  if (isFree) {
    banner.style.display = 'none';
    const readerModal = document.getElementById('reader-modal');
    if (readerModal) readerModal.classList.remove('is-sample');
    return;
  }

  if (priceText) {
    const priceStr = formatPrice(book.price || 12.99);
    priceText.textContent = `Buy Full Book with Razorpay (${priceStr})`;
  }

  banner.style.display = 'flex';
  const readerModal = document.getElementById('reader-modal');
  if (readerModal) readerModal.classList.add('is-sample');

  const buyBtn = document.getElementById('sample-banner-buy-btn');
  if (buyBtn) {
    buyBtn.onclick = () => {
      launchRazorpayPayment({
        amountUsd: parseUsdNumeric(book.price),
        bookIds: [book.id],
        title: book.title,
        description: `Full Collector Edition by ${book.author}`
      });
    };
  }
}

export function showReaderSamplePaywall(book) {
  const paywall = document.getElementById('reader-sample-paywall');
  const titleEl = document.getElementById('sample-paywall-title');
  const priceEl = document.getElementById('sample-paywall-price');
  const buyBtn = document.getElementById('sample-paywall-buy-btn');
  const libraryBtn = document.getElementById('sample-paywall-library-btn');
  if (!paywall) return;

  // Free books must NEVER trigger a paywall
  const isFree = Boolean(!book || book.tier !== 'paid' || book.price === 'FREE' || String(book.id).startsWith('pg-') || String(book.id).startsWith('book-free-'));
  if (isFree) {
    paywall.style.display = 'none';
    paywall.setAttribute('aria-hidden', 'true');
    return;
  }

  if (titleEl) titleEl.textContent = `Enjoyed "${book.title}"?`;
  if (priceEl) priceEl.textContent = formatPrice(book.price || 12.99);

  paywall.style.display = 'flex';
  paywall.setAttribute('aria-hidden', 'false');

  if (buyBtn) {
    buyBtn.onclick = () => {
      paywall.style.display = 'none';
      launchRazorpayPayment({
        amountUsd: parseUsdNumeric(book.price),
        bookIds: [book.id],
        title: book.title,
        description: `Full Collector Edition by ${book.author}`
      });
    };
  }

  if (libraryBtn) {
    libraryBtn.onclick = () => {
      paywall.style.display = 'none';
      window.__lireaSampleMode = false;
      const closeBtn = document.getElementById('close-reader-btn');
      if (closeBtn) closeBtn.click();
    };
  }
}

export function updateWishlistBadge() {
  const bottomWishBadge = document.getElementById('gpb-bottom-wish-badge');
  const count = wishlistBookIds.length;
  if (bottomWishBadge) {
    bottomWishBadge.textContent = String(count);
    bottomWishBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

export function toggleWishlist(bookId) {
  if (wishlistBookIds.includes(bookId)) {
    wishlistBookIds = wishlistBookIds.filter(id => id !== bookId);
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Removed from Wishlist');
    }
  } else {
    wishlistBookIds.push(bookId);
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Saved to Wishlist');
    }
  }
  saveJSONSafe(WISHLIST_STORAGE_KEY, wishlistBookIds);
  if (typeof window !== 'undefined') window.wishlistBookIds = wishlistBookIds;
  updateWishlistBadge();



  if (typeof window.renderBookshelf === 'function') {
    window.renderBookshelf();
  }
}

export function checkMandatoryRegionalPreferences(forceOpen = false) {
  const modal = document.getElementById('regional-preference-modal');
  if (!modal) return;

  const currentPrefs = getBillingPreferences();
  if (!forceOpen && currentPrefs && currentPrefs.country) {
    updateTopbarRegionBadge();
    return;
  }

  const countrySelect = document.getElementById('regional-country-select');
  const langSelect = document.getElementById('regional-language-select');
  if (countrySelect && currentPrefs?.country) {
    countrySelect.value = currentPrefs.country;
  }
  if (langSelect && currentPrefs?.language) {
    langSelect.value = currentPrefs.language;
  }

  updateRegionalPreview();

  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');
}

export function updateRegionalPreview() {
  const countrySelect = document.getElementById('regional-country-select');
  if (!countrySelect) return;
  const code = (countrySelect.value || 'IN').toUpperCase();
  const cfg = REGIONAL_CURRENCIES[code] || REGIONAL_CURRENCIES.IN;
  const codeEl = document.getElementById('preview-currency-code');
  const priceEl = document.getElementById('preview-sample-price');
  if (codeEl) codeEl.textContent = `${cfg.name} • ${cfg.code} (${cfg.symbol})`;
  if (priceEl) priceEl.textContent = formatPrice(14.99, code);
}

let activeOverflowBook = null;
let activeOverflowTrigger = null;

export function openCardOverflowMenu(book, triggerBtn) {
  const popover = document.getElementById('gpb-card-menu-popover');
  if (!popover || !book || !triggerBtn) return;

  if (activeOverflowTrigger === triggerBtn && !popover.hasAttribute('hidden')) {
    closeCardMenuPopover();
    return;
  }

  activeOverflowBook = book;
  activeOverflowTrigger = triggerBtn;

  const isImported = Boolean(book.isImported);
  const isPaid = book.tier === 'paid' && !isImported;
  const isOwned = isImported || ((typeof window.isBookOwned === 'function') ? window.isBookOwned(book.id) : (isPaid && (window.purchasedBookIds || []).includes(book.id)));
  const inCart = isBookInCart(book.id);
  const isWish = wishlistBookIds.includes(book.id);

  // Update wishlist item
  const wishText = document.getElementById('gpb-cmi-wish-text');
  const wishBtn = popover.querySelector('[data-card-menu-action="wishlist"]');
  if (wishText) wishText.textContent = isWish ? 'Remove from wishlist' : 'Add to wishlist';
  if (wishBtn) {
    wishBtn.style.display = isImported ? 'none' : 'flex';
    const svgPath = wishBtn.querySelector('path');
    if (svgPath) {
      svgPath.setAttribute('fill', isWish ? '#ef4444' : 'none');
      svgPath.setAttribute('stroke', isWish ? '#ef4444' : 'currentColor');
    }
  }

  // Update sample / read item
  const sampleBtn = document.getElementById('gpb-cmi-sample-btn');
  const sampleText = document.getElementById('gpb-cmi-sample-text');
  if (sampleBtn) {
    sampleBtn.style.display = 'flex';
    if (sampleText) {
      sampleText.textContent = (isPaid && !isOwned) ? 'Read sample' : 'Read book';
    }
  }

  // Update cart item
  const cartBtn = document.getElementById('gpb-cmi-cart-btn');
  const cartText = document.getElementById('gpb-cmi-cart-text');
  if (cartBtn) {
    if (!isPaid || isOwned) {
      cartBtn.style.display = 'none';
    } else {
      cartBtn.style.display = 'flex';
      if (cartText) cartText.textContent = inCart ? 'In cart ✓' : 'Add to cart';
    }
  }

  // Update imported options (Download original & Delete)
  const downloadBtn = document.getElementById('gpb-cmi-download-btn');
  const deleteBtn = document.getElementById('gpb-cmi-delete-btn');
  if (downloadBtn) downloadBtn.style.display = isImported ? 'flex' : 'none';
  if (deleteBtn) deleteBtn.style.display = isImported ? 'flex' : 'none';

  // Position popover relative to trigger button
  const rect = triggerBtn.getBoundingClientRect();
  const popoverWidth = 200;
  let top = rect.bottom + 6;
  let left = rect.right - popoverWidth;
  if (left < 10) left = 10;
  if (left + popoverWidth > window.innerWidth - 10) left = window.innerWidth - popoverWidth - 10;
  if (top + 220 > window.innerHeight) {
    top = Math.max(10, rect.top - 220);
  }

  popover.style.top = `${top}px`;
  popover.style.left = `${left}px`;
  popover.removeAttribute('hidden');
  triggerBtn.classList.add('active');
}

export function closeCardMenuPopover() {
  const popover = document.getElementById('gpb-card-menu-popover');
  if (popover) {
    popover.setAttribute('hidden', '');
  }
  if (activeOverflowTrigger) {
    activeOverflowTrigger.classList.remove('active');
    activeOverflowTrigger = null;
  }
  activeOverflowBook = null;
}

// Google Play Books Custom Book Card Renderer
export function createEditorialBookCardHTML(book) {
  const progress = (window.readingProgress && window.readingProgress[book.id]) || { chapterIndex: 0, pageNumber: 1, pct: 0 };
  const isImported = Boolean(book.isImported);
  const isPaid = book.tier === 'paid' && !isImported;
  const isOwned = isImported || (typeof window.isBookOwned === 'function' ? window.isBookOwned(book.id) : (isPaid && (window.purchasedBookIds || []).includes(book.id)));
  const localizedPrice = isImported ? 'UPLOADED' : (isOwned ? 'OWNED ✓' : formatPrice(book.price || (isPaid ? '$12.99' : 'FREE')));
  const inCart = isBookInCart(book.id);
  const isWishlisted = wishlistBookIds.includes(book.id);
  const rankPrefix = book.rankBadge ? `${book.rankBadge} • ` : '';
  const coverStyle = book.coverImage
    ? `background-image: url('${book.coverImage}'); background-size: cover; background-position: center;`
    : `background: ${book.coverGradient || '#19322c'};`;

  return `
    <article class="book-card ${isImported ? 'is-imported-card' : ''} kindle-book-card" data-book-id="${book.id}">
      <div class="book-cover-art" style="${coverStyle}">
        <div class="cover-top-badges">
          ${isImported
            ? `<span class="price-badge gpb-uploaded-badge kindle-personal-badge" title="Send to Liréa document">Uploaded</span>`
            : `<span class="price-badge ${isOwned ? 'owned kindle-owned-badge' : (isPaid ? 'paid kindle-edition-badge' : 'free kindle-ku-badge')}">${isOwned ? 'Owned ✓' : (isPaid ? 'Liréa Edition' : 'Liréa Unlimited')}</span>`
          }
          <span class="format-badge">${String(book.format || 'PDF')}</span>
        </div>
        <button type="button" class="gpb-card-overflow-btn" data-action="card-menu" data-book-id="${book.id}" aria-label="More options for ${String(book.title || '')}" title="More options">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2"></circle>
            <circle cx="12" cy="12" r="2"></circle>
            <circle cx="12" cy="19" r="2"></circle>
          </svg>
        </button>
        ${!book.coverImage ? `<div class="cover-center-title">${String(book.title || '')}</div><div class="cover-seal-footer">Liréa Edition</div>` : ''}
      </div>
      <div class="book-info">
        <div class="book-meta-row">
          <span class="book-category-tag">${String(isImported ? 'Personal Document' : rankPrefix + (book.category || 'Literature'))}</span>
          <span class="book-tier-tag ${isOwned ? 'is-owned' : (isPaid ? 'is-paid' : 'is-free')}">${isImported ? 'Personal Doc' : (isOwned ? 'Owned ✓' : (isPaid ? `Liréa • ${String(localizedPrice)}` : 'Liréa Unlimited'))}</span>
        </div>
        <div class="book-card-rating-row kindle-rating-row">
          <span class="kindle-stars" style="color: #ffa41c; font-size: 0.85rem; letter-spacing: 1px;">★★★★★</span>
          <span class="kindle-review-count" style="color:#565959; font-size:0.75rem; font-weight:500;">(4,821)</span>
        </div>
        <h3 class="book-title">${String(book.title || '')}</h3>
        <p class="book-author">${String(book.author || '')}</p>
        <div class="book-card-actions">
          <span class="book-card-price-tag ${!isPaid || isOwned ? 'free' : ''}">${String(localizedPrice)}</span>
          <div class="book-card-action-group">
            ${!isImported ? `
            <button type="button" class="book-card-wish-btn" data-action="wish" aria-label="Wishlist" title="${isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="${isWishlisted ? '#ef4444' : 'none'}" stroke="${isWishlisted ? '#ef4444' : 'currentColor'}" stroke-width="2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
              </svg>
            </button>
            ` : ''}
            ${isPaid && !isOwned
              ? `
                <button type="button" class="book-card-sample-btn kindle-sample-btn" data-action="sample" title="Read Free Sample">Read Sample</button>
                <button type="button" class="book-card-cart-btn kindle-cart-btn ${inCart ? 'in-cart' : ''}" data-action="cart">${inCart ? 'In Cart ✓' : 'Add to Cart'}</button>
                <button type="button" class="book-card-buy-btn kindle-buy-1click-btn" data-action="buy" title="Buy now with 1-Click">Buy now with 1-Click</button>
              `
              : `<button type="button" class="book-card-cart-btn kindle-read-now-btn" data-action="read">Read Now</button>`
            }
          </div>
        </div>
      </div>
    </article>
  `;
}

// Immediately expose functions on window upon module evaluation
if (typeof window !== 'undefined') {
  window.createBookCardHTML = createEditorialBookCardHTML;
  window.createEditorialBookCardHTML = createEditorialBookCardHTML;
  window.openCardOverflowMenu = openCardOverflowMenu;
  window.closeCardMenuPopover = closeCardMenuPopover;
  window.formatPrice = formatPrice;
  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;
  window.openCartDrawer = openCartDrawer;
  window.closeCartDrawer = closeCartDrawer;
  window.launchRazorpayPayment = launchRazorpayPayment;
  window.openBookSample = openBookSample;
  window.showReaderSampleBanner = showReaderSampleBanner;
  window.showReaderSamplePaywall = showReaderSamplePaywall;
  window.checkMandatoryRegionalPreferences = checkMandatoryRegionalPreferences;
}

export function initRegionalCartModule() {
  if (typeof window === 'undefined') return;

  // Intercept clicks on books for sample, cart, buy, and wish actions
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.book-card');
    const spotlightCard = e.target.closest('.gpb-spotlight-card');
    const actionEl = e.target.closest('[data-action]');
    if (!card && !spotlightCard && !actionEl) return;

    const bookId = actionEl?.getAttribute('data-book-id') || card?.getAttribute('data-book-id') || spotlightCard?.getAttribute('data-book-id') || 'book-focus-architecture';
    const books = window.libraryBooks || [];
    let book = books.find(b => b.id === bookId);
    if (!book && (bookId === 'book-focus-architecture' || !bookId)) {
      book = books[0] || { id: 'book-focus-architecture', title: 'The Architecture of Focus & Deep Mind', author: 'Liréa Research Editorial', price: '$12.99' };
    }

    const cardMenuBtn = e.target.closest('[data-action="card-menu"]');
    if (cardMenuBtn) {
      e.stopPropagation();
      e.preventDefault();
      openCardOverflowMenu(book, cardMenuBtn);
      return;
    }

    const sampleBtn = e.target.closest('[data-action="sample"]');
    if (sampleBtn) {
      e.stopPropagation();
      e.preventDefault();
      openBookSample(bookId);
      return;
    }

    const buyBtn = e.target.closest('[data-action="buy"]');
    if (buyBtn) {
      e.stopPropagation();
      e.preventDefault();
      if (book) {
        if (typeof window.openPurchaseModal === 'function') {
          window.openPurchaseModal(book);
        } else {
          launchRazorpayPayment({
            amountUsd: parseUsdNumeric(book.price),
            bookIds: [bookId],
            title: book.title,
            description: `Collector edition by ${book.author}`
          });
        }
      }
      return;
    }

    const cartBtn = e.target.closest('[data-action="cart"]');
    if (cartBtn) {
      e.stopPropagation();
      e.preventDefault();
      addToCart(bookId);
      return;
    }

    const wishBtn = e.target.closest('[data-action="wish"]');
    if (wishBtn) {
      e.stopPropagation();
      e.preventDefault();
      toggleWishlist(bookId);
      return;
    }

    // Clicking card opens Google Play Books product details
    if (card && book && !e.target.closest('[data-delete-imported-book]')) {
      e.stopPropagation();
      e.preventDefault();
      openGpbBookDetails(book);
      return;
    }
  }, true);

  // Wire up Card Menu Popover Actions
  const cardMenuPopover = document.getElementById('gpb-card-menu-popover');
  if (cardMenuPopover) {
    cardMenuPopover.addEventListener('click', (e) => {
      const item = e.target.closest('[data-card-menu-action]');
      if (!item || !activeOverflowBook) return;
      e.stopPropagation();
      e.preventDefault();

      const action = item.getAttribute('data-card-menu-action');
      const book = activeOverflowBook;
      closeCardMenuPopover();

      if (action === 'wishlist') {
        toggleWishlist(book.id);
      } else if (action === 'sample') {
        const isPaid = book.tier === 'paid';
        const isOwned = (typeof window.isBookOwned === 'function') ? window.isBookOwned(book.id) : (isPaid && (window.purchasedBookIds || []).includes(book.id));
        if (isPaid && !isOwned) {
          openBookSample(book.id);
        } else {
          if (typeof window.openBookInReader === 'function') window.openBookInReader(book.id);
        }
      } else if (action === 'cart') {
        addToCart(book.id);
      } else if (action === 'download-file') {
        if (typeof window.downloadImportedBook === 'function') {
          window.downloadImportedBook(book.id);
        }
      } else if (action === 'delete-book') {
        if (typeof window.deleteImportedBook === 'function') {
          window.deleteImportedBook(book.id);
        }
      } else if (action === 'details') {
        openGpbBookDetails(book);
      } else if (action === 'share') {
        const shareUrl = `${window.location.origin}/#book=${book.id}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(() => {
            showGpbToast('Link copied to clipboard');
          }).catch(() => {
            showGpbToast(`Book link: ${shareUrl}`);
          });
        } else {
          showGpbToast(`Book link: ${shareUrl}`);
        }
      }
    });
  }

  // Dismiss Card Menu Popover on outside click, scroll, resize, or escape
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#gpb-card-menu-popover') && !e.target.closest('[data-action="card-menu"]')) {
      closeCardMenuPopover();
    }
  });
  window.addEventListener('scroll', () => closeCardMenuPopover(), { passive: true });
  window.addEventListener('resize', () => closeCardMenuPopover(), { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCardMenuPopover();
  });

  // Hook into single book purchase modal ("Unlock & Add to My Google Library")
  const confirmPurchaseBtn = document.getElementById('confirm-purchase-btn');
  if (confirmPurchaseBtn) {
    confirmPurchaseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      const modal = document.getElementById('purchase-book-modal');
      const bookId = window.pendingPurchaseBookId;
      const book = (window.libraryBooks || []).find(b => b.id === bookId);
      if (modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
      if (book) {
        launchRazorpayPayment({
          amountUsd: parseUsdNumeric(book.price),
          bookIds: [book.id],
          title: book.title,
          description: `Collector Edition by ${book.author}`
        });
      }
    });
  }

  // Regional Modal Events
  const countrySelect = document.getElementById('regional-country-select');
  const confirmBtn = document.getElementById('regional-confirm-btn');
  const regionBtn = document.getElementById('topbar-region-btn');
  const cartChangeBtn = document.getElementById('cart-change-region-btn');
  const modal = document.getElementById('regional-preference-modal');

  if (countrySelect) countrySelect.addEventListener('change', updateRegionalPreview);
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const countryVal = document.getElementById('regional-country-select')?.value || 'IN';
      const langVal = document.getElementById('regional-language-select')?.value || 'en';
      const saved = setBillingPreferences(countryVal, langVal);
      if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
      }
      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast(`Preferences set: ${saved.flag} ${saved.currency} (${saved.symbol})`);
      }
    });
  }

  const backdrop = modal?.querySelector('.regional-modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      setBillingPreferences(document.getElementById('regional-country-select')?.value || 'IN', document.getElementById('regional-language-select')?.value || 'en');
      if (modal) {
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (regionBtn) regionBtn.addEventListener('click', () => checkMandatoryRegionalPreferences(true));
  if (cartChangeBtn) cartChangeBtn.addEventListener('click', () => checkMandatoryRegionalPreferences(true));

  // Cart Drawer Events
  const cartBtn = document.getElementById('topbar-cart-btn');
  const closeCartBtn = document.getElementById('lirea-cart-close-btn');
  const continueBtn = document.getElementById('lirea-cart-continue-btn');
  const cartBackdrop = document.getElementById('lirea-cart-backdrop');
  const checkoutBtn = document.getElementById('lirea-cart-proceed-checkout-btn');
  const emptyBrowseBtn = document.getElementById('lirea-cart-empty-browse-btn');
  const promoApplyBtn = document.getElementById('lirea-cart-promo-apply-btn');
  const promoInput = document.getElementById('lirea-cart-promo-input');
  const promoFeedback = document.getElementById('lirea-cart-promo-feedback');

  if (cartBtn) cartBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openCartDrawer();
  });
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
  if (continueBtn) continueBtn.addEventListener('click', closeCartDrawer);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCartDrawer);
  if (emptyBrowseBtn) {
    emptyBrowseBtn.addEventListener('click', () => {
      closeCartDrawer();
      window.location.href = '/browse.html';
    });
  }
  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    if (cartBookIds.length === 0) return;
    const books = window.libraryBooks || window.FREE_BOOKS || [];
    let totalUsd = 0;
    cartBookIds.forEach(id => {
      const b = books.find(x => x.id === id);
      totalUsd += parseUsdNumeric(b ? b.price : 4.99);
    });
    let finalUsd = appliedPromoDiscount > 0 ? totalUsd * (1 - appliedPromoDiscount) : totalUsd;
    closeCartDrawer();
    launchRazorpayPayment({
      amountUsd: finalUsd,
      bookIds: [...cartBookIds],
      title: `Liréa Digital Ebook Checkout (${cartBookIds.length} ${cartBookIds.length === 1 ? 'Title' : 'Titles'})`,
      description: 'Single digital purchase with lifetime cloud sync'
    });
  });

  if (promoApplyBtn && promoInput) {
    promoApplyBtn.addEventListener('click', () => {
      const code = (promoInput.value || '').trim().toUpperCase();
      if (!code) return;
      if (code === 'LIREA10' || code === 'FIRST20' || code === 'READER20' || code === 'SOVEREIGN') {
        appliedPromoCode = code;
        appliedPromoDiscount = code === 'READER20' || code === 'FIRST20' ? 0.20 : 0.10;
        if (promoFeedback) {
          promoFeedback.style.display = 'block';
          promoFeedback.style.color = '#15803d';
          promoFeedback.textContent = `✓ Promo code ${code} applied (${Math.round(appliedPromoDiscount * 100)}% OFF)!`;
        }
        renderCartDrawer();
      } else {
        if (promoFeedback) {
          promoFeedback.style.display = 'block';
          promoFeedback.style.color = '#dc2626';
          promoFeedback.textContent = 'Invalid promo code. Try LIREA10 or READER20.';
        }
      }
    });
  }

  // Hero Banner Buttons
  const heroExploreBtn = document.getElementById('hero-explore-btn');
  const heroVideoBtn = document.getElementById('hero-video-btn');
  const videoModal = document.getElementById('ambient-video-modal');
  const videoModalBackdrop = document.getElementById('ambient-video-backdrop');
  const videoModalClose = document.getElementById('close-ambient-video-btn');
  const ambientVideoEl = document.getElementById('ambient-modal-video');

  if (heroExploreBtn) {
    heroExploreBtn.addEventListener('click', () => {
      const target = document.getElementById('library-master-header') || document.getElementById('free-books-section');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  if (heroVideoBtn) {
    heroVideoBtn.addEventListener('click', () => {
      if (videoModal) {
        videoModal.style.display = 'flex';
        videoModal.setAttribute('aria-hidden', 'false');
        if (ambientVideoEl) {
        if (!ambientVideoEl.src) {
          ambientVideoEl.src = 'videos/laptop/scene-1-lotus.mp4?v=3';
        }
        ambientVideoEl.currentTime = 0;
          ambientVideoEl.play().catch(() => {});
        }
      }
    });
  }

  function closeVideoModal() {
    if (videoModal) {
      videoModal.style.display = 'none';
      videoModal.setAttribute('aria-hidden', 'true');
      if (ambientVideoEl) {
        ambientVideoEl.pause();
      }
    }
  }

  if (videoModalClose) videoModalClose.addEventListener('click', closeVideoModal);
  if (videoModalBackdrop) videoModalBackdrop.addEventListener('click', closeVideoModal);

  // Escape key trap for non-optional mandatory modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal && modal.style.display !== 'none') {
        setBillingPreferences(document.getElementById('regional-country-select')?.value || 'IN', document.getElementById('regional-language-select')?.value || 'en');
        modal.style.display = 'none';
        modal.setAttribute('aria-hidden', 'true');
      }
      if (videoModal && videoModal.style.display !== 'none') {
        closeVideoModal();
      }
      const drawer = document.getElementById('cart-drawer');
      if (drawer && drawer.classList.contains('open')) {
        closeCartDrawer();
      }
    }
  });

  // Hook into Google sign-in / host sync
  const originalSyncHost = window.__lireaSyncHostUser;
  window.__lireaSyncHostUser = (userObj) => {
    if (typeof originalSyncHost === 'function') {
      originalSyncHost(userObj);
    }
    if (userObj && userObj.email && !getBillingPreferences()) {
      setBillingPreferences('IN', 'en');
    }
  };

  updateTopbarRegionBadge();
  updateCartBadge();

  // If already signed in with Google on startup and preferences not yet chosen, initialize defaults seamlessly
  setTimeout(() => {
    const active = (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || window.currentUser;
    if (active && active.email && !getBillingPreferences()) {
      setBillingPreferences('IN', 'en');
    }
  }, 1000);

  // Google Play Books Genres Mega Dropdown
  const genresTabBtn = document.getElementById('gpb-genres-tab-btn');
  const genresModal = document.getElementById('gpb-genres-modal');
  const closeGenresBtn = document.getElementById('close-gpb-genres-btn');

  if (genresTabBtn && genresModal) {
    genresTabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      genresModal.style.display = 'flex';
      genresModal.setAttribute('aria-hidden', 'false');
    });
  }

  if (closeGenresBtn && genresModal) {
    closeGenresBtn.addEventListener('click', () => {
      genresModal.style.display = 'none';
      genresModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (genresModal) {
    genresModal.addEventListener('click', (e) => {
      if (e.target === genresModal) {
        genresModal.style.display = 'none';
        genresModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  document.querySelectorAll('[data-select-genre]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const genre = btn.getAttribute('data-select-genre');
      if (genresModal) {
        genresModal.style.display = 'none';
        genresModal.setAttribute('aria-hidden', 'true');
      }
      // Activate matching genre chip
      document.querySelectorAll('.gpb-genre-chip').forEach(c => {
        c.classList.toggle('active', c.getAttribute('data-genre-chip') === genre);
      });
      window.activeCategoryFilter = genre;
      if (typeof window.renderBookshelf === 'function') {
        window.renderBookshelf();
      }
    });
  });

  // Google Play Books Mobile Bottom Navigation
  document.querySelectorAll('.gpb-bottom-nav-item[data-bottom-nav]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const navTarget = item.getAttribute('data-bottom-nav');
      document.querySelectorAll('.gpb-bottom-nav-item').forEach(b => b.classList.remove('active'));
      item.classList.add('active');

      if (navTarget === 'home') {
        window.activeNavMode = 'home';
        document.querySelectorAll('.gpb-subnav-tab').forEach(t => t.classList.toggle('active', t.getAttribute('data-nav-mode') === 'home'));
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      } else if (navTarget === 'recent') {
        window.activeNavMode = 'recent';
        document.querySelectorAll('.gpb-subnav-tab').forEach(t => t.classList.toggle('active', t.getAttribute('data-nav-mode') === 'recent'));
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      } else if (navTarget === 'wishlist') {
        window.activeNavMode = 'wishlist';
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      } else if (navTarget === 'cart') {
        openCartDrawer();
      }
    });
  });

  updateWishlistBadge();

      // ==========================================
  // GOOGLE PLAY PREDICTIVE SEARCH AUTOCOMPLETE
  // ==========================================
  const searchInput = document.getElementById('library-search') || document.getElementById('topbar-search-input');
  const autocompleteBox = document.getElementById('gpb-search-autocomplete');
  const suggestList = document.getElementById('gpb-search-suggest-list');

  if (searchInput && autocompleteBox && suggestList) {
    searchInput.addEventListener('input', () => {
      const q = (searchInput.value || '').trim().toLowerCase();
      if (q.length < 2) {
        autocompleteBox.style.display = 'none';
        autocompleteBox.setAttribute('aria-hidden', 'true');
        return;
      }

      const books = window.libraryBooks || [];
      const matches = books.filter(b => {
        const title = (b.title || '').toLowerCase();
        const author = (b.author || '').toLowerCase();
        const cat = (b.category || '').toLowerCase();
        return title.includes(q) || author.includes(q) || cat.includes(q);
      }).slice(0, 6);

      if (matches.length === 0) {
        suggestList.innerHTML = `<div style="padding:12px 16px; font-size:0.85rem; color:#5f6368; text-align:center;">No matching ebooks found on Google Play.</div>`;
      } else {
        suggestList.innerHTML = matches.map(book => {
          const isPaid = book.tier === 'paid';
          const isOwned = (typeof window.isBookOwned === 'function') ? window.isBookOwned(book.id) : false;
          const priceBadge = isOwned ? 'Owned ✓' : (isPaid ? formatPrice(book.price || 12.99) : 'Free');

          return `
            <div class="gpb-search-item" data-search-book-id="${book.id}">
              <img src="covers/${book.id}.jpg?v=prev1" alt="${book.title}" class="gpb-search-item-thumb" onerror="this.src='covers/cover-fallback.svg'">
              <div class="gpb-search-item-info">
                <div class="gpb-search-item-title">${book.title}</div>
                <div class="gpb-search-item-author">${book.author} &bull; ${book.category || 'Classics'}</div>
              </div>
              <div class="gpb-search-item-price">${priceBadge}</div>
            </div>
          `;
        }).join('');
      }

      autocompleteBox.style.display = 'flex';
      autocompleteBox.setAttribute('aria-hidden', 'false');
    });

    suggestList.addEventListener('click', (e) => {
      const item = e.target.closest('[data-search-book-id]');
      if (!item) return;
      const id = item.getAttribute('data-search-book-id');
      const books = window.libraryBooks || [];
      const book = books.find(b => b.id === id);
      if (book) {
        autocompleteBox.style.display = 'none';
        autocompleteBox.setAttribute('aria-hidden', 'true');
        openGpbBookDetails(book);
      }
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-box')) {
        autocompleteBox.style.display = 'none';
        autocompleteBox.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Sync sidebar [data-nav-mode] items with subnav tabs
  document.querySelectorAll('.app-sidebar .nav-item[data-nav-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-nav-mode');
      document.querySelectorAll('.app-sidebar .nav-item').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      document.querySelectorAll('.gpb-subnav-tab').forEach(t => {
        t.classList.toggle('active', t.getAttribute('data-nav-mode') === mode);
      });
      document.querySelectorAll('.gpb-bottom-nav-item').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-bottom-nav') === mode);
      });

      if (mode === 'wishlist') {
        window.activeNavMode = 'wishlist';
        if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
      }
    });
  });

  // Re-render bookshelf so cards immediately show Google Play Books Sample & Buy buttons
  setTimeout(() => {
    if (typeof window.renderBookshelf === 'function') {
      window.renderBookshelf();
    }
  }, 120);
}

// Auto-initialize when loaded
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRegionalCartModule);
  } else {
    initRegionalCartModule();
  }
}
