// Liréa Books — Main Application Entry Point
import './styles/tailwind.css';
import '../style.css';
import './billing/regional-cart.js';
import './billing/razorpay-checkout.js';
import '../app.js';
import './lib/supabase.js';
import './auth/index.js';
import './auth/avatar-modal.js';
import './tracking/index.js';
import './sync/whispersync.js';
import './pwa/os-integration.js';
import './reader/xray.js';
import './search/library-search.js';
import './reader/index.js';
import './reader/audio-controller.js';
import { initBookImporter } from './importer/book-importer.js';
import { initBlocksyStore } from './blocksy/blocksy-store.js';
import { initDesktopHero } from './hero/desktop-hero.js';
import { initMasterAdmin } from './admin/index.js';
import { init3DBookCarousel } from './carousel/index.js';
import { initNotifications } from './notifications/notifications.js';
import { initHomeCategories } from './components/home-category-controller.js';
import { initUpdateNotification } from './pwa/update-notification.js';

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initBookImporter();
      initBlocksyStore();
      initDesktopHero();
      initMasterAdmin();
      init3DBookCarousel();
      initNotifications();
      initHomeCategories();
      initUpdateNotification();
    });
  } else {
    initBookImporter();
    initBlocksyStore();
    initDesktopHero();
    initMasterAdmin();
    init3DBookCarousel();
    initNotifications();
    initHomeCategories();
    initUpdateNotification();
  }
}
