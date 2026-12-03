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
  return import('./main.js');
};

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
  if (window.__lireaBestsellersQueryMode) {
    let loaded = false;
    const loadOnce = () => {
      if (loaded) return;
      loaded = true;
      loadMain();
    };
    window.addEventListener('lirea:bestsellers-closed', loadOnce, { once: true });
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t && t.closest && t.closest('#nav-avatar-btn, #nav-search-trigger, .ph-search-bar, #nav-cart-btn')) {
        loadOnce();
      }
    }, { capture: true, once: true });
  } else if (document.documentElement.classList.contains('lirea-locked-out') && !hasOAuthCallback()) {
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
