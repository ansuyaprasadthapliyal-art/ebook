// Liréa Books — Main Application Entry Point
import '../style.css';
import '../cover_engine.js';
import '../app.js';

// ES Modules Subsystem Imports (Phase 0 Modular Refactor)
import { supabase } from './lib/supabase.js';
import { authPlaceholder } from './auth/index.js';
import { trackingPlaceholder } from './tracking/index.js';
import { adminPlaceholder } from './admin/index.js';
import { state } from './state.js';
import { STORAGE_KEYS } from './constants.js';
import { loadJSON, saveJSON } from './storage/local.js';
import { openPersonalVaultDB } from './storage/vault.js';
import { syncBrowserViewportSize } from './ui/viewport.js';
import { initVideoPlayer, finishIntro } from './ui/intro.js';
import { showGpbToast } from './ui/toast.js';
import { registerServiceWorker } from './ui/pwa.js';
import { applyWebsiteTheme } from './settings/theme.js';
import { TOP_30_CATEGORIES_CATALOG } from './library/catalog.js';
import { renderBookshelf } from './library/shelf.js';
import { getUniformPageTypography } from './reader/typography.js';
import { translateVisibleReaderPage } from './reader/translate.js';
import { runFullBookSearch } from './reader/search.js';
import { toggleTextToSpeech } from './reader/tts.js';
import { openBookInReader } from './reader/engine.js';

console.log('Liréa Books — Modular Vite Entrypoint Initialized.');
