/**
 * Liréa Books — PWA & Live Release Update Notification Engine
 * Detects new service worker deployments and displays an elegant, non-intrusive
 * luxury prompt allowing readers to update seamlessly without disrupting reading or checkout.
 */

let refreshing = false;

export function initUpdateNotification() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  // Track if page was already controlled when script loaded.
  // First-time installs must NOT trigger a page reload when claiming clients!
  let hadController = Boolean(navigator.serviceWorker.controller);

  // Listen for controllerchange: only reload if reader explicitly requested update
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!window.__lirea_user_requested_update) {
      console.log('[Liréa Update Engine]: New service worker active in background. Ready for next visit.');
      return;
    }
    if (refreshing) return;
    refreshing = true;
    console.log('[Liréa Update Engine]: Reader-initiated update applied. Reloading cleanly...');
    window.location.reload();
  });

  // Check for updates on page visibility change (when reader returns to tab/app)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg) reg.update().catch(() => {});
      });
    }
  });

  // Check existing registration
  navigator.serviceWorker.getRegistration().then((registration) => {
    if (!registration) return;

    // 1. If an update is already waiting, prompt immediately (if not in active reader)
    if (registration.waiting && navigator.serviceWorker.controller) {
      promptUpdate(registration.waiting);
    }

    // 2. Listen for newly detected updates
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (!newWorker) return;

      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          // A new version is fully installed and waiting
          promptUpdate(newWorker);
        }
      });
    });
  }).catch(() => {});
}

/**
 * Checks if the user is currently in a state that should not be interrupted
 */
function isUserBusy() {
  // If reader is open or checkout is active
  const readerActive = document.getElementById('book-reader-view')?.style.display !== 'none' &&
                       document.getElementById('book-reader-view') !== null;
  const isReaderPage = window.location.pathname.includes('book.html');
  const checkoutActive = document.querySelector('.lirea-checkout-overlay') !== null ||
                         document.querySelector('.razorpay-container') !== null;

  return (readerActive || isReaderPage || checkoutActive);
}

/**
 * Displays the non-intrusive Luxury Sanctuary Update Pill
 */
function promptUpdate(worker) {
  if (document.getElementById('lirea-sanctuary-update-pill')) return;

  // If user is actively reading or checking out, defer until they finish
  if (isUserBusy()) {
    console.log('[Liréa Update Engine]: Reader is active in book/checkout. Deferring update notification...');
    const deferCheck = setInterval(() => {
      if (!isUserBusy()) {
        clearInterval(deferCheck);
        promptUpdate(worker);
      }
    }, 10000);
    return;
  }

  // Inject Styles
  if (!document.getElementById('lirea-update-styles')) {
    const style = document.createElement('style');
    style.id = 'lirea-update-styles';
    style.textContent = `
      .lirea-update-pill {
        position: fixed;
        bottom: 24px;
        right: 24px;
        z-index: 99999;
        display: flex;
        align-items: center;
        gap: 14px;
        background: rgba(15, 23, 42, 0.94);
        border: 1px solid rgba(217, 119, 6, 0.45);
        color: #f8fafc;
        padding: 12px 18px;
        border-radius: 9999px;
        box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.7), 0 0 20px rgba(217, 119, 6, 0.2);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
        font-size: 0.86rem;
        animation: lireaSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes lireaSlideUp {
        from { transform: translateY(40px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      .lirea-update-icon {
        color: #f59e0b;
        font-size: 1rem;
        display: flex;
        align-items: center;
      }
      .lirea-update-btn {
        background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
        color: #ffffff;
        border: none;
        border-radius: 9999px;
        padding: 6px 14px;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .lirea-update-btn:hover {
        transform: scale(1.04);
        box-shadow: 0 4px 12px rgba(217, 119, 6, 0.4);
      }
      .lirea-update-dismiss {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 1.1rem;
        cursor: pointer;
        padding: 0 4px;
        line-height: 1;
        transition: color 0.15s ease;
      }
      .lirea-update-dismiss:hover {
        color: #f8fafc;
      }
      @media (max-width: 640px) {
        .lirea-update-pill {
          bottom: 16px;
          left: 16px;
          right: 16px;
          justify-content: space-between;
          font-size: 0.82rem;
        }
      }
    `;
    document.head.appendChild(style);
  }

  const pill = document.createElement('div');
  pill.id = 'lirea-sanctuary-update-pill';
  pill.className = 'lirea-update-pill';
  pill.setAttribute('role', 'alert');
  pill.innerHTML = `
    <span class="lirea-update-icon">✦</span>
    <span>A new sanctuary edition is ready.</span>
    <div style="display:flex; align-items:center; gap:8px;">
      <button type="button" class="lirea-update-btn" id="lirea-apply-update-btn">Update</button>
      <button type="button" class="lirea-update-dismiss" id="lirea-dismiss-update-btn" aria-label="Dismiss">&times;</button>
    </div>
  `;

  document.body.appendChild(pill);

  document.getElementById('lirea-apply-update-btn')?.addEventListener('click', () => {
    window.__lirea_user_requested_update = true;
    pill.innerHTML = '<span class="lirea-update-icon">✦</span><span>Updating sanctuary...</span>';
    worker.postMessage({ type: 'SKIP_WAITING' });
  });

  document.getElementById('lirea-dismiss-update-btn')?.addEventListener('click', () => {
    pill.remove();
  });
}
