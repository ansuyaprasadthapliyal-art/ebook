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

export class LireaGoogleAuthManager {
  constructor() {
    this.rememberedAccounts = this._loadRememberedAccounts();
    this.currentUser = this._loadActiveAccount();
    this.listExpanded = true;
    this.lastOAuthPromptOptions = null;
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
      const raw = localStorage.getItem(ACTIVE_ACCOUNT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email && parsed.id) {
          return parsed;
        }
      }
    } catch (e) {}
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
   * Registers or updates an authenticated Google account in `lirea_google_accounts_v1` and sets it active.
   */
  async registerAndActivateAccount(accountInput = {}) {
    const email = normalizeGmail(accountInput.email);
    if (!email) return null;

    const id = deriveDeterministicUserId(email, accountInput.id);
    const name = String(accountInput.name || email.split('@')[0] || 'Reader').trim();
    const picture = String(accountInput.picture || accountInput.avatar_url || '').trim();
    const avatarColor = accountInput.avatarColor || pickAvatarColor(email);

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

    // Upsert into remembered accounts list (keeping most recently active first or preserving order)
    const existingIdx = this.rememberedAccounts.findIndex(a => normalizeGmail(a.email) === email || a.id === id);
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
          return this.registerAndActivateAccount({
            id: data.user.id,
            email: data.user.email,
            name: data.user.user_metadata?.full_name || data.user.user_metadata?.name,
            picture: data.user.user_metadata?.avatar_url
          });
        }
      } catch (e) {}
    }
    return null;
  }

  /**
   * Launches "+ Add another account" with `prompt: 'select_account'` via Supabase OAuth / GIS,
   * or opens the built-in account selector modal when running locally without external OAuth keys.
   */
  async addAnotherAccount(prefillAccount = null, extraOptions = {}) {
    const skipRedirect = Boolean(
      extraOptions?.skipBrowserRedirect ||
      (typeof window !== 'undefined' && window.__lireaSkipOAuthRedirect)
    );
    const oauthOptions = {
      provider: 'google',
      options: {
        redirectTo: typeof window !== 'undefined' ? window.location.origin : '/',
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

    // 1. Try live Supabase OAuth with `prompt: 'select_account'` if Supabase URL/Key are configured
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithOAuth(oauthOptions);
        if (!error && data?.url) {
          if (!skipRedirect && typeof window !== 'undefined') {
            window.location.assign(data.url);
          } else {
            this.openAddAccountModal();
          }
          return { redirected: !skipRedirect, url: data.url, modalOpened: skipRedirect, options: oauthOptions };
        }
      } catch (e) {}
    }

    // 2. Try Google Identity Services OAuth2 Token Client with `prompt: 'select_account'`
    if (typeof window !== 'undefined' && window.google?.accounts?.oauth2?.initTokenClient && import.meta.env.VITE_GOOGLE_CLIENT_ID) {
      try {
        const client = window.google.accounts.oauth2.initTokenClient({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: async (tokenResp) => {
            if (tokenResp && tokenResp.access_token) {
              const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResp.access_token}` }
              });
              if (res.ok) {
                const profile = await res.json();
                await this.registerAndActivateAccount({
                  id: profile.sub ? `usr_${profile.sub}` : undefined,
                  email: profile.email,
                  name: profile.name,
                  picture: profile.picture
                });
              }
            }
          }
        });
        client.requestAccessToken({ prompt: 'select_account' });
        return { gisPrompted: true, options: oauthOptions };
      } catch (e) {}
    }

    // 3. Fallback interactive Google Account Chooser modal (`prompt: 'select_account'`)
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
    await this.flushAndResetInMemoryReaderState();

    if (supabase) {
      try { await supabase.auth.signOut(); } catch (e) {}
    }

    this.currentUser = null;
    this._saveActiveAccount(null);

    if (clearRememberedList) {
      this.rememberedAccounts = [];
      this._saveRememberedAccounts();
    }

    if (typeof window !== 'undefined' && typeof window.__lireaSyncHostUser === 'function') {
      window.__lireaSyncHostUser(null);
    }

    // Load clean guest namespace so previous user's library/progress/bookmarks/highlights are not visible
    await this.loadUserNamespaceIntoMemoryState('guest');
    this.renderSwitcherUI();
    return true;
  }

  renderAvatarMarkup(acc, sizeClass = '') {
    if (!acc) {
      return `<span class="google-user-avatar ${sizeClass}" style="background:#5c6bc0; color:#fff;">G</span>`;
    }
    const initial = String(acc.name || acc.email || 'G').trim().charAt(0).toUpperCase();
    const bg = acc.avatarColor || pickAvatarColor(acc.email || acc.name);
    if (acc.picture) {
      return `<img src="${escapeHtmlSafe(acc.picture)}" alt="${escapeHtmlSafe(acc.name)}" class="google-user-avatar-img ${sizeClass}" referrerpolicy="no-referrer">`;
    }
    return `<span class="google-user-avatar ${sizeClass}" style="background:${bg}; color:#fff; font-weight:600;">${escapeHtmlSafe(initial)}</span>`;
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
    const otherListEl = document.getElementById('account-switcher-other-list');
    const listWrapEl = document.getElementById('account-switcher-list-wrap');
    const toggleChevronBtn = document.getElementById('account-list-toggle-btn');
    const signoutAllBtn = document.getElementById('account-signout-all-btn');
    const signoutLabel = document.getElementById('account-signout-label');

    const active = this.currentUser;

    // 1. Update Topbar Profile Pill
    if (active && active.email) {
      const initial = String(active.name || active.email || 'G').trim().charAt(0).toUpperCase();
      const bg = active.avatarColor || pickAvatarColor(active.email);
      if (avatarEl) {
        if (active.picture) {
          avatarEl.innerHTML = `<img src="${escapeHtmlSafe(active.picture)}" alt="${escapeHtmlSafe(active.name)}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
          avatarEl.style.background = 'transparent';
        } else {
          avatarEl.textContent = initial;
          avatarEl.style.background = bg;
          avatarEl.style.color = '#ffffff';
          avatarEl.style.fontWeight = '600';
        }
      }
      if (kickerEl) kickerEl.textContent = 'Google Account';
      if (nameEl) nameEl.textContent = active.name.split(' ')[0] || active.name;
      if (sidebarStatus) sidebarStatus.textContent = active.email;
    } else {
      if (avatarEl) {
        avatarEl.textContent = 'G';
        avatarEl.style.background = '#4285F4';
        avatarEl.style.color = '#ffffff';
        avatarEl.style.fontWeight = '700';
      }
      if (kickerEl) kickerEl.textContent = 'Google';
      if (nameEl) nameEl.textContent = 'Sign in';
      if (sidebarStatus) sidebarStatus.textContent = 'Guest Sanctuary';
    }

    // 2. Update Active Account Header in Switcher Card
    if (active && active.email) {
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
      if (dropEmail) dropEmail.textContent = active.email;
      if (signoutAllBtn) signoutAllBtn.style.display = 'flex';
      if (signoutLabel) {
        signoutLabel.textContent = this.rememberedAccounts.length > 1
          ? 'Sign out of all accounts'
          : 'Sign out';
      }
    } else {
      if (dropAvatar) {
        dropAvatar.textContent = 'G';
        dropAvatar.style.background = '#4285F4';
        dropAvatar.style.color = '#ffffff';
      }
      if (dropName) dropName.textContent = 'Not signed in';
      if (dropEmail) dropEmail.textContent = 'Choose or add a Google account';
      if (signoutAllBtn) {
        signoutAllBtn.style.display = this.rememberedAccounts.length > 0 ? 'flex' : 'none';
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
    const toggleBtn = document.getElementById('account-list-toggle-btn');
    const addAnotherBtn = document.getElementById('account-add-another-btn');
    const signoutAllBtn = document.getElementById('account-signout-all-btn');

    if (closeBtn && !closeBtn._gBound) {
      closeBtn._gBound = true;
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (dropdown) dropdown.setAttribute('hidden', '');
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
        await this.signOutAllAccounts(true);
      });
    }
  }

  init() {
    if (typeof window === 'undefined') return;

    // Listen to Supabase Auth state changes (e.g. returning from Google OAuth redirect)
    if (supabase && supabase.auth) {
      supabase.auth.onAuthStateChange((event, session) => {
        if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
          this.registerAndActivateAccount({
            id: session.user.id,
            email: session.user.email,
            name: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            picture: session.user.user_metadata?.avatar_url
          });
        }
      });
    }

    const onReady = () => {
      this.bindDOMEvents();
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
