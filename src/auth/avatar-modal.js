/**
 * Liréa Books — Reader Identity & Avatar Picker System
 * 
 * Features:
 * 1. Prompts user on onboarding or when manually triggered ("Change Avatar" / Edit badge).
 * 2. 4 Identity Customization Modes:
 *    - Curated Literary Presets (20 artistic personas)
 *    - Monogram & Initials ("No Image" mode with 8 editorial gradients)
 *    - Custom Photo Upload (with automatic HTML5 canvas compression to ~15KB WebP)
 *    - Direct Web Image URL
 * 3. Reader Name / Alias Editor: Personalize your display name across your bookshelf.
 * 4. Real-time Live Preview Hero syncing as the user types or chooses designs.
 * 5. Universal persistence across memory, localStorage, and Supabase profiles.
 */

import { supabase } from '../lib/supabase.js';
import { PRESET_AVATARS, DEFAULT_AVATAR, MONOGRAM_PALETTES, createMonogramDataUrl } from './avatars-data.js';

export { PRESET_AVATARS, DEFAULT_AVATAR, MONOGRAM_PALETTES, createMonogramDataUrl };

/**
 * Resizes and compresses an uploaded image file into a square 160x160 data URL.
 * Guarantees that custom photo uploads never trigger browser localStorage QuotaExceededError.
 */
