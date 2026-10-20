/**
 * Liréa Books — Reader Avatar Picker & Profile Onboarding System
 * 
 * Features:
 * 1. Prompts the user on login / first session when an avatar is not yet chosen.
 * 2. Provides 8 curated literary vector avatars matching the editorial aesthetic.
 * 3. Supports custom photo uploads (FileReader -> Base64) and direct image URLs.
 * 4. Displays real-time live preview before confirmation.
 * 5. Persists chosen avatar across `currentUser`, `accountsDb`, `localStorage`,
 *    `lirea_active_google_account_v1`, `lirea_google_accounts_v1`, and Supabase `public.profiles`.
 * 6. Immediately updates the floating navbar profile avatar and account switcher dropdown.
 */

import { supabase } from '../lib/supabase.js';

export const PRESET_AVATARS = [
  {
    id: 'avatar-scholar',
    title: 'The Scholar',
    subtitle: 'Classic Wisdom & Quill',
    src: 'assets/avatars/avatar-scholar.svg'
  },
  {
    id: 'avatar-bookworm',
    title: 'Cozy Bookworm',
    subtitle: 'Warm Brew & Good Reads',
    src: 'assets/avatars/avatar-bookworm.svg'
  },
  {
    id: 'avatar-nocturnal',
    title: 'Midnight Reader',
    subtitle: 'Moonlit Night Owls',
    src: 'assets/avatars/avatar-nocturnal.svg'
  },
  {
    id: 'avatar-philosopher',
    title: 'The Philosopher',
    subtitle: 'Stoic Marble & Laurel',
    src: 'assets/avatars/avatar-philosopher.svg'
  },
  {
    id: 'avatar-zen',
    title: 'Zen Reader',
    subtitle: 'Botanic Harmony & Sakura',
    src: 'assets/avatars/avatar-zen.svg'
  },
  {
    id: 'avatar-arcane',
    title: 'Arcane Mage',
    subtitle: 'Spellbound Grimoire & Lore',
    src: 'assets/avatars/avatar-arcane.svg'
  },
  {
    id: 'avatar-manga',
    title: 'Manga Hero',
    subtitle: 'Epic Shonen Spirit',
    src: 'assets/avatars/avatar-manga.svg'
  },
  {
    id: 'avatar-explorer',
    title: 'The Explorer',
    subtitle: 'Compass & Cartography',
    src: 'assets/avatars/avatar-explorer.svg'
  }
];

export const DEFAULT_AVATAR = 'assets/avatars/avatar-scholar.svg';

class LireaAvatarManager {
  constructor() {
    this.modalEl = null;
    this.selectedAvatarSrc = DEFAULT_AVATAR;
    this.activeUser = null;
    this.isLoginOnboarding = false;
    this.initialized = false;
  }

  init() {
    if (this.initialized || typeof document === 'undefined') return;
    this.initialized = true;

    // Wait until DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.bindEvents());
    } else {
      this.bindEvents();
    }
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

