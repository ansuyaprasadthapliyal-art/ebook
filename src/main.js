import './security/anti-inspect.js';
// Liréa Books — Main Application Entry Point
import './styles/tailwind.css';
import './styles/home-marquee.css';
// style.css is already loaded via <link rel="stylesheet" href="/style.css"> in HTML to avoid ES module MIME conflicts
import './billing/regional-cart.js';
import './billing/razorpay-checkout.js';
import '../app.js';
import './lib/supabase.js';
import './auth/index.js';
import './auth/avatar-modal.js';
import './tracking/index.js';
import './search/library-search.js';
import './reader/index.js';
import { initBlocksyStore } from './blocksy/blocksy-store.js';
import { initDesktopHero } from './hero/desktop-hero.js';
import { initNotifications } from './notifications/notifications.js';
import { initHomeCategories } from './components/home-category-controller.js';
import { initUpdateNotification } from './pwa/update-notification.js';
import { initBestsellerShowcase } from './components/bestseller-showcase-controller.js';
import { initSlideOverPDP } from './components/SlideOverPDP.js';
import { initHomeMarquee } from './components/home-marquee.js';

let _deferredExtrasLoaded = false;
function loadDeferredExtras() {
  if (_deferredExtrasLoaded) return;
  _deferredExtrasLoaded = true;
  import('./sync/whispersync.js').catch(() => {});
  import('./pwa/os-integration.js').catch(() => {});
  import('./reader/xray.js').catch(() => {});
  import('./reader/audio-controller.js').catch(() => {});
  import('./admin/index.js').then(m => m.initMasterAdmin && m.initMasterAdmin()).catch(() => {});
  import('./components/CommandPalette.js').then(m => m.initCommandPalette && m.initCommandPalette()).catch(() => {});
}

// Lazy-load Three.js 3D Book Carousel on demand / when scrolled into view
function lazyLoad3DCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0] && entries[0].isIntersecting) {
        observer.disconnect();
        import('./carousel/index.js')
          .then(m => m.init3DBookCarousel())
          .catch(err => console.warn('[3D Carousel Lazy Load Error]:', err));
      }
    }, { rootMargin: '300px' });
    observer.observe(container);
  } else {
    setTimeout(() => {
      import('./carousel/index.js')
        .then(m => m.init3DBookCarousel())
        .catch(() => {});
    }, 2500);
  }
}

// Lazy-load Book Importer on demand
function lazyLoadBookImporter() {
  const importInput = document.getElementById('file-import-input');
  if (!importInput) return;
  const triggerImport = () => {
    import('./importer/book-importer.js')
      .then(m => m.initBookImporter())
      .catch(() => {});
  };
  importInput.addEventListener('change', triggerImport, { once: true });
}

if (typeof document !== 'undefined') {
  const onReady = () => {
    let storeInitsRan = false;
    const runStoreInits = () => {
      if (storeInitsRan) return;
      storeInitsRan = true;
      initBlocksyStore();
      initHomeCategories();
      initBestsellerShowcase();
      initSlideOverPDP();
      initHomeMarquee();
    };

    let fullAppInitsRan = false;
    const runFullAppInits = () => {
      if (fullAppInitsRan) return;
      fullAppInitsRan = true;
      runStoreInits();
      initDesktopHero();
      lazyLoad3DCarousel();
      lazyLoadBookImporter();
      loadDeferredExtras();
    };

    if (window.__lireaBestsellersQueryMode) {
      runStoreInits();
      if (typeof window.switchNavMode === 'function') {
        window.switchNavMode('bestsellers');
      }
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadDeferredExtras, { timeout: 1500 });
      } else {
        setTimeout(loadDeferredExtras, 600);
      }
      return;
    }

    const isLockedOut = document.documentElement.classList.contains('lirea-locked-out');
    if (isLockedOut) {
      window.addEventListener('lirea:auth-unlocked', () => {
        runStoreInits();
        loadDeferredExtras();
      }, { once: true });
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(runStoreInits, { timeout: 2500 });
      } else {
        setTimeout(runStoreInits, 1500);
      }
    } else {
      runStoreInits();
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(loadDeferredExtras, { timeout: 1500 });
      } else {
        setTimeout(loadDeferredExtras, 600);
      }
    }

    initDesktopHero();
    lazyLoad3DCarousel();
    initNotifications();
    initUpdateNotification();
    lazyLoadBookImporter();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
}
