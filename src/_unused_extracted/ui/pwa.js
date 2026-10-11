/**
 * Progressive Web App (PWA) Service Worker Registration & Install Prompt
 */

export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Ignore registration errors in non-HTTPS / file environments
    });
  });
}

export function setupPwaInstallPrompt(onInstalledToast) {
  if (typeof window === 'undefined') return;
  let deferredPrompt = null;
  const installBtn = document.getElementById('pwa-install-banner-btn');
  const installBanner = document.getElementById('pwa-install-banner');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBanner) installBanner.removeAttribute('hidden');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        if (installBanner) installBanner.setAttribute('hidden', '');
        if (typeof onInstalledToast === 'function') {
          onInstalledToast('Liréa installed to Home Screen!');
        }
      }
      deferredPrompt = null;
    });
  }
}
