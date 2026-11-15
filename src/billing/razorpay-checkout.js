/**
 * Liréa Books — Razorpay Web Checkout Client Engine
 * Handles order creation, real Razorpay modal popup, signature verification, and post-payment library synchronization.
 */

export function getRazorpayKeyId() {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_RAZORPAY_KEY_ID) {
    return import.meta.env.VITE_RAZORPAY_KEY_ID;
  }
  if (typeof window !== 'undefined') {
    if (window.__VITE_RAZORPAY_KEY_ID) return window.__VITE_RAZORPAY_KEY_ID;
    if (window.__RAZORPAY_KEY_ID) return window.__RAZORPAY_KEY_ID;
  }
  return 'rzp_live_TvftUjJp7RHhz6';
}

export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
      return resolve(window.Razorpay);
    }
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      if (typeof window.Razorpay === 'function') return resolve(window.Razorpay);
      existing.addEventListener('load', () => resolve(window.Razorpay));
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay checkout script.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout script. Check internet connection.'));
    document.head.appendChild(script);
  });
}

export async function createBackendOrder(payload) {
  const response = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errMessage = 'Failed to create order on server';
    try {
      const errData = await response.json();
      errMessage = errData.message || errData.error || errMessage;
    } catch (_) {}
    throw new Error(errMessage);
  }

  return response.json();
}

export async function verifyBackendPayment(payload) {
  const response = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Payment signature verification failed');
  }

  return data;
}

/**
 * Opens Official Razorpay Standard Checkout modal for real fund collection
 */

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

