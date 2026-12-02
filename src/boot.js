// Lightweight entry router so /?bestsellers does not download or execute the full 3D storefront bundle
const loadMain = () => import('./main.js');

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