function compressImageFile(file, maxWidth = 160, maxHeight = 160, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      return reject(new Error('Selected file is not an image.'));
    }

    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = maxWidth;
          canvas.height = maxHeight;
          const ctx = canvas.getContext('2d');

          // Center and aspect-cover crop
          const scale = Math.max(maxWidth / img.width, maxHeight / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          const x = (maxWidth - w) / 2;
          const y = (maxHeight - h) / 2;

          ctx.clearRect(0, 0, maxWidth, maxHeight);
          ctx.drawImage(img, x, y, w, h);

          try {
            const webpUrl = canvas.toDataURL('image/webp', quality);
            if (webpUrl && webpUrl.startsWith('data:image/webp')) {
              return resolve(webpUrl);
            }
          } catch (err) {}

          // Fallback to jpeg
          resolve(canvas.toDataURL('image/jpeg', quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

class LireaAvatarManager {
  constructor() {
    this.modalEl = null;
    this.selectedAvatarSrc = DEFAULT_AVATAR;
    this.selectedMode = 'presets'; // 'presets' | 'monogram' | 'upload' | 'url'
    this.activeUser = null;
    this.isLoginOnboarding = false;
    this.activePalette = MONOGRAM_PALETTES[0];
    this.initialized = false;
  }

  init() {
    if (this.initialized || typeof document === 'undefined') return;
    this.initialized = true;

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.bindEvents());
    } else {
      this.bindEvents();
    }
  }

  getCurrentUser() {
    let u = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser)
      || (typeof window !== 'undefined' && window.currentUser)
      || null;

    if (!u && typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem('lirea_active_google_account_v1')
          || localStorage.getItem('lirea_google_user_v1')
          || localStorage.getItem('lirea_user');
        if (stored) u = JSON.parse(stored);
      } catch (e) {}
    }

    if (!u) {
      u = {
        id: 'guest_reader',
        name: 'Reader',
        email: 'reader@lirea.local',
        picture: DEFAULT_AVATAR
      };
    }
    return u;
  }

  bindEvents() {
    this.modalEl = document.getElementById('lirea-avatar-modal');
    if (!this.modalEl) return;

    this.renderPresetsGrid();

    // Close button & backdrop
    const closeBtn = document.getElementById('lirea-avatar-close-btn');
    const backdrop = document.getElementById('lirea-avatar-backdrop');
    const skipBtn = document.getElementById('lirea-avatar-skip-btn');
    const saveBtn = document.getElementById('lirea-avatar-save-btn');

    if (closeBtn) closeBtn.addEventListener('click', () => this.close());
    if (backdrop) backdrop.addEventListener('click', () => this.close());
    if (skipBtn) skipBtn.addEventListener('click', () => this.handleSkip());
    if (saveBtn) saveBtn.addEventListener('click', () => this.handleSave());

    // Global Document-level Event Delegation for Navigation and Avatar triggers
    document.addEventListener('click', (e) => {
      // 1. Account Settings Navigation: Opens Settings screen, does NOT open avatar modal
      const settingsTrigger = e.target.closest('#change-avatar-trigger-btn, #account-settings-trigger-btn, [data-nav-mode="profile"]');
      if (settingsTrigger) {
        // Close dropdown popover if open
        const dropdown = document.getElementById('account-dropdown-panel');
        if (dropdown) dropdown.setAttribute('hidden', '');

        if (typeof window.switchNavMode === 'function') {
          e.preventDefault();
          window.switchNavMode('profile');
        }
        return;
      }

      // 2. Avatar Picker Modal Triggers: ONLY when user explicitly clicks "Choose Avatar" on the Profile card
      const avatarTrigger = e.target.closest('#profile-open-avatar-picker-btn, #profile-avatar-overlay-btn, #profile-avatar-trigger-circle, [data-action="open-avatar-picker"]');
      if (avatarTrigger) {
        e.preventDefault();
        e.stopPropagation();

        const active = this.getCurrentUser();
        this.open(active, false);
      }
    });

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modalEl && this.modalEl.style.display !== 'none') {
        this.close();
      }
    });

    // Sync navbar and dropdown avatar on init
    this.refreshAvatarUI();
  }

  renderPresetsGrid() {
    const gridEl = document.getElementById('lirea-avatar-presets-grid');
    if (!gridEl) return;

    gridEl.innerHTML = PRESET_AVATARS.map(av => `
      <button type="button" class="lirea-avatar-preset-card" data-src="${av.src}" data-title="${av.title}" data-subtitle="${av.subtitle}" title="${av.title}">
        <div class="lirea-avatar-preset-circle">
          <img src="${av.src}" alt="${av.title}" loading="lazy">
          <span class="lirea-avatar-check-badge">✓</span>
        </div>
        <span class="lirea-avatar-preset-label">${av.title}</span>
      </button>
    `).join('');

    gridEl.querySelectorAll('.lirea-avatar-preset-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const src = btn.getAttribute('data-src');
        const title = btn.getAttribute('data-title');
        const subtitle = btn.getAttribute('data-subtitle');
        this.selectAvatar(src, title, subtitle, 'presets');
      });
      btn.addEventListener('dblclick', () => {
        this.handleSave();
      });
    });
  }

  selectAvatar(src, title = 'Reader Avatar', subtitle = 'Classic Persona', mode = 'presets') {
    this.selectedAvatarSrc = src;
    this.selectedMode = mode;

    // Update Live Preview Hero
    const previewImg = document.getElementById('lirea-avatar-preview-img');
    const previewTitle = document.getElementById('lirea-avatar-preview-title');
    const previewDesc = document.getElementById('lirea-avatar-preview-desc');

    if (previewImg) {
      previewImg.src = src;
    }
    if (previewTitle) {
      previewTitle.textContent = title;
    }
    if (previewDesc) {
      previewDesc.textContent = subtitle;
    }

    // Highlight card in grid
    const cards = document.querySelectorAll('.lirea-avatar-preset-card');
    cards.forEach(card => {
      const isMatch = card.getAttribute('data-src') === src;
      card.classList.toggle('selected', isMatch);
    });
  }

  open(user = null, isLoginOnboarding = false) {
    this.modalEl = document.getElementById('lirea-avatar-modal');
    if (!this.modalEl) return;

    this.activeUser = user || this.getCurrentUser();
    this.isLoginOnboarding = Boolean(isLoginOnboarding);

    const titleEl = document.getElementById('lirea-avatar-title');
    const subtitleEl = document.getElementById('lirea-avatar-subtitle');
    const badgeEl = document.getElementById('lirea-avatar-badge');
    const skipBtn = document.getElementById('lirea-avatar-skip-btn');
    const saveBtn = document.getElementById('lirea-avatar-save-btn');

    if (badgeEl) badgeEl.textContent = this.isLoginOnboarding ? 'READER ONBOARDING' : 'READER AVATAR';
    if (titleEl) titleEl.textContent = 'Choose Your Avatar';
    if (subtitleEl) subtitleEl.textContent = 'Select your literary avatar and reading persona for your library sanctuary.';
    if (skipBtn) {
      skipBtn.textContent = this.isLoginOnboarding ? 'Skip for now' : 'Cancel';
      skipBtn.style.display = 'inline-flex';
    }
    if (saveBtn) {
      saveBtn.innerHTML = `<span>Save Avatar</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    }

    // Determine current avatar design
    let currentAvatar = (this.activeUser && this.activeUser.picture) || DEFAULT_AVATAR;
    if (typeof currentAvatar === 'string' && (currentAvatar.endsWith('.svg') && !currentAvatar.startsWith('data:'))) {
      currentAvatar = DEFAULT_AVATAR;
    }

    const matchingPreset = PRESET_AVATARS.find(a => a.src === currentAvatar);
    if (matchingPreset) {
      this.selectAvatar(matchingPreset.src, matchingPreset.title, matchingPreset.subtitle, 'presets');
    } else {
      this.selectAvatar(currentAvatar, 'Selected Avatar', 'Classic Persona', 'presets');
    }

    // Close any floating account dropdown popover
    const dropdown = document.getElementById('account-dropdown-panel');
    if (dropdown) dropdown.setAttribute('hidden', '');

    this.modalEl.style.setProperty('display', 'flex', 'important');
    this.modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('avatar-modal-open');
  }

  close() {
    if (!this.modalEl) return;
    this.modalEl.style.setProperty('display', 'none', 'important');
    this.modalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('avatar-modal-open');
  }

  handleSkip() {
    if (this.isLoginOnboarding && this.activeUser && this.activeUser.email) {
      try {
        localStorage.setItem(`lirea_avatar_prompted_${this.activeUser.email}`, 'true');
      } catch (e) {}
    }
    this.close();
  }

  async handleSave() {
    const chosenSrc = this.selectedAvatarSrc || DEFAULT_AVATAR;
    const chosenName = (this.activeUser && this.activeUser.name) || 'Reader';

    await this.applyAvatarToUser(chosenSrc, chosenName);
    this.close();

    if (typeof window !== 'undefined' && typeof window.showGpbToast === 'function') {
      window.showGpbToast('Avatar updated successfully!');
    }
  }

  async applyAvatarToUser(avatarSrc, displayName = 'Reader') {
    let user = this.activeUser || this.getCurrentUser();
    if (!user) {
      user = { id: 'reader_' + Date.now(), email: 'reader@lirea.local', name: displayName };
    }

    user.picture = avatarSrc;
    user.name = displayName;
    user.avatarChosen = true;

    // 1. Persist to browser LocalStorage
    try {
      if (user.email) {
        localStorage.setItem(`lirea_avatar_chosen_${user.email}`, 'true');
        localStorage.setItem(`lirea_avatar_prompted_${user.email}`, 'true');
      }
      localStorage.setItem('lirea_google_user_v1', JSON.stringify(user));
      localStorage.setItem('lirea_active_google_account_v1', JSON.stringify(user));
      localStorage.setItem('lirea_user', JSON.stringify(user));
    } catch (e) {
      console.warn('[AvatarManager] LocalStorage update warning:', e);
    }

    // 2. Persist to host runtime state
    if (typeof window !== 'undefined') {
      window.currentUser = user;
      if (typeof window.__lireaSyncHostUser === 'function') {
        window.__lireaSyncHostUser(user);
      }

      if (window.accountsDb && user.email) {
        const cleanEmail = String(user.email).trim().toLowerCase();
        if (window.accountsDb[cleanEmail]) {
          window.accountsDb[cleanEmail].picture = avatarSrc;
          window.accountsDb[cleanEmail].name = displayName;
          window.accountsDb[cleanEmail].avatarChosen = true;
          try {
            localStorage.setItem('lirea_accounts_db_v1', JSON.stringify(window.accountsDb));
          } catch (e) {}
        }
      }

      if (window.__lireaGoogleAuth) {
        const gAuth = window.__lireaGoogleAuth;
        gAuth.currentUser = user;
        gAuth._saveActiveAccount(user);

        if (Array.isArray(gAuth.rememberedAccounts) && user.email) {
          const cleanEmail = String(user.email).trim().toLowerCase();
          const existingIdx = gAuth.rememberedAccounts.findIndex(
            a => a && a.email && a.email.trim().toLowerCase() === cleanEmail
          );
          if (existingIdx !== -1) {
            gAuth.rememberedAccounts[existingIdx].picture = avatarSrc;
            gAuth.rememberedAccounts[existingIdx].name = displayName;
            gAuth.rememberedAccounts[existingIdx].avatarChosen = true;
            gAuth._saveRememberedAccounts();
          }
        }
      }
    }

    // 3. Persist to Supabase profiles (asynchronously, non-blocking)
    if (supabase && user.id && typeof supabase.from === 'function') {
      try {
        supabase
          .from('profiles')
          .upsert(
            {
              id: user.id,
              avatar_url: avatarSrc,
              display_name: displayName
            },
            { onConflict: 'id' }
          )
          .then(() => {})
          .catch(err => console.warn('[AvatarManager] Supabase profile sync caught:', err));
      } catch (err) {
        console.warn('[AvatarManager] Supabase sync skipped:', err);
      }
    }

    // 4. Update UI DOM Elements
    this.refreshAvatarUI(avatarSrc, displayName);

    if (typeof window !== 'undefined') {
      if (window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.renderSwitcherUI === 'function') {
        window.__lireaGoogleAuth.renderSwitcherUI();
      }
      if (typeof window.renderGoogleAuthUI === 'function') {
        window.renderGoogleAuthUI();
      }
    }
  }

  refreshAvatarUI(avatarSrc = null, displayName = null) {
    const user = this.getCurrentUser();
    const pic = avatarSrc || (user && user.picture) || DEFAULT_AVATAR;
    const name = displayName || (user && user.name) || 'Reader';
    const isAuthed = Boolean(user && user.email && user.email !== 'reader@lirea.local');

    const guestView = document.getElementById('ph-auth-pill-guest');
    const userView = document.getElementById('ph-auth-pill-user');
    const topbarPill = document.getElementById('google-topbar-btn');
    const nameEl = document.getElementById('google-user-name');
    const dropName = document.getElementById('dropdown-user-name');
    const dropEmail = document.getElementById('dropdown-user-email');

    if (topbarPill) {
      topbarPill.classList.toggle('is-authenticated', isAuthed);
    }
    if (guestView) {
      guestView.style.setProperty('display', isAuthed ? 'none' : 'inline-flex', 'important');
    }
    if (userView) {
      userView.style.setProperty('display', isAuthed ? 'inline-flex' : 'none', 'important');
    }
    if (nameEl) {
      nameEl.textContent = (name && name.split(' ')[0]) || name;
    }
    if (dropName) {
      dropName.textContent = name;
    }
    if (dropEmail && user && user.email) {
      dropEmail.textContent = user.email;
    }

    // Navbar Profile Button Avatar
    const topbarImg = document.getElementById('google-topbar-avatar-img');
    const topbarWrap = document.getElementById('google-user-avatar');
    if (topbarImg) {
      topbarImg.src = pic;
      topbarImg.alt = name;
    } else if (topbarWrap) {
      topbarWrap.innerHTML = `<img id="google-topbar-avatar-img" src="${pic}" alt="${name}" class="ph-avatar-img" referrerpolicy="no-referrer">`;
    }

    // Switcher Dropdown Large Avatar
    const dropAvatar = document.getElementById('dropdown-avatar');
    if (dropAvatar) {
      dropAvatar.innerHTML = `<img src="${pic}" alt="${name}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
      dropAvatar.style.background = 'transparent';
    }

    // Profile Settings Screen Avatars & Name
    const profileCardAvatar = document.getElementById('profile-card-avatar-img');
    const profileTopAvatar = document.getElementById('profile-topbar-avatar-preview');
    if (profileCardAvatar) profileCardAvatar.src = pic;
    if (profileTopAvatar) profileTopAvatar.src = pic;
    const profileCardName = document.getElementById('profile-card-user-name');
    if (profileCardName) profileCardName.textContent = name;
  }

  checkLoginOnboarding(user) {
    if (!user || !user.email) return;
    const cleanEmail = String(user.email).trim().toLowerCase();
    if (cleanEmail === 'reader@lirea.local') return;

    try {
      const alreadyChosen = localStorage.getItem(`lirea_avatar_chosen_${cleanEmail}`) === 'true';
      const alreadyPrompted = localStorage.getItem(`lirea_avatar_prompted_${cleanEmail}`) === 'true';

      if (!alreadyChosen && !alreadyPrompted && (!user.picture || user.picture.includes('covers/profile-avatar.svg') || !user.avatarChosen)) {
        setTimeout(() => {
          this.open(user, true);
        }, 600);
      }
    } catch (e) {}
  }
}

export const lireaAvatarManager = new LireaAvatarManager();
lireaAvatarManager.init();

if (typeof window !== 'undefined') {
  window.__lireaAvatarManager = lireaAvatarManager;
  window.openAvatarPickerModal = (user = null, options = {}) => {
    lireaAvatarManager.open(user, Boolean(options && options.isLoginOnboarding));
  };
}