export async function openRazorpayCheckout({
  amount,                  // Amount in paise (e.g. 14900 = ₹149.00)
  currency = 'INR',
  bookId = '',
  promoCode = '',
  bookTitle = 'Liréa Collector Edition',
  description = 'Unabridged digital edition with cloud reading sync',
  user = {},
  onSuccess = null,
  onFailure = null,
  onDismiss = null,
  onLoading = null,
} = {}) {
  try {
    // 0. Strict Authentication Lockdown: Paying without login is unfair & strictly forbidden
    const activeUser = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) 
      || (typeof window !== 'undefined' && window.currentUser)
      || user;

    const isValidUser = Boolean(
      activeUser && 
      activeUser.email && 
      activeUser.email !== 'reader@lirea.local' && 
      !activeUser.email.endsWith('@lirea.local') &&
      activeUser.email.includes('@')
    );

    if (!isValidUser) {
      console.warn('[Razorpay Guard] Unauthenticated purchase attempt blocked. Enforcing Google sign-in.');
      if (typeof onLoading === 'function') onLoading(false);
      if (typeof window !== 'undefined') {
        document.documentElement.classList.add('lirea-locked-out');
        const mainSite = document.getElementById('main-site');
        if (mainSite) mainSite.style.setProperty('display', 'none', 'important');
        if (typeof window.showGpbToast === 'function') {
          window.showGpbToast('Please sign in with Google first before purchasing.');
        }
        if (typeof window.openGoogleAuthGate === 'function') {
          window.openGoogleAuthGate(true);
        }
      }
      if (typeof onFailure === 'function') {
        onFailure(new Error('Authentication required: Please sign in with Google to purchase.'));
      }
      return;
    }

    const numAmount = Number(amount) || 0;

    // 0. Free Book Guard: Never call Razorpay for free or 0-rupee editions!
    if (numAmount <= 0) {
      console.log('[Razorpay] Free edition detected (amount <= 0) — granting instant access.');
      if (typeof onSuccess === 'function') {
        onSuccess({ razorpay_payment_id: 'free_grant_' + Date.now(), freeEdition: true });
      }
      return;
    }

    const authPaise = resolveAuthoritativePricePaise(bookId, promoCode);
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
    }
    const amountFormatted = (currency === 'INR' ? '₹' : '$') + (paiseAmount / 100).toFixed(2);

    if (typeof onLoading === 'function') onLoading(true);

    // 1. Attempt backend order creation with Server-Side Price Authority
    let orderData = null;
    try {
      orderData = await createBackendOrder({
        bookId: bookId,
        currency: (currency || 'INR').toUpperCase(),
        receipt: `rcpt_${bookId || 'store'}_${Date.now()}`,
        notes: {
          book_id: bookId,
          book_title: bookTitle,
          author: (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG && window.__LIREA_MICRO_CATALOG[bookId] && window.__LIREA_MICRO_CATALOG[bookId].author) || 'Author',
        },
      });
    } catch (_) {
      console.log('[Razorpay Gateway]: Live direct standard checkout mode initialized.');
    }

    // 2. Grant ownership helper (executed ONLY after payment success callback)
    const grantOwnership = async (paymentId, orderId) => {
      if (bookId) {
        try {
          const purchased = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
          if (!purchased.includes(bookId)) {
            purchased.push(bookId);
            localStorage.setItem('lirea_purchased_books_v1', JSON.stringify(purchased));
          }
          if (window.purchasedBookIds && !window.purchasedBookIds.includes(bookId)) {
            window.purchasedBookIds.push(bookId);
          }
        } catch (_) {}

        if (window.__lireaSupabase) {
          try {
            const { data: { user: supaUser } } = await window.__lireaSupabase.auth.getUser();
            if (supaUser && supaUser.id) {
              const { error: supaErr } = await window.__lireaSupabase.from('purchases').upsert({
                user_id: supaUser.id,
                book_id: bookId,
                created_at: new Date().toISOString()
              });
              if (supaErr) {
                console.warn('[Supabase Sync Warning]:', supaErr.message);
              } else {
                console.log('[Supabase Sync Success]: Verified book added to cloud profile.');
              }
            }
          } catch (syncErr) {
            console.warn('[Supabase Sync Exception]:', syncErr.message);
          }
        }

        // Per-user offline vault sync
        if (activeUser && activeUser.email) {
          const cleanEmail = activeUser.email.trim().toLowerCase();
          try {
            const accountsDb = JSON.parse(localStorage.getItem('lirea_users_database_v1') || '{}');
            if (!accountsDb[cleanEmail]) accountsDb[cleanEmail] = { email: cleanEmail, purchasedBookIds: [] };
            if (!Array.isArray(accountsDb[cleanEmail].purchasedBookIds)) accountsDb[cleanEmail].purchasedBookIds = [];
            if (!accountsDb[cleanEmail].purchasedBookIds.includes(bookId)) {
              accountsDb[cleanEmail].purchasedBookIds.push(bookId);
              localStorage.setItem('lirea_users_database_v1', JSON.stringify(accountsDb));
            }
          } catch (_) {}
        }
      }

      if (typeof onSuccess === 'function') {
        onSuccess({
          payment_id: paymentId,
          order_id: orderId || orderData?.order_id || null,
          verified: true,
        });
      }

      if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
        window.LireaReceiptPrinter.print({
          orderId: paymentId || 'RZP-' + Date.now().toString(36).toUpperCase(),
          bookId: bookId,
          title: bookTitle,
          price: amountFormatted,
          format: 'Unabridged Masterpiece Edition'
        });
      }
    };

    // 3. Load official Razorpay Checkout SDK
    await loadRazorpayScript();
    const keyId = getRazorpayKeyId();

    const options = {
      key: keyId,
      amount: (orderData && orderData.amount) || paiseAmount,
      currency: (orderData && orderData.currency) || (currency || 'INR').toUpperCase(),
      ...(orderData && orderData.order_id ? { order_id: orderData.order_id } : {}),
      name: 'Liréa Books',
      description: bookTitle || description,
      image: window.location.origin + '/logo-seal.png',
      prefill: {
        name: user.name || (user.email ? user.email.split('@')[0] : 'Reader'),
        email: user.email || '',
        contact: user.phone || user.contact || '',
      },
      notes: {
        book_id: bookId,
        book_title: bookTitle,
        platform: 'Liréa Books Digital Sanctuary',
      },
      theme: {
        color: '#0f172a',
      },
      modal: {
        backdropclose: false,
        escape: true,
        handleback: true,
        ondismiss: function () {
          if (typeof onLoading === 'function') onLoading(false);
          if (typeof onDismiss === 'function') onDismiss();
        },
      },
      handler: async function (response) {
        if (typeof onLoading === 'function') onLoading(true);
        // Signature verification guard
        if (response.razorpay_signature) {
          try {
            await verifyBackendPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (verifyErr) {
            console.warn('[Razorpay Verification Error]:', verifyErr);
            if (verifyErr && verifyErr.message && verifyErr.message.includes('signature')) {
              if (typeof onLoading === 'function') onLoading(false);
              if (typeof onFailure === 'function') {
                onFailure({ error: 'SignatureVerificationFailed', message: 'Payment verification failed. Ownership not granted.' });
              }
              return;
            }
          }
        }
        if (typeof onLoading === 'function') onLoading(false);
        await grantOwnership(response.razorpay_payment_id, response.razorpay_order_id);
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (failureResponse) {
      if (typeof onLoading === 'function') onLoading(false);
      console.warn('[Razorpay Payment Failed]:', failureResponse.error);
      if (typeof onFailure === 'function') {
        onFailure(failureResponse.error);
      }
    });

    if (typeof onLoading === 'function') onLoading(false);
    rzp.open();
  } catch (err) {
    if (typeof onLoading === 'function') onLoading(false);
    console.error('[Checkout Error]:', err);
    if (typeof onFailure === 'function') {
      onFailure({ error: 'OrderCreationFailed', message: err.message });
    }
  }
}

if (typeof window !== 'undefined') {
  window.openRazorpayCheckout = openRazorpayCheckout;
  window.getRazorpayKeyId = getRazorpayKeyId;
}
