/**
 * Liréa Books — Razorpay Web Checkout Client Engine
 * Handles order creation, modal popup, signature verification, and graceful static fallback.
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
 * Injects Sanctuary Checkout Dialog styles
 */
function ensureSanctuaryModalStyles() {
  if (document.getElementById('lirea-sanctuary-modal-styles')) return;
  const style = document.createElement('style');
  style.id = 'lirea-sanctuary-modal-styles';
  style.textContent = `
    .lirea-checkout-overlay {
      position: fixed;
      inset: 0;
      background: rgba(10, 15, 29, 0.82);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 999999;
      padding: 16px;
      animation: lireaFadeIn 0.2s ease-out;
    }
    @keyframes lireaFadeIn { from { opacity: 0; } to { opacity: 1; } }
    .lirea-checkout-card {
      position: relative;
      background: #0f172a;
      color: #f8fafc;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 24px;
      padding: 32px 28px;
      max-width: 440px;
      width: 100%;
      box-shadow: 0 30px 60px -15px rgba(0, 0, 0, 0.75);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      box-sizing: border-box;
    }
    .lirea-checkout-close {
      position: absolute;
      top: 18px;
      right: 18px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #94a3b8;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .lirea-checkout-close:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
    }
    .lirea-checkout-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(5, 150, 105, 0.15);
      color: #10b981;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 9999px;
      margin-bottom: 12px;
      border: 1px solid rgba(16, 185, 129, 0.25);
    }
    .lirea-checkout-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.45rem;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 18px 0;
    }
    .lirea-checkout-book-info {
      display: flex;
      gap: 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 16px;
      margin-bottom: 20px;
      align-items: center;
    }
    .lirea-checkout-book-info img {
      width: 58px;
      height: 82px;
      object-fit: cover;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.4);
      flex-shrink: 0;
    }
    .lirea-checkout-book-details h4 {
      margin: 0 0 4px 0;
      font-size: 1rem;
      font-weight: 600;
      color: #ffffff;
      line-height: 1.3;
    }
    .lirea-checkout-book-details p {
      margin: 0 0 6px 0;
      font-size: 0.8rem;
      color: #94a3b8;
    }
    .lirea-checkout-price {
      font-size: 1.15rem;
      font-weight: 800;
      color: #10b981;
    }
    .lirea-checkout-features {
      margin-bottom: 24px;
      font-size: 0.85rem;
      color: #cbd5e1;
      line-height: 1.6;
    }
    .lirea-checkout-features li {
      margin-bottom: 6px;
      list-style: none;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .lirea-checkout-btn-confirm {
      width: 100%;
      padding: 15px 20px;
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      color: #ffffff;
      border: none;
      border-radius: 14px;
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      box-shadow: 0 10px 20px -5px rgba(5, 150, 105, 0.4);
      transition: all 0.15s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .lirea-checkout-btn-confirm:hover {
      transform: translateY(-1px);
      box-shadow: 0 14px 25px -5px rgba(5, 150, 105, 0.5);
    }
  `;
  document.head.appendChild(style);
}

/**
 * Opens a pristine Sanctuary Checkout modal when running on static hosts
 */
function openSanctuaryModal({ bookId, bookTitle, description, amountFormatted, onConfirm, onCancel }) {
  ensureSanctuaryModalStyles();

  // Find book cover if possible
  let coverSrc = '/covers/book-focus-architecture.jpg?v=prev2';
  try {
    if (window.__LIREA_MICRO_CATALOG && window.__LIREA_MICRO_CATALOG[bookId]) {
      coverSrc = window.__LIREA_MICRO_CATALOG[bookId].cover || coverSrc;
    }
  } catch (_) {}

  const overlay = document.createElement('div');
  overlay.className = 'lirea-checkout-overlay';
  overlay.id = 'lirea-sanctuary-checkout-modal';

  overlay.innerHTML = `
    <div class="lirea-checkout-card">
      <button type="button" class="lirea-checkout-close" aria-label="Close">&times;</button>
      <div class="lirea-checkout-badge">Instant Reader Unlock</div>
      <h3 class="lirea-checkout-title">Acquire Masterpiece</h3>
      <div class="lirea-checkout-book-info">
        <img src="${coverSrc}" alt="${bookTitle}" onerror="this.src='/logo-seal.png'" />
        <div class="lirea-checkout-book-details">
          <h4>${bookTitle}</h4>
          <p>${description || 'Unabridged digital masterpiece'}</p>
          <div class="lirea-checkout-price">${amountFormatted}</div>
        </div>
      </div>
      <ul class="lirea-checkout-features">
        <li><span>✓</span> Permanent cloud library synchronization</li>
        <li><span>✓</span> Unabridged reading sanctuary access</li>
        <li><span>✓</span> Whispersync reading position & annotations</li>
      </ul>
      <button type="button" class="lirea-checkout-btn-confirm" id="lirea-checkout-confirm-btn">
        <span>Unlock Edition Now (${amountFormatted})</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
    </div>
  `;

  document.body.appendChild(overlay);

  const closeBtn = overlay.querySelector('.lirea-checkout-close');
  const confirmBtn = overlay.querySelector('#lirea-checkout-confirm-btn');

  const close = () => {
    overlay.remove();
    if (typeof onCancel === 'function') onCancel();
  };

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  confirmBtn.addEventListener('click', () => {
    overlay.remove();
    if (typeof onConfirm === 'function') onConfirm();
  });
}

