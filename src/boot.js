// Lightweight entry router so /?bestsellers and unauthenticated / do not download 1.5 MB of storefront JS
const loadMain = async () => {
  if (typeof window !== 'undefined' && typeof window.__lireaMountAppShell === 'function') {
    await window.__lireaMountAppShell();
  }
  if (typeof document !== 'undefined' && document.readyState !== 'loading' && !window.__lireaDclShimInstalled) {
    window.__lireaDclShimInstalled = true;
    const origDocAdd = document.addEventListener.bind(document);
    const origWinAdd = window.addEventListener.bind(window);
    const runLateDcl = (type, fn) => {
      if (type === 'DOMContentLoaded' && typeof fn === 'function' && document.readyState !== 'loading') {
        queueMicrotask(() => {
          try { fn.call(document, new Event('DOMContentLoaded')); } catch (e) { console.error(e); }
        });
        return true;
      }
      return false;
    };
    document.addEventListener = function(type, fn, opts) {
      if (!runLateDcl(type, fn)) return origDocAdd(type, fn, opts);
    };
    window.addEventListener = function(type, fn, opts) {
      if (!runLateDcl(type, fn)) return origWinAdd(type, fn, opts);
    };
  }
  initLenis();
  return import('./main.js');
};

let lenisStarted = false;
async function initLenis() {
  if (lenisStarted || typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenisStarted = true;
  try {
    const { default: Lenis } = await import('lenis');
    const lenis = new Lenis({ lerp: 0.1 });
    window.__lireaLenis = lenis;
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    document.querySelectorAll('#cart-drawer, #reader-view, .lirea-reader-overlay').forEach(el => el.setAttribute('data-lenis-prevent', ''));
    const syncLock = () => {
      if (document.documentElement.classList.contains('lirea-locked-out')) lenis.stop();
      else lenis.start();
    };
    syncLock();
    new MutationObserver(syncLock).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
}

function hasOAuthCallback() {
  try {
    const s = window.location.search || '';
    const h = window.location.hash || '';
    return s.includes('code=') || s.includes('error=') || h.includes('access_token=') || h.includes('error=') || Boolean(sessionStorage.getItem('lirea_oauth_return_state_v1'));
  } catch (_) {
    return false;
  }
}

if (typeof window !== 'undefined') {
  if (!window.__lireaBestsellersQueryMode && document.documentElement.classList.contains('lirea-locked-out') && !hasOAuthCallback()) {
    import('./auth-gate-lite.js').then((m) => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => m.initAuthGateLite(), { once: true });
      } else {
        m.initAuthGateLite();
      }
    });
    window.addEventListener('lirea:auth-unlocked', () => loadMain(), { once: true });
  } else {
    loadMain();
  }
}
