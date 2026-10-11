/**
 * Toast Notifications & Page Transition Spinners
 */

let gpbToastTimer = null;

export function showGpbToast(message, durationMs = 2800) {
  const banner = document.getElementById('gpb-toast-banner');
  if (!banner) return;
  if (gpbToastTimer) clearTimeout(gpbToastTimer);
  banner.textContent = message;
  banner.removeAttribute('hidden');
  gpbToastTimer = setTimeout(() => {
    banner.setAttribute('hidden', '');
  }, durationMs);
}

export function triggerGpbLoadingTransition(callback, durationMs = 420, withRiffle = false) {
  const loader = document.getElementById('gpb-loading-transition');
  if (!loader) {
    if (typeof callback === 'function') callback();
    return;
  }
  loader.classList.add('active');
  if (withRiffle) {
    loader.classList.add('riffle-active');
  } else {
    loader.classList.remove('riffle-active');
  }
  loader.removeAttribute('hidden');

  setTimeout(() => {
    if (typeof callback === 'function') callback();
    setTimeout(() => {
      loader.classList.remove('active');
      loader.classList.remove('riffle-active');
      loader.setAttribute('hidden', '');
    }, 180);
  }, durationMs);
}