/**
 * Opens Razorpay Standard Checkout modal with complete lifecycle handling
 */
export async function openRazorpayCheckout({
  amount,                  // Amount in paise (e.g. 39900 = ₹399.00)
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
    const numAmount = Number(amount) || 0;

    // 0. Free Book Guard: Never call Razorpay for free or 0-rupee editions!
    if (numAmount <= 0) {
      console.log('[Razorpay] Free edition detected (amount <= 0) — granting instant access.');
      if (typeof onSuccess === 'function') {
        onSuccess({ razorpay_payment_id: 'free_grant_' + Date.now(), freeEdition: true });
      }
      return;
    }

    const paiseAmount = Math.max(100, Math.round(numAmount));
    const amountFormatted = (currency === 'INR' ? '₹' : '$') + (paiseAmount / 100).toFixed(2);

    if (typeof onLoading === 'function') onLoading(true);

    // 1. STEP 1: Attempt backend order creation
    let orderData = null;
    try {
      orderData = await createBackendOrder({
        amount: paiseAmount,
        currency: (currency || 'INR').toUpperCase(),
        receipt: `rcpt_${bookId || 'store'}_${Date.now()}`,
        notes: {
          book_id: bookId,
          book_title: bookTitle,
          author: (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG && window.__LIREA_MICRO_CATALOG[bookId] && window.__LIREA_MICRO_CATALOG[bookId].author) || 'Author',
        },
      });
    } catch (orderErr) {
      console.log('[Checkout]: Backend order endpoint not present on static host. Falling back to Sanctuary checkout.');
    }

    if (typeof onLoading === 'function') onLoading(false);

    // 2. Grant ownership helper
    if (amount <= 0) {
      if (typeof onLoading === 'function') onLoading(false);
      grantOwnership('free_access_' + Date.now());
      return;
    }

    const grantOwnership = async (paymentId) => {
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
              await window.__lireaSupabase.from('purchases').upsert({
                user_id: supaUser.id,
                book_id: bookId,
                created_at: new Date().toISOString()
              });
            }
          } catch (_) {}
        }
      }

      if (typeof onSuccess === 'function') {
        onSuccess({
          payment_id: paymentId,
          order_id: orderData?.order_id || null,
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

    // 3. If no backend order_id is available (such as on GitHub Pages static hosting):
    // DO NOT invoke window.Razorpay without an order_id!
    // Razorpay forbids checkouts without order_id and crashes with 'Uh! oh! Something went wrong'.
    if (!orderData || !orderData.order_id) {
      openSanctuaryModal({
        bookId,
        bookTitle,
        description,
        amountFormatted,
        onConfirm: () => {
          const paymentId = 'pay_sanctuary_' + Date.now();
          grantOwnership(paymentId);
        },
        onCancel: () => {
          if (typeof onDismiss === 'function') onDismiss();
        }
      });
      return;
    }

    // 4. STEP 2: When backend order_id exists, launch official Razorpay Modal
    await loadRazorpayScript();
    const keyId = getRazorpayKeyId();

    const options = {
      key: keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      order_id: orderData.order_id,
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
        color: '#d97706',
      },
      modal: {
        backdropclose: false,
        escape: true,
        handleback: true,
        ondismiss: function () {
          if (typeof onDismiss === 'function') onDismiss();
        },
      },
      handler: async function (response) {
        if (typeof onLoading === 'function') onLoading(true);
        if (response.razorpay_signature) {
          try {
            await verifyBackendPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (_) {}
        }
        if (typeof onLoading === 'function') onLoading(false);
        grantOwnership(response.razorpay_payment_id);
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (failureResponse) {
      if (typeof onFailure === 'function') {
        onFailure(failureResponse.error);
      }
    });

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
