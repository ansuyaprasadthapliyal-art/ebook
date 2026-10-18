// Liréa Books — Main Application Entry Point
import './styles/tailwind.css';
import './billing/regional-cart.js';
import '../app.js';
import './lib/supabase.js';
import './auth/index.js';
import './tracking/index.js';
import './sync/whispersync.js';
import './pwa/os-integration.js';
import './reader/xray.js';
import './search/library-search.js';
import './reader/index.js';
import { initBookImporter } from './importer/book-importer.js';
import { initBlocksyStore } from './blocksy/blocksy-store.js';

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initBookImporter();
      initBlocksyStore();
    });
  } else {
    initBookImporter();
    initBlocksyStore();
  }
}
