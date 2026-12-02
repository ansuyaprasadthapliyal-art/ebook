// Lightweight entry router so /?bestsellers does not download or execute the full 3D storefront bundle
const loadMain = () => {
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

if (typeof window !== 'undefined' && !window.__lireaBestsellersQueryMode) {
  loadMain();
} else if (typeof window !== 'undefined') {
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
}
