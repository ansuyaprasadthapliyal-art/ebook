/**
 * Liréa Google Multi-Account Switcher & Supabase Authentication Engine
 * 1. Device Account Detection Reality:
 *    - Stores and displays accounts previously authenticated in Liréa on this device in `localStorage` (`lirea_google_accounts_v1`).
 *    - Clicking "+ Add another account" launches Supabase OAuth / Google Identity Services (GIS) with `prompt: 'select_account'`.
 * 2. Account Switching & Session Management:
 *    - Supports fast switching using GIS `login_hint` / `supabase.auth.signInWithIdToken` / OAuth redirect handling.
 *    - Flushes and resets in-memory reader state (chapter, page, scroll position, selection, annotations) before loading the new user's session.
 * 3. User Data Isolation:
 *    - Namespaces all localStorage, IndexedDB caches, and reading data by `user.id` (`lirea_progress_${user.id}_${bookId}`,
 *      `lirea_bookmarks_${user.id}`, `lirea_highlights_${user.id}`, `lirea_recent_${user.id}`, `lirea_purchased_${user.id}`).
 * 4. Exclusions:
 *    - Google Material 3 card layout matching screenshot; strictly excludes "Manage your Google Account", storage quota pills ("5 TB used"), and legacy filler boxes.
 */

import { supabase } from '../lib/supabase.js';

export const REMEMBERED_ACCOUNTS_KEY = 'lirea_google_accounts_v1';
export const ACTIVE_ACCOUNT_KEY = 'lirea_active_google_account_v1';

const AVATAR_PALETTE = [
  '#5c6bc0', '#00897b', '#8e24aa', '#d81b60', '#1e88e5', '#43a047', '#f4511e', '#3949ab'
];