    // Tabs toggle (Presets vs Custom)
    const tabs = this.modalEl.querySelectorAll('.lirea-avatar-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        tabs.forEach(t => t.classList.toggle('active', t === tab));
        const presetsPane = document.getElementById('lirea-avatar-presets-pane');
        const customPane = document.getElementById('lirea-avatar-custom-pane');
        if (presetsPane) presetsPane.style.display = targetTab === 'presets' ? 'block' : 'none';
        if (customPane) customPane.style.display = targetTab === 'custom' ? 'block' : 'none';
      });
    });

    // File Upload Handler
    const fileInput = document.getElementById('lirea-avatar-file-input');
    const dropzone = document.getElementById('lirea-avatar-dropzone');
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-hover');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('drag-hover'));
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-hover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          this.handleFileSelected(e.dataTransfer.files[0]);
        }
      });
      fileInput.addEventListener('change', () => {
        if (fileInput.files && fileInput.files[0]) {
          this.handleFileSelected(fileInput.files[0]);
        }
      });
    }

    // Direct Image URL Handler
    const urlInput = document.getElementById('lirea-avatar-url-input');
    const applyUrlBtn = document.getElementById('lirea-avatar-apply-url-btn');
    if (applyUrlBtn && urlInput) {
      applyUrlBtn.addEventListener('click', () => {
        const url = urlInput.value.trim();
        if (url) {
          this.selectAvatar(url, 'Custom Photo URL', 'Direct Web Image');
        }
      });
    }

    // Hook change avatar buttons in profile dropdown
    const changeBadgeBtn = document.getElementById('dropdown-avatar-edit-badge');
    const changeTextBtn = document.getElementById('change-avatar-trigger-btn');
    if (changeBadgeBtn) {
      changeBadgeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const active = this.getCurrentUser();
        this.open(active, false);
      });
    }
    if (changeTextBtn) {
      changeTextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const active = this.getCurrentUser();
        this.open(active, false);
      });
    }

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modalEl && this.modalEl.style.display !== 'none') {
        this.close();
      }
    });

    // Sync navbar and dropdown avatar on init
    this.refreshAvatarUI();
  }

  getCurrentUser() {
    return (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser)
      || (typeof window !== 'undefined' && window.currentUser)
      || null;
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
        this.selectAvatar(src, title, subtitle);
      });
    });
  }

  selectAvatar(src, title = 'Reader Avatar', subtitle = 'Custom Avatar') {
    this.selectedAvatarSrc = src;

    // Update Live Preview Hero
    const previewImg = document.getElementById('lirea-avatar-preview-img');
    const previewTitle = document.getElementById('lirea-avatar-preview-title');
    const previewDesc = document.getElementById('lirea-avatar-preview-desc');

    if (previewImg) previewImg.src = src;
    if (previewTitle) previewTitle.textContent = title;
    if (previewDesc) previewDesc.textContent = subtitle;

    // Update active highlight in presets grid
    const cards = document.querySelectorAll('.lirea-avatar-preset-card');
    cards.forEach(card => {
      const isMatch = card.getAttribute('data-src') === src;
      card.classList.toggle('selected', isMatch);
    });
  }

  handleFileSelected(file) {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, SVG, or WEBP).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      alert('Image size exceeds 2.5MB. Please choose a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      this.selectAvatar(dataUrl, 'Custom Upload', file.name);
    };
    reader.readAsDataURL(file);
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

    if (this.isLoginOnboarding) {
      if (badgeEl) badgeEl.textContent = 'READER ONBOARDING';
      if (titleEl) titleEl.textContent = 'Choose Your Reader Avatar';
      if (subtitleEl) subtitleEl.textContent = 'Select your literary identity for your private bookshelf and reading sessions.';
      if (skipBtn) {
        skipBtn.textContent = 'Skip for now';
        skipBtn.style.display = 'inline-flex';
      }
      if (saveBtn) {
        saveBtn.innerHTML = `<span>Save &amp; Enter Library</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
      }
    } else {
      if (badgeEl) badgeEl.textContent = 'PROFILE CUSTOMIZATION';
      if (titleEl) titleEl.textContent = 'Personalize Your Avatar';
      if (subtitleEl) subtitleEl.textContent = 'Update your profile avatar across your bookshelf, reading progress, and devices.';
      if (skipBtn) {
        skipBtn.textContent = 'Cancel';
        skipBtn.style.display = 'inline-flex';
      }
      if (saveBtn) {
        saveBtn.innerHTML = `<span>Save Avatar</span> <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
      }
    }

    // Determine currently active avatar
    const currentAvatar = (this.activeUser && this.activeUser.picture) || DEFAULT_AVATAR;
    const matchingPreset = PRESET_AVATARS.find(a => a.src === currentAvatar);
    if (matchingPreset) {
      this.selectAvatar(matchingPreset.src, matchingPreset.title, matchingPreset.subtitle);
    } else {
      this.selectAvatar(currentAvatar, 'Active Profile Avatar', 'Current Avatar');
    }

    this.modalEl.style.display = 'flex';
    this.modalEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('avatar-modal-open');
  }

  close() {
    if (!this.modalEl) return;
    this.modalEl.style.display = 'none';
    this.modalEl.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('avatar-modal-open');
  }

  handleSkip() {
    if (this.isLoginOnboarding && this.activeUser && this.activeUser.email) {
      // Mark as prompted so we don't annoy them repeatedly on every reload
      try {
        localStorage.setItem(`lirea_avatar_prompted_${this.activeUser.email}`, 'true');
      } catch (e) {}
    }
    this.close();
  }

  async handleSave() {
    const chosenSrc = this.selectedAvatarSrc || DEFAULT_AVATAR;
    await this.applyAvatarToUser(chosenSrc);
    this.close();

    if (typeof window !== 'undefined' && typeof window.showGpbToast === 'function') {
      window.showGpbToast('Avatar updated successfully!');
    }
  }

  async applyAvatarToUser(avatarSrc) {
    const user = this.activeUser || this.getCurrentUser();
    if (!user) return;

    user.picture = avatarSrc;
    user.avatarChosen = true;

    // 1. Mark in localStorage so onboarding doesn't re-trigger and state persists
    try {
      if (user.email) {
        localStorage.setItem(`lirea_avatar_chosen_${user.email}`, 'true');
        localStorage.setItem(`lirea_avatar_prompted_${user.email}`, 'true');
      }
      localStorage.setItem('lirea_google_user_v1', JSON.stringify(user));
      localStorage.setItem('lirea_active_google_account_v1', JSON.stringify(user));
      localStorage.setItem('lirea_user', JSON.stringify(user));
    } catch (e) {}

    // 2. Persist to host app.js currentUser & accountsDb via host bridge
    if (typeof window !== 'undefined') {
      if (typeof window.__lireaSyncHostUser === 'function') {
        window.__lireaSyncHostUser(user);
      }
      if (window.currentUser) {
        window.currentUser.picture = avatarSrc;
        window.currentUser.avatarChosen = true;
      }

      if (window.accountsDb && user.email) {
        const cleanEmail = String(user.email).trim().toLowerCase();
        if (window.accountsDb[cleanEmail]) {
          window.accountsDb[cleanEmail].picture = avatarSrc;
          window.accountsDb[cleanEmail].avatarChosen = true;
          try {
            localStorage.setItem('lirea_accounts_db_v1', JSON.stringify(window.accountsDb));
          } catch (e) {}
        }
      }
    }

    // 3. Persist to LireaGoogleAuthManager
    if (typeof window !== 'undefined' && window.__lireaGoogleAuth) {
      const gAuth = window.__lireaGoogleAuth;
      if (gAuth.currentUser) {
        gAuth.currentUser.picture = avatarSrc;
        gAuth.currentUser.avatarChosen = true;
        gAuth._saveActiveAccount(gAuth.currentUser);
      }

      // Update in remembered accounts
      if (Array.isArray(gAuth.rememberedAccounts) && user.email) {
        const cleanEmail = String(user.email).trim().toLowerCase();
        const existingIdx = gAuth.rememberedAccounts.findIndex(
          a => a && a.email && a.email.trim().toLowerCase() === cleanEmail
        );
        if (existingIdx !== -1) {
          gAuth.rememberedAccounts[existingIdx].picture = avatarSrc;
          gAuth.rememberedAccounts[existingIdx].avatarChosen = true;
          gAuth._saveRememberedAccounts();
        }
      }

      // Trigger switcher re-render
      gAuth.renderSwitcherUI();
    }

    // 4. Update Supabase Profile row if available
    if (supabase && user.id && typeof supabase.from === 'function') {
      try {
        await supabase
          .from('profiles')
          .upsert(
            {
              id: user.id,
              avatar_url: avatarSrc,
              display_name: user.name || (user.email ? user.email.split('@')[0] : 'Reader')
            },
            { onConflict: 'id' }
          );
      } catch (err) {
        console.warn('[AvatarManager] Supabase profile sync failed:', err);
      }
    }

    // 5. Update DOM UI elements directly
    this.refreshAvatarUI(avatarSrc);
  }

  refreshAvatarUI(avatarSrc = null) {
    const user = this.getCurrentUser();
    const pic = avatarSrc || (user && user.picture) || DEFAULT_AVATAR;
    const isAuthed = Boolean(user && user.email && user.email !== 'reader@lirea.local');

    const guestView = document.getElementById('ph-auth-pill-guest');
    const userView = document.getElementById('ph-auth-pill-user');
    const topbarPill = document.getElementById('google-topbar-btn');
    const nameEl = document.getElementById('google-user-name');

    if (topbarPill) {
      topbarPill.classList.toggle('is-authenticated', isAuthed);
    }
    if (guestView) guestView.style.display = isAuthed ? 'none' : 'inline-flex';
    if (userView) userView.style.display = isAuthed ? 'inline-flex' : 'none';
    if (nameEl && user) {
      nameEl.textContent = (user.name && user.name.split(' ')[0]) || user.name || 'Reader';
    }

    // Navbar Profile Button Avatar
    const topbarImg = document.getElementById('google-topbar-avatar-img');
    const topbarWrap = document.getElementById('google-user-avatar');
    if (topbarImg) {
      topbarImg.src = pic;
      topbarImg.alt = (user && user.name) || 'User Profile';
    } else if (topbarWrap) {
      topbarWrap.innerHTML = `<img id="google-topbar-avatar-img" src="${pic}" alt="${(user && user.name) || 'User Profile'}" class="ph-avatar-img" referrerpolicy="no-referrer">`;
    }

    // Switcher Dropdown Large Avatar
    const dropAvatar = document.getElementById('dropdown-avatar');
    if (dropAvatar) {
      dropAvatar.innerHTML = `<img src="${pic}" alt="${(user && user.name) || 'Profile'}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
      dropAvatar.style.background = 'transparent';
    }
  }

  /**
   * Evaluates whether an onboarding avatar prompt should trigger for this user upon login.
   */
  checkLoginOnboarding(user) {
    if (!user || !user.email) return;
    const cleanEmail = String(user.email).trim().toLowerCase();
    if (cleanEmail === 'reader@lirea.local') return;

    try {
      const alreadyChosen = localStorage.getItem(`lirea_avatar_chosen_${cleanEmail}`) === 'true';
      const alreadyPrompted = localStorage.getItem(`lirea_avatar_prompted_${cleanEmail}`) === 'true';

      // If user has not chosen an avatar yet and has not been prompted in this session, trigger modal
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
    lireaAvatarManager.open(user, Boolean(options.isLoginOnboarding));
  };
}
