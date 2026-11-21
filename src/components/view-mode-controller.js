// ========================================================
// Liréa Books — Unified View Switcher Controller
// Inspired by Shutabug.com Gallery/List Toggle Architecture
// Modes: 'rotunda' (3D Library Room) | 'shelves' (Store Grid) | 'list' (Museum Editorial List)
// ========================================================

const STORAGE_KEY = 'lirea_preferred_view';

export class ViewModeController {
  constructor() {
    this.currentMode = this.getInitialMode();
    this.init();
  }

  getInitialMode() {
    // If user previously selected a preference, honor it
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && ['rotunda', 'shelves', 'list'].includes(saved)) {
      return saved;
    }
    // Mobile devices default to 'shelves' or 'list' for peak performance
    if (window.innerWidth <= 768) {
      return 'shelves';
    }
    // Desktop defaults to immersive 'rotunda'
    return 'rotunda';
  }

  init() {
    this.applyMode(this.currentMode, false);
    this.renderPillControl();
    this.bindEvents();
  }

  renderPillControl() {
    // Locate or create container in header / top bar
    let container = document.getElementById('lirea-view-switcher-wrap');
    if (!container) {
      container = document.createElement('div');
      container.id = 'lirea-view-switcher-wrap';
      container.className = 'lirea-view-switcher-wrap';

      // Insert near top right header actions or hero controls
      const headerActions = document.querySelector('.header-actions, .lirea-top-actions, header .right-actions');
      if (headerActions) {
        headerActions.insertBefore(container, headerActions.firstChild);
      } else {
        const topHeader = document.querySelector('header');
        if (topHeader) {
          topHeader.appendChild(container);
        }
      }
    }

    container.innerHTML = `
      <div class="lirea-view-toggle-pill" role="radiogroup" aria-label="Storefront View Mode">
        <button type="button" class="lirea-view-btn ${this.currentMode === 'rotunda' ? 'active' : ''}" data-view-target="rotunda" aria-checked="${this.currentMode === 'rotunda'}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          <span>ROTUNDA</span>
        </button>
        <button type="button" class="lirea-view-btn ${this.currentMode === 'shelves' ? 'active' : ''}" data-view-target="shelves" aria-checked="${this.currentMode === 'shelves'}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
          <span>SHELVES</span>
        </button>
        <button type="button" class="lirea-view-btn ${this.currentMode === 'list' ? 'active' : ''}" data-view-target="list" aria-checked="${this.currentMode === 'list'}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          <span>LIST</span>
        </button>
      </div>
    `;
  }

  bindEvents() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view-target]');
      if (btn) {
        e.preventDefault();
        const targetMode = btn.getAttribute('data-view-target');
        this.setMode(targetMode);
      }
    });

    // Keyboard shortcut: Alt+V cycles views
    window.addEventListener('keydown', (e) => {
      if (e.altKey && (e.key === 'v' || e.key === 'V')) {
        e.preventDefault();
        const modes = ['rotunda', 'shelves', 'list'];
        const nextIdx = (modes.indexOf(this.currentMode) + 1) % modes.length;
        this.setMode(modes[nextIdx]);
      }
    });
  }

  setMode(mode) {
    if (!['rotunda', 'shelves', 'list'].includes(mode)) return;
    this.currentMode = mode;
    localStorage.setItem(STORAGE_KEY, mode);
    this.applyMode(mode, true);
    this.updatePillUI();
  }

  updatePillUI() {
    document.querySelectorAll('[data-view-target]').forEach(btn => {
      const isTarget = btn.getAttribute('data-view-target') === this.currentMode;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-checked', isTarget ? 'true' : 'false');
    });
  }

  applyMode(mode, animate = true) {
    document.documentElement.setAttribute('data-view-mode', mode);

    const rotundaSection = document.querySelector('.lirea-desktop-hero-16-9');
    const shelvesSection = document.getElementById('lirea-ecommerce-store');
    const listSection = document.getElementById('lirea-museum-list-view');

    if (mode === 'rotunda') {
      if (rotundaSection) {
        rotundaSection.style.display = 'block';
        rotundaSection.scrollIntoView({ behavior: animate ? 'smooth' : 'auto' });
      }
      if (shelvesSection) shelvesSection.style.display = 'block';
      if (listSection) listSection.style.display = 'none';

      // Wake up / resize 3D carousel
      if (window.__lirea3DCarousel && typeof window.__lirea3DCarousel.onResize === 'function') {
        setTimeout(() => window.__lirea3DCarousel.onResize(), 100);
      }
    } else if (mode === 'shelves') {
      if (rotundaSection) rotundaSection.style.display = 'none';
      if (shelvesSection) {
        shelvesSection.style.display = 'block';
        shelvesSection.scrollIntoView({ behavior: animate ? 'smooth' : 'auto' });
      }
      if (listSection) listSection.style.display = 'none';
    } else if (mode === 'list') {
      if (rotundaSection) rotundaSection.style.display = 'none';
      if (shelvesSection) shelvesSection.style.display = 'none';
      if (listSection) {
        listSection.style.display = 'block';
        listSection.scrollIntoView({ behavior: animate ? 'smooth' : 'auto' });
        // Lazy-render list items if needed
        if (typeof window.__lireaRenderMuseumList === 'function') {
          window.__lireaRenderMuseumList();
        }
      }
    }

    // Dispatch event for other controllers
    window.dispatchEvent(new CustomEvent('lirea-view-mode-changed', { detail: { mode } }));
  }
}

export function initViewModeController() {
  if (typeof window !== 'undefined') {
    window.__lireaViewModeController = new ViewModeController();
  }
}
