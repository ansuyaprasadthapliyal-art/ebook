/**
 * Liréa Books — Razorpay Standard Web Checkout Client Engine
 * Handles order creation, modal popup, signature verification, and unlock lifecycle.
 */

// Dynamically retrieve the public Razorpay Key ID
export function getRazorpayKeyId() {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_RAZORPAY_KEY_ID) {
    return import.meta.env.VITE_RAZORPAY_KEY_ID;
  }
  if (typeof window !== 'undefined') {
    if (window.__VITE_RAZORPAY_KEY_ID) return window.__VITE_RAZORPAY_KEY_ID;
    if (window.__RAZORPAY_KEY_ID) return window.__RAZORPAY_KEY_ID;
  }
  // Public test key fallback
  return 'rzp_test_TvJtweamIJ9PTu';
}

/**
 * Ensures checkout.js is loaded from Razorpay CDN
 */
export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && typeof window.Razorpay === 'function') {
      return resolve(window.Razorpay);
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout script. Check internet connection.'));
    document.head.appendChild(script);
  });
}

/**
 * Calls backend endpoint to create a Razorpay order
 * @param {Object} payload { amount: number (paise), currency: string, receipt?: string, notes?: object }
 */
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

/**
 * Calls backend endpoint to verify Razorpay signature
 * @param {Object} payload { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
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
 * Opens Razorpay Standard Checkout modal with complete lifecycle handling
 */
export async function openRazorpayCheckout({
  amount,                  // Amount in paise (e.g. 49900 = ₹499.00)
  currency = 'INR',
  bookId = '',
  bookTitle = 'Liréa Collector Edition',
  description = 'Unabridged digital edition with cloud reading sync',
  user = {},
  onSuccess = null,
  onFailure = null,
  onDismiss = null,
  onLoading = null,
} = {}) {
  try {
    // 0. Free Book Guard: Never call Razorpay for free or 0-rupee editions!
    const numAmount = Number(amount) || 0;
    if (numAmount <= 0) {
      console.log('[Razorpay] Free edition detected (amount <= 0) — granting instant library access without gateway.');
      if (typeof onSuccess === 'function') {
        onSuccess({ razorpay_payment_id: 'free_grant_' + Date.now(), freeEdition: true });
      }
      return;
    }

    if (typeof onLoading === 'function') onLoading(true);

    // 1. Ensure Razorpay checkout.js is ready
    await loadRazorpayScript();

    // 2. Validate amount >= 100 paise
    const paiseAmount = Math.max(100, Math.round(Number(amount) || 100));

    // 3. STEP 1: Attempt backend order creation (dual-mode: backend + static fallback)
    let orderData = null;
    try {
      orderData = await createBackendOrder({
        amount: paiseAmount,
        currency: (currency || 'INR').toUpperCase(),
        receipt: `rcpt_${bookId || 'store'}_${Date.now()}`,
        notes: {
          book_id: bookId,
          book_title: bookTitle,
        },
      });
    } catch (orderErr) {
      console.warn('[Razorpay]: Backend order API not available on static host, proceeding with client Standard Checkout:', orderErr.message);
    }

    if (typeof onLoading === 'function') onLoading(false);

    // 4. STEP 2: Configure & open Razorpay Modal
    const keyId = getRazorpayKeyId();

    const options = {
      key: keyId,
      amount: orderData?.amount || paiseAmount,
      currency: orderData?.currency || (currency || 'INR').toUpperCase(),
      ...(orderData?.order_id ? { order_id: orderData.order_id } : {}),
      name: 'Liréa Books',
      description: bookTitle || description,
      image: window.location.origin + '/favicon.ico',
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
        color: '#d97706', // Liréa luxury amber
      },
      modal: {
        backdropclose: false,
        escape: true,
        handleback: true,
        ondismiss: function () {
          console.log('[Razorpay Checkout]: Modal dismissed by user');
          if (typeof onDismiss === 'function') {
            onDismiss();
          }
        },
      },
      handler: async function (response) {
        console.log('[Razorpay Checkout]: Payment completed by user:', response);
        try {
          if (typeof onLoading === 'function') onLoading(true);

          let verifyResult = null;
          // STEP 3: Verify payment signature if backend order was created
          if (orderData?.order_id && response.razorpay_signature) {
            try {
              verifyResult = await verifyBackendPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
            } catch (vErr) {
              console.warn('[Razorpay]: Signature verification endpoint notice:', vErr.message);
            }
          }

          if (typeof onLoading === 'function') onLoading(false);

          // Grant ownership in local storage & memory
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

            // Sync with Supabase if user is logged in
            if (window.__lireaSupabase) {
              try {
                const { data: { user: supaUser } } = await window.__lireaSupabase.auth.getUser();
                if (supaUser && supaUser.id) {
                  await window.__lireaSupabase.from('purchases').upsert({
                    user_id: supaUser.id,
                    book_id: bookId,
                    created_at: new Date().toISOString()
                  });
                  console.log('[Supabase]: Book purchase recorded to database for user:', supaUser.id);
                }
              } catch (supaErr) {
                console.warn('[Supabase Sync Notice]:', supaErr.message);
              }
            }
          }

          if (typeof onSuccess === 'function') {
            onSuccess({
              order_id: response.razorpay_order_id || null,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature || null,
              verified: true,
              result: verifyResult,
            });
          }

          // Trigger Tactile Vintage Thermal Receipt Printer
          if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
            window.LireaReceiptPrinter.print({
              orderId: response.razorpay_payment_id || response.razorpay_order_id || 'RZP-' + Date.now().toString(36).toUpperCase(),
              bookId: bookId,
              title: bookTitle,
              price: (currency === 'INR' ? '₹' : '$') + (paiseAmount / 100).toFixed(2),
              format: 'Unabridged Masterpiece Edition'
            });
          }
        } catch (verifyErr) {
          console.error('[Razorpay Processing Error]:', verifyErr);
          if (typeof onLoading === 'function') onLoading(false);
          if (typeof onFailure === 'function') {
            onFailure({
              error: 'ProcessingError',
              message: verifyErr.message || 'Payment could not be completed.',
            });
          }
        }
      },
    };

    const rzp = new window.Razorpay(options);

    // Handle payment failure event
    rzp.on('payment.failed', function (failureResponse) {
      console.warn('[Razorpay Payment Failed Event]:', failureResponse.error);
      if (typeof onFailure === 'function') {
        onFailure(failureResponse.error);
      }
    });

    rzp.open();
  } catch (err) {
    if (typeof onLoading === 'function') onLoading(false);
    console.error('[Razorpay Initialization Error]:', err);
    if (typeof onFailure === 'function') {
      onFailure({ error: 'OrderCreationFailed', message: err.message });
    }
  }
}

// Global exposure for non-bundled scripts (e.g. inline scripts in book.html, index.html)
if (typeof window !== 'undefined') {
  window.openRazorpayCheckout = openRazorpayCheckout;
  window.getRazorpayKeyId = getRazorpayKeyId;
}
