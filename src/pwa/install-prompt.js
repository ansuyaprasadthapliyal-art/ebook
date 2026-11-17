/**
 * Liréa Books — PWA Install Prompt Engine
 * Captures `beforeinstallprompt`, renders an elegant luxury install prompt,
 * and provides manual install triggers for desktop and mobile settings.
 */

export class LireaInstallPromptManager {
  constructor() {
    this.deferredPrompt = null;
    this.banner = null;
    this.dismissKey = 'lirea_pwa_install_dismissed_v1';
    this.init();
  }

  init() {
    if (typeof window === 'undefined') return;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      window.__lireaDeferredInstallPrompt = e;

      // Update any UI buttons that offer to install the app
      this.updateInstallButtons(true);

      // Show banner if not recently dismissed
      if (!this.isDismissedRecently()) {
        setTimeout(() => this.showBanner(), 2500);
      }
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt = null;
      window.__lireaDeferredInstallPrompt = null;
      this.hideBanner();
      this.updateInstallButtons(false);
      console.log('[PWA] Liréa Books installed successfully.');
    });
  }

  isDismissedRecently() {
    try {
      const ts = localStorage.getItem(this.dismissKey);
      if (!ts) return false;
      const elapsed = Date.now() - parseInt(ts, 10);
      return elapsed < 5 * 24 * 60 * 60 * 1000; // 5 days cooldown
    } catch (_) {
      return false;
    }
  }

  dismiss() {
    try {
      localStorage.setItem(this.dismissKey, Date.now().toString());
    } catch (_) {}
    this.hideBanner();
  }

  showBanner() {
    if (this.banner || !this.deferredPrompt) return;

    this.banner = document.createElement('div');
    this.banner.id = 'lirea-pwa-install-banner';
    this.banner.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      max-width: 380px;
      width: calc(100% - 48px);
      background: rgba(18, 22, 28, 0.95);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(212, 163, 89, 0.35);
      border-radius: 16px;
      padding: 16px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 163, 89, 0.15);
      z-index: 999990;
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: lireaSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    `;

    this.banner.innerHTML = `
      <style>
        @keyframes lireaSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 600px) {
          #lirea-pwa-install-banner {
            bottom: 78px !important;
            right: 16px !important;
            left: 16px !important;
            max-width: none !important;
            width: auto !important;
          }
        }
      </style>
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
        <div style="display:flex;align-items:center;gap:12px;">
          <img src="/logo-seal.png?v=4" alt="Liréa" style="width:40px;height:40px;border-radius:8px;object-fit:contain;background:rgba(255,255,255,0.05);padding:4px;" />
          <div>
            <div style="font-weight:600;font-size:0.95rem;color:#f0f6fc;letter-spacing:-0.01em;">Install Liréa Books</div>
            <div style="font-size:0.80rem;color:#8b949e;line-height:1.3;">Read anywhere &bull; Instant offline access &bull; 0 latency</div>
          </div>
        </div>
        <button type="button" id="lirea-install-dismiss-btn" style="background:none;border:none;color:#8b949e;font-size:1.2rem;cursor:pointer;padding:0 4px;line-height:1;" aria-label="Dismiss">&times;</button>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" id="lirea-install-confirm-btn" style="flex:1;background:linear-gradient(135deg, #01875f 0%, #00704e 100%);color:#ffffff;border:none;border-radius:9999px;padding:9px 16px;font-size:0.86rem;font-weight:600;cursor:pointer;box-shadow:0 4px 12px rgba(1,135,95,0.3);">
          Install App
        </button>
        <button type="button" id="lirea-install-later-btn" style="background:rgba(255,255,255,0.08);color:#c9d1d9;border:none;border-radius:9999px;padding:9px 14px;font-size:0.86rem;cursor:pointer;">
          Not now
        </button>
      </div>
    `;

    document.body.appendChild(this.banner);

    const confirmBtn = document.getElementById('lirea-install-confirm-btn');
    const dismissBtn = document.getElementById('lirea-install-dismiss-btn');
    const laterBtn = document.getElementById('lirea-install-later-btn');

    if (confirmBtn) {
      confirmBtn.onclick = () => this.triggerPrompt();
    }
    if (dismissBtn) {
      dismissBtn.onclick = () => this.dismiss();
    }
    if (laterBtn) {
      laterBtn.onclick = () => this.dismiss();
    }
  }

  hideBanner() {
    if (this.banner && this.banner.parentNode) {
      this.banner.parentNode.removeChild(this.banner);
    }
    this.banner = null;
  }

  async triggerPrompt() {
    if (!this.deferredPrompt) {
      // If already installed or on iOS where beforeinstallprompt isn't supported, show iOS instructions
      if (/iPhone|iPad|iPod/.test(navigator.userAgent) && !window.navigator.standalone) {
        alert('To install Liréa Books on iOS: tap the Share button in Safari, then select "Add to Home Screen" 📲');
      } else {
        alert('Liréa Books is ready to run as a native app or is already installed!');
      }
      return false;
    }

    try {
      this.deferredPrompt.prompt();
      const choice = await this.deferredPrompt.userChoice;
      this.deferredPrompt = null;
      window.__lireaDeferredInstallPrompt = null;
      this.hideBanner();
      this.updateInstallButtons(false);
      return choice.outcome === 'accepted';
    } catch (err) {
      console.warn('[PWA] Prompt error:', err);
      return false;
    }
  }

  updateInstallButtons(available) {
    document.querySelectorAll('.lirea-pwa-install-trigger').forEach(btn => {
      btn.style.display = available ? 'flex' : 'none';
      btn.onclick = () => this.triggerPrompt();
    });
  }
}

export const installPromptManager = new LireaInstallPromptManager();

if (typeof window !== 'undefined') {
  window.__lireaInstallPrompt = installPromptManager;
}