function escapeHtmlSafe(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function normalizeGmail(rawEmail) {
  let clean = String(rawEmail || '').trim().toLowerCase();
  if (clean && !clean.includes('@')) {
    clean = `${clean}@gmail.com`;
  }
  return clean;
}

export function deriveDeterministicUserId(email, explicitId = null) {
  if (explicitId && String(explicitId).trim()) {
    return String(explicitId).trim();
  }
  const clean = normalizeGmail(email);
  if (!clean) return 'guest';
  return 'usr_' + clean.replace(/[^a-z0-9]/g, '_');
}

function pickAvatarColor(emailOrName) {
  const s = String(emailOrName || 'L');
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash) + s.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

export const OAUTH_RETURN_STATE_KEY = 'lirea_oauth_return_state_v1';

export class LireaGoogleAuthManager {
  constructor() {
    this.rememberedAccounts = this._loadRememberedAccounts();
    this.currentUser = this._loadActiveAccount();
    this.listExpanded = true;
    this.lastOAuthPromptOptions = null;
    this.isSigningInWithGoogle = false;
  }

  _loadRememberedAccounts() {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(REMEMBERED_ACCOUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(a => a && a.email && a.id);
        }
      }
    } catch (e) {}
    return [];
  }

  _saveRememberedAccounts() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(REMEMBERED_ACCOUNTS_KEY, JSON.stringify(this.rememberedAccounts));
    } catch (e) {}
  }

  _loadActiveAccount() {
    if (typeof window === 'undefined') return null;
    try {
      let raw = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      if (!raw) {
        raw = localStorage.getItem('lirea_google_user_v1');
      }
      if (!raw) {
        raw = localStorage.getItem('lirea_current_user');
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email && parsed.email !== 'reader@lirea.local') {
          if (!parsed.id) {
            parsed.id = parsed.deviceId || ('user_' + btoa(parsed.email).replace(/=/g, ''));
          }
          return parsed;
        }
      }
    } catch (e) {}
    if (typeof window !== 'undefined' && window.currentUser && window.currentUser.email && window.currentUser.email !== 'reader@lirea.local') {
      const u = window.currentUser;
      if (!u.id) u.id = u.deviceId || ('user_' + btoa(u.email).replace(/=/g, ''));
      return u;
    }
    return null;
  }

  _saveActiveAccount(account) {
    if (typeof window === 'undefined') return;
    try {
      if (account) {
        localStorage.setItem(ACTIVE_ACCOUNT_KEY, JSON.stringify(account));
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(account));
      } else {
        localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
        localStorage.removeItem('lirea_google_user_v1');
      }
    } catch (e) {}
  }

  /**
   * Returns user-namespaced storage keys for strict per-account data isolation.
   */
  getUserStorageKeys(userId = null) {
    const uid = userId || (this.currentUser && this.currentUser.id) || 'guest';
    return {
      userId: uid,
      bookProgressKey: (bookId) => `lirea_progress_${uid}_${bookId}`,
      progressMap: `lirea_progress_map_${uid}`,
      bookmarks: `lirea_bookmarks_${uid}`,
      highlights: `lirea_highlights_${uid}`,
      recentBooks: `lirea_recent_${uid}`,
      purchasedBooks: `lirea_purchased_${uid}`
    };
  }

  /**
   * Flushes outgoing user's data to their namespaced keys and resets all in-memory reader state
   * (current chapter, page index, scroll position, active selections, TTS, popovers) before loading a new user.
   */
  async flushAndResetInMemoryReaderState() {
    const bridge = typeof window !== 'undefined' ? window.__lireaReaderBridge : null;

    // 1. Flush outgoing user's current progress, bookmarks, and highlights into their isolated namespace
    if (this.currentUser && this.currentUser.id && bridge) {
      this.persistCurrentMemoryStateToUserNamespace(this.currentUser.id);
    }

    // 2. Drain any pending Whispersync mutations for the outgoing user
    if (typeof window !== 'undefined' && window.__lireaWhispersync) {
      try {
        await window.__lireaWhispersync.drainQueue();
      } catch (e) {}
    }

    // 3. Stop any active Text-to-Speech
    if (bridge && typeof bridge.stopTextToSpeech === 'function') {
      try { bridge.stopTextToSpeech(); } catch (e) {}
    }

    // 4. Clear active browser text selection and floating selection / X-Ray popovers
    if (typeof window !== 'undefined' && window.getSelection) {
      try {
        const sel = window.getSelection();
        if (sel) sel.removeAllRanges();
      } catch (e) {}
    }
    const selToolbar = document.getElementById('selection-toolbar');
    if (selToolbar) selToolbar.style.display = 'none';
    const xrayCard = document.getElementById('term-inspector-popover');
    if (xrayCard) xrayCard.style.display = 'none';

    // 5. Reset scroll position and in-memory chapter/page indices
    const scrollArea = document.getElementById('reader-scroll-area');
    if (scrollArea) scrollArea.scrollTop = 0;

    if (bridge) {
      bridge.setCurrentChapterIndex(0);
      bridge.setCurrentPageNumber(1);
    }

    if (typeof window !== 'undefined' && window.__lireaNewReader) {
      const nr = window.__lireaNewReader;
      nr.currentPageIndex = 0;
      nr.currentAnchor = { chapterIndex: 0, paragraphIndex: 0, charOffset: 0, pct: 0, pageNumber: 1 };
    }
  }

  /**
   * Saves the currently loaded in-memory progress, bookmarks, and highlights to a specific `userId` namespace.
   */
  persistCurrentMemoryStateToUserNamespace(userId) {
    if (!userId || typeof window === 'undefined') return;
    const bridge = window.__lireaReaderBridge;
    if (!bridge) return;

    const keys = this.getUserStorageKeys(userId);
    try {
      const progMap = bridge.getReadingProgress ? bridge.getReadingProgress() : {};
      localStorage.setItem(keys.progressMap, JSON.stringify(progMap || {}));
      if (progMap && typeof progMap === 'object') {
        for (const [bookId, entry] of Object.entries(progMap)) {
          if (bookId && entry) {
            const existingRaw = localStorage.getItem(keys.bookProgressKey(bookId));
            let existingObj = {};
            try { existingObj = existingRaw ? JSON.parse(existingRaw) : {}; } catch (e) {}
            localStorage.setItem(keys.bookProgressKey(bookId), JSON.stringify({
              ...existingObj,
              ...entry,
              bookId,
              userId,
              paragraphIndex: typeof existingObj.paragraphIndex === 'number' ? existingObj.paragraphIndex : (entry.paragraphIndex || 0),
              charOffset: existingObj.charOffset || entry.charOffset || 0
            }));
          }
        }
      }

      const bms = bridge.getBookmarks ? bridge.getBookmarks() : [];
      localStorage.setItem(keys.bookmarks, JSON.stringify(Array.isArray(bms) ? bms : []));

      const hls = bridge.getHighlights ? bridge.getHighlights() : [];
      localStorage.setItem(keys.highlights, JSON.stringify(Array.isArray(hls) ? hls : []));
    } catch (e) {}
  }

  /**
   * Loads isolated reading progress, bookmarks, and highlights for `userId` into the application state.
   */
  async loadUserNamespaceIntoMemoryState(userId) {
    if (typeof window === 'undefined') return;
    const bridge = window.__lireaReaderBridge;
    const keys = this.getUserStorageKeys(userId || 'guest');

    try {
      const rawProgMap = localStorage.getItem(keys.progressMap);
      const parsedProgMap = rawProgMap ? JSON.parse(rawProgMap) : {};

      // Also scan any individual `lirea_progress_${uid}_${bookId}` keys in localStorage
      const prefix = `lirea_progress_${keys.userId}_`;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(prefix)) {
          const bookId = k.slice(prefix.length);
          try {
            const item = JSON.parse(localStorage.getItem(k));
            if (bookId && item) {
              parsedProgMap[bookId] = item;
            }
          } catch (e) {}
        }
      }

      const rawBms = localStorage.getItem(keys.bookmarks);
      const parsedBms = rawBms ? JSON.parse(rawBms) : [];

      const rawHls = localStorage.getItem(keys.highlights);
      const parsedHls = rawHls ? JSON.parse(rawHls) : [];

      if (bridge) {
        if (typeof bridge.saveReadingProgress === 'function') {
          bridge.saveReadingProgress(parsedProgMap);
        }
        if (typeof bridge.saveBookmarks === 'function') {
          bridge.saveBookmarks(Array.isArray(parsedBms) ? parsedBms : []);
        }
        if (typeof bridge.saveHighlights === 'function') {
          bridge.saveHighlights(Array.isArray(parsedHls) ? parsedHls : []);
        }
      }

      // If a book is currently open in the reader, reload its position for the new user
      const readerModal = document.getElementById('reader-modal');
      if (readerModal && readerModal.classList.contains('open')) {
        if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive && window.__lireaNewReader.currentBook) {
          await window.__lireaNewReader.openBook(window.__lireaNewReader.currentBook.id);
        } else if (bridge && bridge.getCurrentBook?.() && typeof window.openBookInReader === 'function') {
          const activeBook = bridge.getCurrentBook();
          const targetPage = parsedProgMap[activeBook.id]?.pageNumber || 1;
          await window.openBookInReader(activeBook.id, targetPage);
        }
      }
    } catch (e) {
      console.warn('[LireaGoogleAuth] Failed to load user namespace state:', e);
    }
  }

  /**
   * Builds the runtime `redirectTo` URL on THIS website from `window.location.origin` and `pathname`.
   * Never hard-codes localhost or a domain, and never uses `/auth/v1/callback`.
   */
  getOAuthRedirectUrl() {
    if (typeof window === 'undefined' || !window.location) return '/';
    const pathname = window.location.pathname || '/';
    return `${window.location.origin}${pathname}`;
  }

  /**
   * Persists the user's current view / open book before leaving for Google OAuth so returning restores their exact context.
   */
  saveReturnStateBeforeOAuth() {
    if (typeof window === 'undefined') return;
    try {
      const activeNavBtn = document.querySelector('.nav-item.active[data-nav-mode]');
      const navMode = activeNavBtn ? activeNavBtn.getAttribute('data-nav-mode') : null;
      const readerModal = document.getElementById('reader-modal');
      const isReaderOpen = Boolean(readerModal && readerModal.classList.contains('open'));
      const openBookId = isReaderOpen && window.currentBook?.id ? window.currentBook.id : null;
      const openPageNum = isReaderOpen ? (window.currentPageNumber || 1) : null;
      sessionStorage.setItem(OAUTH_RETURN_STATE_KEY, JSON.stringify({
        navMode,
        openBookId,
        openPageNum,
        search: window.location.search || '',
        savedAt: Date.now()
      }));
    } catch (e) {}
  }

  /**
   * Restores the page/section/book the user came from upon returning from Google OAuth redirect.
   */
  restoreReturnStateAfterOAuth() {
    if (typeof window === 'undefined') return;
    try {
      const raw = sessionStorage.getItem(OAUTH_RETURN_STATE_KEY);
      if (!raw) return;
      sessionStorage.removeItem(OAUTH_RETURN_STATE_KEY);
      const state = JSON.parse(raw);
      if (!state || typeof state !== 'object') return;

      // Dismiss intro overlay and auth modals when returning from OAuth redirect
      if (typeof window.finishIntro === 'function') {
        window.finishIntro(true);
      }
      if (typeof window.dismissGoogleAuthGate === 'function') {
        window.dismissGoogleAuthGate();
      }
      const dropdown = document.getElementById('account-dropdown-panel');
      if (dropdown) dropdown.setAttribute('hidden', '');

      if (state.navMode) {
        const navBtn = document.querySelector(`.nav-item[data-nav-mode="${state.navMode}"]`);
        if (navBtn) navBtn.click();
      }
      if (state.openBookId && typeof window.openBookInReader === 'function') {
        setTimeout(() => {
          window.openBookInReader(state.openBookId, state.openPageNum || 1);
        }, 120);
      }
    } catch (e) {}
  }

  /**
   * Shows or clears loading state on all "Continue with Google" buttons and prevents repeated clicks.
   */
  setGoogleSignInLoading(isLoading) {
    this.isSigningInWithGoogle = Boolean(isLoading);
    if (typeof document === 'undefined') return;

    const btnIds = ['google-continue-oauth-btn', 'google-oauth-popup-btn', 'lirea-g-modal-submit'];
    btnIds.forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.disabled = this.isSigningInWithGoogle;
      if (this.isSigningInWithGoogle) {
        btn.setAttribute('aria-busy', 'true');
        btn.style.opacity = '0.72';
        btn.style.pointerEvents = 'none';
      } else {
        btn.removeAttribute('aria-busy');
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
      }
    });

    const switcherLabel = document.querySelector('#google-continue-oauth-btn .google-continue-btn-label');
    if (switcherLabel) {
      switcherLabel.textContent = this.isSigningInWithGoogle ? 'Connecting to Google...' : 'Continue with Google';
    }
    const gateLabel = document.getElementById('google-submit-btn-text');
    if (gateLabel) {
      gateLabel.textContent = this.isSigningInWithGoogle ? 'Connecting to Google...' : 'Continue with Google';
    }
  }

  /**
   * Displays an authentication error in the existing `.google-auth-error` banners and keeps the page usable.
   */
  showAuthError(message, type = 'error') {
    if (typeof document === 'undefined') return;
    const msg = String(message || '').trim();
    const errorIds = ['google-auth-error', 'account-switcher-auth-error'];
    errorIds.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (!msg) {
        el.setAttribute('hidden', '');
        el.textContent = '';
        el.classList.remove('info');
      } else {
        el.textContent = msg;
        el.classList.toggle('info', type === 'info');
        el.removeAttribute('hidden');
      }
    });
  }

  /**
   * Inspects the URL for OAuth error parameters (e.g. cancelled sign-in or provider error),
   * displays the error in the existing style, and cleans the URL so the page stays usable.
   */
  checkUrlForOAuthErrors() {
    if (typeof window === 'undefined' || !window.location) return false;
    try {
      const searchParams = new URLSearchParams(window.location.search || '');
      const hashRaw = (window.location.hash || '').replace(/^#/, '');
      const hashParams = new URLSearchParams(hashRaw);

      const errCode = searchParams.get('error') || hashParams.get('error');
      const errDesc = searchParams.get('error_description') || hashParams.get('error_description');
      if (!errCode && !errDesc) return false;

      this.setGoogleSignInLoading(false);
      const friendlyMessage = errCode === 'access_denied'
        ? 'Google sign-in was cancelled. You can continue browsing or try again anytime.'
        : decodeURIComponent(String(errDesc || errCode).replace(/\+/g, ' '));

      this.showAuthError(friendlyMessage);

      // Clean OAuth error parameters from URL without reloading
      const cleanUrl = new URL(window.location.href);
      ['error', 'error_code', 'error_description'].forEach(k => cleanUrl.searchParams.delete(k));
      if (cleanUrl.hash && (cleanUrl.hash.includes('error=') || cleanUrl.hash.includes('error_description='))) {
        cleanUrl.hash = '';
      }
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Ensures the signed-in Supabase user has a profile row in `public.profiles` using Google metadata
   * (`full_name`/`name` and `avatar_url`/`picture`). Safe to run more than once (idempotent upsert).
   */
  async ensureSupabaseProfileRow(user) {
    if (!supabase || !user || !user.id) return;
    try {
      const meta = user.user_metadata || {};
      const displayName = String(
        meta.full_name || meta.name || (user.email ? user.email.split('@')[0] : 'Reader')
      ).trim();
      const avatarUrl = String(meta.avatar_url || meta.picture || '').trim() || null;

      await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            display_name: displayName,
            avatar_url: avatarUrl
          },
          { onConflict: 'id' }
        );
    } catch (e) {
      // Profile trigger on auth.users already creates the row; ignore client upsert errors when offline
    }
  }

  /**
   * Handles a Supabase authenticated user session (from OAuth redirect or active session),
   * reusing the same Supabase user ID and syncing their profile.
   */
  async handleSupabaseUserSession(user) {
    if (!user || !user.email) return null;
    this.setGoogleSignInLoading(false);
    this.showAuthError('');

    if (typeof window !== 'undefined' && !window.lireaAppReady) {
      await new Promise(resolve => {
        if (window.lireaAppReady) return resolve();
        const checkInterval = setInterval(() => {
          if (window.lireaAppReady || document.readyState === 'complete') {
            clearInterval(checkInterval);
            resolve();
          }
        }, 30);
        setTimeout(() => { clearInterval(checkInterval); resolve(); }, 1500);
      });
    }

    const meta = user.user_metadata || {};
    const account = await this.registerAndActivateAccount({
      id: user.id,
      email: user.email,
      name: meta.full_name || meta.name || user.email.split('@')[0],
      picture: meta.avatar_url || meta.picture || ''
    });

    await this.ensureSupabaseProfileRow(user);
    this.restoreReturnStateAfterOAuth();

    if (typeof window !== 'undefined' && window.__lireaAvatarManager) {
      window.__lireaAvatarManager.checkLoginOnboarding(account);
    }

    if (typeof window !== 'undefined' && typeof window.dismissGoogleAuthGate === 'function') {
      window.dismissGoogleAuthGate();
    }

    // Clean OAuth callback tokens/code from URL address bar after session is captured
    if (typeof window !== 'undefined' && window.location && window.history?.replaceState) {
      const hashStr = window.location.hash || '';
      const searchStr = window.location.search || '';
      if (hashStr.includes('access_token=') || searchStr.includes('code=')) {
        if (typeof window.finishIntro === 'function') {
          window.finishIntro(true);
        }
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('code');
        if (cleanUrl.hash && cleanUrl.hash.includes('access_token=')) {
          cleanUrl.hash = '';
        }
        window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
    }

    return account;
  }

  /**
   * Starts Google OAuth sign-in with the project's existing Supabase client:
   * `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`
   */
  launchGooglePopupAuth(extraOptions = {}) {
    return this.signInWithGoogle(extraOptions);
  }

  async signInWithGoogle(extraOptions = {}) {
    if (this.isSigningInWithGoogle) {
      return { busy: true };
    }

    const skipRedirect = Boolean(
      extraOptions?.skipBrowserRedirect ||
      (typeof window !== 'undefined' && window.__lireaSkipOAuthRedirect)
    );
    const redirectTo = this.getOAuthRedirectUrl();
    const options = {
      redirectTo,
      queryParams: {
        prompt: 'select_account',
        access_type: 'offline',
        ...(extraOptions?.queryParams && typeof extraOptions.queryParams === 'object' ? extraOptions.queryParams : {})
      }
    };
    if (skipRedirect) {
      options.skipBrowserRedirect = true;
    }

    const oauthPayload = {
      provider: 'google',
      options
    };
    this.lastOAuthPromptOptions = oauthPayload;

    this.showAuthError('');
    this.setGoogleSignInLoading(true);
    this.saveReturnStateBeforeOAuth();

    if (!supabase || !supabase.auth) {
      this.setGoogleSignInLoading(false);
      this.showAuthError('Supabase authentication client is not configured.');
      return { error: new Error('Supabase client unavailable') };
    }

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options
      });

      if (error) {
        this.setGoogleSignInLoading(false);
        this.showAuthError(error.message || 'Could not start Google sign-in. Please try again.');
        return { error, options: oauthPayload };
      }

      if (skipRedirect) {
        this.setGoogleSignInLoading(false);
      } else if (data?.url && typeof window !== 'undefined') {
        window.location.assign(data.url);
      }

      return { redirected: !skipRedirect, url: data?.url || null, options: oauthPayload };
    } catch (err) {
      this.setGoogleSignInLoading(false);
      this.showAuthError(err?.message || 'Google sign-in failed to start. Please check your connection and try again.');
      return { error: err, options: oauthPayload };
    }
  }

  /**
   * Migrates local namespaced keys when a previously local-only account upgrades to its canonical Supabase `user.id`.
   */
  _migrateUserNamespaceIfNeeded(oldId, newId) {
    if (!oldId || !newId || oldId === newId || typeof window === 'undefined') return;
    try {
      const oldKeys = this.getUserStorageKeys(oldId);
      const newKeys = this.getUserStorageKeys(newId);
      ['progressMap', 'bookmarks', 'highlights', 'recentBooks', 'purchasedBooks'].forEach(field => {
        const val = localStorage.getItem(oldKeys[field]);
        if (val && !localStorage.getItem(newKeys[field])) {
          localStorage.setItem(newKeys[field], val);
        }
      });
      const oldPrefix = `lirea_progress_${oldId}_`;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(oldPrefix)) {
          const bookId = k.slice(oldPrefix.length);
          const newBookKey = newKeys.bookProgressKey(bookId);
          if (!localStorage.getItem(newBookKey)) {
            localStorage.setItem(newBookKey, localStorage.getItem(k));
          }
        }
      }
    } catch (e) {}
  }

  /**
   * Registers or updates an authenticated Google account in `lirea_google_accounts_v1` and sets it active.
   * Safe to run more than once; reuses the same user record for returning users and never creates duplicates.
   */
  async registerAndActivateAccount(accountInput = {}) {
    const email = normalizeGmail(accountInput.email);
    if (!email) return null;

    const existingIdx = this.rememberedAccounts.findIndex(
      a => normalizeGmail(a.email) === email || (accountInput.id && a.id === accountInput.id)
    );
    const existingRecord = existingIdx !== -1 ? this.rememberedAccounts[existingIdx] : null;

    const id = accountInput.id
      ? String(accountInput.id).trim()
      : (existingRecord?.id || deriveDeterministicUserId(email, null));

    if (existingRecord && existingRecord.id && existingRecord.id !== id) {
      this._migrateUserNamespaceIfNeeded(existingRecord.id, id);
    }

    const meta = accountInput.user_metadata || {};
    const name = String(
      accountInput.name ||
      meta.full_name ||
      meta.name ||
      existingRecord?.name ||
      email.split('@')[0] ||
      'Reader'
    ).trim();
    const picture = String(
      accountInput.picture ||
      accountInput.avatar_url ||
      meta.avatar_url ||
      meta.picture ||
      existingRecord?.picture ||
      ''
    ).trim();
    const avatarColor = accountInput.avatarColor || existingRecord?.avatarColor || pickAvatarColor(email);

    // Flush outgoing user state before switching
    if (!this.currentUser || this.currentUser.id !== id) {
      await this.flushAndResetInMemoryReaderState();
    }

    const accountRecord = {
      id,
      name,
      email,
      picture,
      avatarColor,
      provider: 'google',
      lastSignedInAt: new Date().toISOString()
    };

    // Upsert into remembered accounts list (never creating duplicates for the same Google account)
    if (existingIdx !== -1) {
      this.rememberedAccounts[existingIdx] = {
        ...this.rememberedAccounts[existingIdx],
        ...accountRecord
      };
    } else {
      this.rememberedAccounts.push(accountRecord);
    }

    this._saveRememberedAccounts();
    this.currentUser = accountRecord;
    this._saveActiveAccount(accountRecord);

    // Remove lockdown and reveal main site for authenticated user
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('unauthenticated', 'lirea-locked-out');
      document.body.classList.remove('unauthenticated', 'lirea-locked-out');
      const mainSiteEl = document.getElementById('main-site');
      if (mainSiteEl) {
        mainSiteEl.style.removeProperty('display');
        mainSiteEl.style.display = 'grid';
        mainSiteEl.style.visibility = 'visible';
        mainSiteEl.classList.add('authenticated-active');
      }
    }

    // Sync with host app.js `window.currentUser` if setter exists
    if (typeof window !== 'undefined' && typeof window.__lireaSyncHostUser === 'function') {
      window.__lireaSyncHostUser(accountRecord);
    }

    // Load the newly activated user's isolated reading data
    await this.loadUserNamespaceIntoMemoryState(accountRecord.id);
    this.renderSwitcherUI();
    return accountRecord;
  }

  /**
   * Switches from the current Google account to another remembered account on the device.
   * Uses GIS `login_hint` / Supabase token handling when configured, and loads the target user's isolated namespace.
   */
  async switchAccount(emailOrId) {
    const cleanTarget = String(emailOrId || '').trim().toLowerCase();
    if (!cleanTarget) return null;

    const targetAcc = this.rememberedAccounts.find(
      a => normalizeGmail(a.email) === cleanTarget || String(a.id).toLowerCase() === cleanTarget
    );
    if (!targetAcc) return null;

    this.lastOAuthPromptOptions = {
      provider: 'google',
      login_hint: targetAcc.email
    };

    // If Google Identity Services is active with an ID token hint, pass login_hint
    if (typeof window !== 'undefined' && window.google?.accounts?.id?.prompt) {
      try {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
          login_hint: targetAcc.email,
          callback: (resp) => this.handleGoogleIdTokenCallback(resp)
        });
      } catch (e) {}
    }

    const switched = await this.registerAndActivateAccount(targetAcc);
    return switched;
  }

  /**
   * Handles Google ID Token response and exchanges it with `supabase.auth.signInWithIdToken` when Supabase is configured.
   */
  async handleGoogleIdTokenCallback(response) {
    if (!response || !response.credential) return null;
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: response.credential
        });
        if (!error && data?.user) {
          return this.handleSupabaseUserSession(data.user);
        }
      } catch (e) {}
    }
    return null;
  }

  /**
   * Launches "+ Add another account" with `prompt: 'select_account'` via Supabase OAuth,
   * or opens the built-in account selector modal when running with `skipBrowserRedirect`.
   */
  async addAnotherAccount(prefillAccount = null, extraOptions = {}) {
    const skipRedirect = Boolean(
      extraOptions?.skipBrowserRedirect ||
      (typeof window !== 'undefined' && window.__lireaSkipOAuthRedirect)
    );
    const redirectTo = this.getOAuthRedirectUrl();
    const oauthOptions = {
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: skipRedirect,
        queryParams: {
          prompt: 'select_account',
          access_type: 'offline'
        }
      }
    };
    this.lastOAuthPromptOptions = oauthOptions;

    // If a direct account object was provided programmatically, authorize and save it immediately
    if (prefillAccount && prefillAccount.email) {
      return this.registerAndActivateAccount(prefillAccount);
    }

    // 1. Start Supabase Google OAuth with `prompt: 'select_account'`
    if (supabase) {
      const res = await this.signInWithGoogle({
        skipBrowserRedirect: skipRedirect,
        queryParams: {
          prompt: 'select_account',
          access_type: 'offline'
        }
      });
      if (!res?.error && res?.url) {
        if (skipRedirect) {
          this.openAddAccountModal();
        }
        return { redirected: !skipRedirect, url: res.url, modalOpened: skipRedirect, options: oauthOptions };
      }
    }

    // 2. Fallback interactive Google Account Chooser modal (`prompt: 'select_account'`)
    this.openAddAccountModal();
    return { modalOpened: true, options: oauthOptions };
  }

  openAddAccountModal() {
    if (typeof document === 'undefined') return;
    let modal = document.getElementById('lirea-google-add-account-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lirea-google-add-account-modal';
      modal.className = 'lirea-google-add-account-modal';
      modal.innerHTML = `
        <div class="lirea-g-modal-card" role="dialog" aria-labelledby="lirea-g-modal-title">
          <div class="lirea-g-modal-header">
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <div>
              <h3 id="lirea-g-modal-title">Sign in with Google</h3>
              <p>Choose or add a Gmail account to continue to <strong>Liréa</strong></p>
            </div>
            <button type="button" id="lirea-g-modal-close" class="g-switcher-close-btn" aria-label="Close">✕</button>
          </div>
          <form id="lirea-g-add-account-form" class="lirea-g-modal-form">
            <label class="lirea-g-field">
              <span>Full Name</span>
              <input type="text" id="lirea-g-input-name" placeholder="e.g. Shivam Thapliyal" required autocomplete="name">
            </label>
            <label class="lirea-g-field">
              <span>Gmail Address</span>
              <input type="email" id="lirea-g-input-email" placeholder="username@gmail.com" required autocomplete="email">
            </label>
            <div class="lirea-g-modal-actions">
              <button type="button" id="lirea-g-modal-cancel" class="lirea-g-btn-secondary">Cancel</button>
              <button type="submit" id="lirea-g-modal-submit" class="lirea-g-btn-primary">Continue with Google</button>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(modal);

      const closeModal = () => { modal.style.display = 'none'; };
      modal.querySelector('#lirea-g-modal-close')?.addEventListener('click', closeModal);
      modal.querySelector('#lirea-g-modal-cancel')?.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });

      const form = modal.querySelector('#lirea-g-add-account-form');
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameVal = modal.querySelector('#lirea-g-input-name')?.value?.trim() || 'Reader';
        const emailVal = normalizeGmail(modal.querySelector('#lirea-g-input-email')?.value || '');
        if (!emailVal) return;
        await this.registerAndActivateAccount({ name: nameVal, email: emailVal });
        closeModal();
        const dropdown = document.getElementById('account-dropdown-panel');
        if (dropdown) dropdown.removeAttribute('hidden');
      });
    }

    const nameInp = modal.querySelector('#lirea-g-input-name');
    const emailInp = modal.querySelector('#lirea-g-input-email');
    if (nameInp) nameInp.value = '';
    if (emailInp) emailInp.value = '';
    modal.style.display = 'flex';
    setTimeout(() => nameInp?.focus(), 40);
  }

  getAccounts() {
    return Array.isArray(this.rememberedAccounts) ? [...this.rememberedAccounts] : [];
  }

  getActiveAccount() {
    return this.currentUser || null;
  }

  getActiveUserId() {
    return (this.currentUser && this.currentUser.id) ? this.currentUser.id : 'guest';
  }

  /**
   * Signs out a specific account (by email or id) from `lirea_google_accounts_v1`.
   * If that account was active, flushes/resets in-memory reader state and promotes the next remembered account.
   */
  async signOutAccount(emailOrId) {
    const cleanTarget = String(emailOrId || (this.currentUser && this.currentUser.id) || '').trim().toLowerCase();
    if (!cleanTarget) return this.signOutAllAccounts(false);

    const wasActive = this.currentUser && (
      normalizeGmail(this.currentUser.email) === cleanTarget ||
      String(this.currentUser.id).toLowerCase() === cleanTarget
    );

    if (wasActive) {
      await this.flushAndResetInMemoryReaderState();
    }

    this.rememberedAccounts = this.rememberedAccounts.filter(
      a => normalizeGmail(a.email) !== cleanTarget && String(a.id).toLowerCase() !== cleanTarget
    );
    this._saveRememberedAccounts();

    if (wasActive) {
      if (this.rememberedAccounts.length > 0) {
        const nextAcc = this.rememberedAccounts[0];
        this.currentUser = nextAcc;
        this._saveActiveAccount(nextAcc);
        if (typeof window !== 'undefined' && typeof window.__lireaSyncHostUser === 'function') {
          window.__lireaSyncHostUser(nextAcc);
        }
        await this.loadUserNamespaceIntoMemoryState(nextAcc.id);
      } else {
        this.currentUser = null;
        this._saveActiveAccount(null);
        if (typeof window !== 'undefined' && typeof window.__lireaSyncHostUser === 'function') {
          window.__lireaSyncHostUser(null);
        }
        await this.loadUserNamespaceIntoMemoryState('guest');
      }
    }

    this.renderSwitcherUI();
    return this.currentUser;
  }

  /**
   * Signs out of all accounts (or current session), flushes outgoing user's data into their namespace,
   * resets in-memory reader state, and calls `supabase.auth.signOut()`.
   */
  async signOutAllAccounts(clearRememberedList = true) {
    try { await this.flushAndResetInMemoryReaderState(); } catch (e) {}

    if (supabase && supabase.auth) {
      try { await supabase.auth.signOut(); } catch (e) {}
    }

    this.currentUser = null;
    this._saveActiveAccount(null);

    if (clearRememberedList) {
      this.rememberedAccounts = [];
      this._saveRememberedAccounts();
    }

    // Force clear all host and global memory references
    if (typeof window !== 'undefined') {
      window.currentUser = null;
      if (typeof window.__lireaSyncHostUser === 'function') {
        try { window.__lireaSyncHostUser(null); } catch (e) {}
      }
    }

    // Thoroughly remove all localStorage and sessionStorage keys
    try {
      localStorage.removeItem(ACTIVE_ACCOUNT_KEY);
      localStorage.removeItem('lirea_active_google_account_v1');
      localStorage.removeItem('lirea_google_user_v1');
      localStorage.removeItem('lirea_current_user');
      localStorage.removeItem('lirea_user');
      sessionStorage.clear();
    } catch (e) {}

    // Close micro-popover immediately
    const dropdown = document.getElementById('account-dropdown-panel');
    if (dropdown) dropdown.setAttribute('hidden', '');

    // Reset topbar pill to guest "Login" state
    const guestView = document.getElementById('ph-auth-pill-guest');
    const userView = document.getElementById('ph-auth-pill-user');
    const topbarPill = document.getElementById('google-topbar-btn');
    if (topbarPill) {
      topbarPill.classList.remove('is-authenticated');
      topbarPill.setAttribute('aria-expanded', 'false');
      topbarPill.setAttribute('aria-label', 'Sign in to Liréa');
    }
    if (guestView) guestView.style.setProperty('display', 'inline-flex', 'important');
    if (userView) userView.style.setProperty('display', 'none', 'important');

    document.documentElement.classList.add('unauthenticated', 'lirea-locked-out');
    document.body.classList.add('unauthenticated', 'lirea-locked-out');

    const mainSite = document.getElementById('main-site');
    if (mainSite) {
      mainSite.classList.remove('authenticated-active');
      mainSite.style.setProperty('display', 'none', 'important');
      mainSite.style.visibility = 'hidden';
    }

    if (typeof window.renderBookshelf === 'function') {
      try { window.renderBookshelf(); } catch (e) {}
    }

    if (typeof window !== 'undefined') {
      if (typeof window.renderGoogleAuthUI === 'function') {
        try { window.renderGoogleAuthUI(); } catch (e) {}
      }
      if (typeof window.openGoogleAuthGate === 'function') {
        window.openGoogleAuthGate();
      }
      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast('You have signed out. Please sign in to continue.');
      }
    }
    return true;
  }

  renderAvatarMarkup(acc, sizeClass = '') {
    const pic = (acc && acc.picture) || 'assets/avatars/avatar-02.png';
    const altName = (acc && (acc.name || acc.email)) || 'Reader Avatar';
    return `<img src="${escapeHtmlSafe(pic)}" alt="${escapeHtmlSafe(altName)}" class="google-user-avatar-img ${sizeClass}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
  }

  /**
   * Renders the topbar pill (`#google-topbar-btn`) and the Google Material 3 Account Switcher (`#account-dropdown-panel`).
   */
  renderSwitcherUI() {
    if (typeof document === 'undefined') return;

    const avatarEl = document.getElementById('google-user-avatar');
    const kickerEl = document.getElementById('google-user-kicker');
    const nameEl = document.getElementById('google-user-name');
    const sidebarStatus = document.getElementById('sidebar-device-status');

    const activeCard = document.getElementById('account-switcher-active-card');
    const dropAvatar = document.getElementById('dropdown-avatar');
    const dropName = document.getElementById('dropdown-user-name');
    const dropEmail = document.getElementById('dropdown-user-email');
    const popoverSigninBtn = document.getElementById('popover-signin-btn');
    const changeAvatarBtn = document.getElementById('change-avatar-trigger-btn');
    const editBadge = document.getElementById('dropdown-avatar-edit-badge');
    const otherListEl = document.getElementById('account-switcher-other-list');
    const listWrapEl = document.getElementById('account-switcher-list-wrap');
    const toggleChevronBtn = document.getElementById('account-list-toggle-btn');
    const signoutAllBtn = document.getElementById('account-signout-all-btn');
    const signoutLabel = document.getElementById('account-signout-label');
    const continueGoogleBtn = document.getElementById('google-continue-oauth-btn');

    const active = this.currentUser || this._loadActiveAccount() || (typeof window !== 'undefined' && window.currentUser) || null;
    if (!this.currentUser && active && active.email && active.email !== 'reader@lirea.local') {
      this.currentUser = active;
      this._saveActiveAccount(active);
    }

    if (continueGoogleBtn) {
      continueGoogleBtn.style.display = 'inline-flex';
    }

    // 1. Update Unified Dynamic Topbar Pill
    const guestView = document.getElementById('ph-auth-pill-guest');
    const userView = document.getElementById('ph-auth-pill-user');
    const topbarPill = document.getElementById('google-topbar-btn');
    const isAuthed = Boolean(active && active.email && active.email !== 'reader@lirea.local');

    if (topbarPill) {
      topbarPill.classList.toggle('is-authenticated', isAuthed);
      topbarPill.setAttribute('aria-label', isAuthed ? `Account menu for ${active.name || 'Reader'}` : 'Sign in to Liréa');
    }
    if (guestView) guestView.style.setProperty('display', isAuthed ? 'none' : 'inline-flex', 'important');
    if (userView) userView.style.setProperty('display', isAuthed ? 'inline-flex' : 'none', 'important');

    if (isAuthed) {
      if (avatarEl) {
        const picSrc = active.picture || 'assets/avatars/avatar-02.png';
        avatarEl.innerHTML = `<img id="google-topbar-avatar-img" src="${escapeHtmlSafe(picSrc)}" alt="${escapeHtmlSafe(active.name)}" class="ph-avatar-img" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
        avatarEl.style.background = 'transparent';
      }
      if (nameEl) nameEl.textContent = (active.name && active.name.split(' ')[0]) || active.name || 'Reader';
      if (kickerEl) kickerEl.textContent = 'Google Account';
      if (sidebarStatus) sidebarStatus.textContent = 'Private Library';
    } else {
      if (avatarEl) {
        avatarEl.innerHTML = `<img id="google-topbar-avatar-img" src="assets/avatars/avatar-02.png" alt="Reader Profile" class="ph-avatar-img" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
        avatarEl.style.background = 'transparent';
      }
      if (nameEl) nameEl.textContent = 'Sign in';
      if (kickerEl) kickerEl.textContent = 'Google';
      if (sidebarStatus) sidebarStatus.textContent = 'Private Library';
    }

    // 2. Update Active Account Header in Switcher Card
    if (isAuthed) {
      if (activeCard) activeCard.removeAttribute('hidden');
      const initial = String(active.name || active.email || 'G').trim().charAt(0).toUpperCase();
      const bg = active.avatarColor || pickAvatarColor(active.email);
      if (dropAvatar) {
        if (active.picture) {
          dropAvatar.innerHTML = `<img src="${escapeHtmlSafe(active.picture)}" alt="${escapeHtmlSafe(active.name)}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
        } else {
          dropAvatar.textContent = initial;
          dropAvatar.style.background = bg;
          dropAvatar.style.color = '#ffffff';
        }
      }
      if (dropName) dropName.textContent = active.name;
      if (dropEmail) {
        dropEmail.textContent = active.email;
        dropEmail.title = active.email;
      }
      if (popoverSigninBtn) {
        popoverSigninBtn.style.setProperty('display', 'none', 'important');
      }
      if (changeAvatarBtn) {
        changeAvatarBtn.style.setProperty('display', 'flex', 'important');
      }
      if (signoutAllBtn) {
        signoutAllBtn.style.setProperty('display', 'flex', 'important');
      }
      if (editBadge) {
        editBadge.style.setProperty('display', 'flex', 'important');
      }
      if (signoutLabel) {
        signoutLabel.textContent = 'Sign out of all accounts';
      }
    } else {
      if (dropAvatar) {
        dropAvatar.innerHTML = '<img src="assets/avatars/avatar-02.png" alt="Guest Reader" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
        dropAvatar.style.background = 'transparent';
      }
      if (dropName) dropName.textContent = 'Guest Reader';
      if (dropEmail) {
        dropEmail.textContent = 'Sign in to sync your library';
        dropEmail.title = 'Sign in to sync your library';
      }
      if (popoverSigninBtn) {
        popoverSigninBtn.style.setProperty('display', 'flex', 'important');
      }
      if (changeAvatarBtn) {
        changeAvatarBtn.style.setProperty('display', 'none', 'important');
      }
      if (signoutAllBtn) {
        signoutAllBtn.style.setProperty('display', 'none', 'important');
      }
      if (editBadge) {
        editBadge.style.setProperty('display', 'none', 'important');
      }
      if (signoutLabel) {
        signoutLabel.textContent = 'Sign in with Google';
      }
    }

    // 3. Render Other Remembered Accounts on this Device
    const secondaryAccounts = this.rememberedAccounts.filter(
      a => !active || normalizeGmail(a.email) !== normalizeGmail(active.email)
    );

    if (otherListEl) {
      if (secondaryAccounts.length === 0) {
        otherListEl.innerHTML = '';
        otherListEl.setAttribute('hidden', '');
      } else {
        otherListEl.removeAttribute('hidden');
        otherListEl.innerHTML = secondaryAccounts.map(acc => `
          <button type="button" class="g-switcher-account-row" data-switch-email="${escapeHtmlSafe(acc.email)}" data-switch-id="${escapeHtmlSafe(acc.id)}">
            <span class="g-switcher-row-avatar-wrap">
              ${this.renderAvatarMarkup(acc, 'md')}
            </span>
            <span class="g-switcher-row-meta">
              <span class="g-switcher-row-name">${escapeHtmlSafe(acc.name)}</span>
              <span class="g-switcher-row-email">${escapeHtmlSafe(acc.email)}</span>
            </span>
          </button>
        `).join('');

        otherListEl.querySelectorAll('.g-switcher-account-row').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const targetEmail = btn.getAttribute('data-switch-email');
            if (targetEmail) {
              await this.switchAccount(targetEmail);
            }
          });
        });
      }
    }

    if (listWrapEl) {
      listWrapEl.style.display = this.listExpanded ? 'flex' : 'none';
    }
    if (toggleChevronBtn) {
      toggleChevronBtn.setAttribute('aria-expanded', String(this.listExpanded));
      toggleChevronBtn.classList.toggle('collapsed', !this.listExpanded);
    }
  }

  bindDOMEvents() {
    if (typeof document === 'undefined') return;

    const closeBtn = document.getElementById('account-switcher-close-btn');
    const dropdown = document.getElementById('account-dropdown-panel');
    const activeCard = document.getElementById('account-switcher-active-card');
    const toggleBtn = document.getElementById('account-list-toggle-btn');
    const continueGoogleBtn = document.getElementById('google-continue-oauth-btn');
    const addAnotherBtn = document.getElementById('account-add-another-btn');
    const signoutAllBtn = document.getElementById('account-signout-all-btn');

    const topbarPill = document.getElementById('google-topbar-btn');
    if (topbarPill && !topbarPill._lireaClickBound) {
      topbarPill._lireaClickBound = true;
      topbarPill.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dropdown) {
          const isHidden = dropdown.hasAttribute('hidden') || dropdown.style.display === 'none';
          if (isHidden) {
            this.renderSwitcherUI();
            dropdown.removeAttribute('hidden');
            dropdown.style.display = 'block';
            topbarPill.setAttribute('aria-expanded', 'true');
          } else {
            dropdown.setAttribute('hidden', '');
            dropdown.style.display = 'none';
            topbarPill.setAttribute('aria-expanded', 'false');
          }
        }
      });
    }

    if (!window._accountDropdownOutsideBound) {
      window._accountDropdownOutsideBound = true;
      document.addEventListener('click', (e) => {
        if (dropdown && !dropdown.hasAttribute('hidden')) {
          if (!dropdown.contains(e.target) && (!topbarPill || !topbarPill.contains(e.target))) {
            dropdown.setAttribute('hidden', '');
            if (topbarPill) topbarPill.setAttribute('aria-expanded', 'false');
          }
        }
      });
    }

    if (closeBtn && !closeBtn._gBound) {
      closeBtn._gBound = true;
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dropdown) dropdown.setAttribute('hidden', '');
      });
    }

    if (activeCard && !activeCard._gBound) {
      activeCard._gBound = true;
      activeCard.addEventListener('click', (e) => {
        if (toggleBtn && (e.target === toggleBtn || toggleBtn.contains(e.target))) return;
        if (!this.currentUser || !this.currentUser.email) {
          e.stopPropagation();
          this.signInWithGoogle();
        }
      });
    }

    if (toggleBtn && !toggleBtn._gBound) {
      toggleBtn._gBound = true;
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.listExpanded = !this.listExpanded;
        this.renderSwitcherUI();
      });
    }

    if (continueGoogleBtn && !continueGoogleBtn._gBound) {
      continueGoogleBtn._gBound = true;
      continueGoogleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.signInWithGoogle();
      });
    }

    if (addAnotherBtn && !addAnotherBtn._gBound) {
      addAnotherBtn._gBound = true;
      addAnotherBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.addAnotherAccount();
      });
    }

    if (signoutAllBtn && !signoutAllBtn._gBound) {
      signoutAllBtn._gBound = true;
      signoutAllBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (dropdown) {
          dropdown.setAttribute('hidden', '');
          dropdown.style.display = 'none';
        }
        if (this.currentUser && this.currentUser.email && this.currentUser.email !== 'reader@lirea.local') {
          await this.signOutAllAccounts(true);
        } else {
          const authGate = document.getElementById('google-auth-gate');
          if (authGate) {
            authGate.classList.add('open', 'active');
            authGate.style.removeProperty('display');
            authGate.style.display = 'flex';
            authGate.setAttribute('aria-hidden', 'false');
          }
        }
      });
    }

    const settingsBtn = document.getElementById('change-avatar-trigger-btn');
    if (settingsBtn && !settingsBtn._gBound) {
      settingsBtn._gBound = true;
      settingsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dropdown) dropdown.setAttribute('hidden', '');
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('profile');
        } else {
          window.location.href = '/profile.html';
        }
      });
    }

    // Wire new dropdown items
    const popoverLibBtn = document.getElementById('popover-library-btn');
    if (popoverLibBtn && !popoverLibBtn._gBound) {
      popoverLibBtn._gBound = true;
      popoverLibBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dropdown) { dropdown.setAttribute('hidden', ''); dropdown.style.display = 'none'; }
        const target = document.getElementById('ph-free-books-section') || document.getElementById('bookshelf-grid');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.location.href = '/browse.html?category=free';
      });
    }

    const popoverAvatarBtn = document.getElementById('popover-choose-avatar-btn');
    if (popoverAvatarBtn && !popoverAvatarBtn._gBound) {
      popoverAvatarBtn._gBound = true;
      popoverAvatarBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dropdown) { dropdown.setAttribute('hidden', ''); dropdown.style.display = 'none'; }
        const avModal = document.getElementById('lirea-avatar-modal');
        if (avModal) {
          avModal.style.setProperty('display', 'flex', 'important');
          avModal.setAttribute('aria-hidden', 'false');
          document.body.classList.add('avatar-modal-open');
        }
      });
    }

    const popoverRegionBtn = document.getElementById('popover-region-btn');
    if (popoverRegionBtn && !popoverRegionBtn._gBound) {
      popoverRegionBtn._gBound = true;
      popoverRegionBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (dropdown) { dropdown.setAttribute('hidden', ''); dropdown.style.display = 'none'; }
        if (typeof window.checkMandatoryRegionalPreferences === 'function') {
          window.checkMandatoryRegionalPreferences(true);
        } else {
          const regModal = document.getElementById('regional-preference-modal');
          if (regModal) {
            regModal.style.removeProperty('display');
            regModal.style.display = 'flex';
            regModal.setAttribute('aria-hidden', 'false');
          }
        }
      });
    }

    const popoverAboutBtn = document.getElementById('popover-about-btn');
    if (popoverAboutBtn && !popoverAboutBtn._gBound) {
      popoverAboutBtn._gBound = true;
      popoverAboutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dd = document.getElementById('account-dropdown-panel');
        if (dd) dd.setAttribute('hidden', '');
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('about');
        } else {
          window.location.href = '/about.html';
        }
      });
    }

    const popoverContactBtn = document.getElementById('popover-contact-btn');
    if (popoverContactBtn && !popoverContactBtn._gBound) {
      popoverContactBtn._gBound = true;
      popoverContactBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const dd = document.getElementById('account-dropdown-panel');
        if (dd) dd.setAttribute('hidden', '');
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('contact');
        } else {
          window.location.href = '/contact.html';
        }
      });
    }
  }

  init() {
    if (typeof window === 'undefined') return;

    // Reset button loading state if returning via browser back/forward cache
    window.addEventListener('pageshow', () => {
      this.setGoogleSignInLoading(false);
    });

    // Listen to Supabase Auth state changes (including returning from Google OAuth redirect)
    if (supabase && supabase.auth) {
      const isOAuthCallback = typeof window !== 'undefined' && (
        (window.location.hash && window.location.hash.includes('access_token=')) ||
        (window.location.search && window.location.search.includes('code='))
      );

      supabase.auth.onAuthStateChange((event, session) => {
        if (
          (event === 'SIGNED_IN' || event === 'USER_UPDATED') &&
          session?.user
        ) {
          this.handleSupabaseUserSession(session.user);
        } else if (event === 'INITIAL_SESSION' && session?.user) {
          if (isOAuthCallback || !this.currentUser) {
            this.handleSupabaseUserSession(session.user);
          } else if (this.currentUser && session.user.email && normalizeGmail(session.user.email) === normalizeGmail(this.currentUser.email)) {
            this.ensureSupabaseProfileRow(session.user);
          }
        }
      });

      // Also check existing / URL-detected session on initial page load
      if (isOAuthCallback || !this.currentUser) {
        supabase.auth.getSession().then(({ data, error }) => {
          if (error) {
            this.setGoogleSignInLoading(false);
            this.showAuthError(error.message || 'Authentication session could not be verified.');
            return;
          }
          if (data?.session?.user) {
            this.handleSupabaseUserSession(data.session.user);
          }
        }).catch(() => {
          this.setGoogleSignInLoading(false);
        });
      } else {
        supabase.auth.getSession().then(({ data }) => {
          if (data?.session?.user && this.currentUser && data.session.user.email && normalizeGmail(data.session.user.email) === normalizeGmail(this.currentUser.email)) {
            this.ensureSupabaseProfileRow(data.session.user);
          }
        }).catch(() => {});
      }
    }

    const onReady = () => {
      this.bindDOMEvents();
      this.checkUrlForOAuthErrors();
      if (this.currentUser && this.currentUser.id) {
        this.loadUserNamespaceIntoMemoryState(this.currentUser.id);
      }
      this.renderSwitcherUI();
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', onReady);
    } else {
      setTimeout(onReady, 0);
    }
  }
}

export const lireaGoogleAuth = new LireaGoogleAuthManager();
lireaGoogleAuth.init();

if (typeof window !== 'undefined') {
  window.__lireaGoogleAuth = lireaGoogleAuth;
}
