// ========================================================
// Liréa Books — Command Palette & Quick Search (Ctrl+K / Cmd+K)
// Inspired by Shutabug.com Quick Search Modal Architecture
// ========================================================

export class CommandPalette {
  constructor() {
    this.isOpen = false;
    this.init();
  }

  init() {
    let modal = document.getElementById('lirea-cmdk-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'lirea-cmdk-modal';
      modal.className = 'lirea-cmdk-modal';
      modal.setAttribute('aria-hidden', 'true');
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="lirea-cmdk-backdrop" id="lirea-cmdk-backdrop"></div>
      <div class="lirea-cmdk-card" role="dialog" aria-modal="true" aria-label="Search Catalog">
        <div class="lirea-cmdk-input-bar">
          <svg class="cmdk-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="search" id="lirea-cmdk-input" class="lirea-cmdk-input" placeholder="Search books, authors, genres..." autocomplete="off" />
          <button type="button" class="lirea-cmdk-close-btn" id="lirea-cmdk-close-btn" aria-label="Close search">✕</button>
        </div>

        <!-- Collections / Categories Quick Filter Pills -->
        <div class="lirea-cmdk-collections">
          <span class="lirea-cmdk-kicker">BROWSE COLLECTIONS</span>
          <div class="lirea-cmdk-pills">
            <button type="button" class="lirea-cmdk-pill" data-genre="Philosophy">Philosophy &amp; Stoicism</button>
            <button type="button" class="lirea-cmdk-pill" data-genre="Classics">Classic Literature</button>
            <button type="button" class="lirea-cmdk-pill" data-genre="Psychology">Psychology &amp; Mind</button>
            <button type="button" class="lirea-cmdk-pill" data-genre="Strategy">Strategy &amp; Power</button>
            <button type="button" class="lirea-cmdk-pill" data-genre="Sci-Fi">Sci-Fi &amp; Speculative</button>
          </div>
        </div>

        <!-- Results List -->
        <div class="lirea-cmdk-results" id="lirea-cmdk-results">
          <div class="lirea-cmdk-placeholder">Type to search 350+ masterworks...</div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const backdrop = document.getElementById('lirea-cmdk-backdrop');
    const closeBtn = document.getElementById('lirea-cmdk-close-btn');
    const input = document.getElementById('lirea-cmdk-input');

    const handleClose = () => this.close();
    if (backdrop) backdrop.addEventListener('click', handleClose);
    if (closeBtn) closeBtn.addEventListener('click', handleClose);

    // Global keyboard shortcut: Ctrl+K or Cmd+K
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        this.toggle();
      }
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Hook existing search triggers
    document.querySelectorAll('.header-search-btn, #header-search-trigger, [data-search-trigger]').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        this.open();
      });
    });

    // Real-time search filter
    if (input) {
      input.addEventListener('input', () => {
        this.handleSearch(input.value.trim());
      });
    }

    // Genre pill clicks
    document.querySelectorAll('.lirea-cmdk-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const genre = pill.getAttribute('data-genre');
        if (input) {
          input.value = genre;
          this.handleSearch(genre);
        }
      });
    });
  }

  handleSearch(query) {
    const resultsContainer = document.getElementById('lirea-cmdk-results');
    if (!resultsContainer) return;

    if (!query) {
      resultsContainer.innerHTML = '<div class="lirea-cmdk-placeholder">Type to search 350+ masterworks...</div>';
      return;
    }

    const books = (window.realBooksCatalog && Array.isArray(window.realBooksCatalog)) 
      ? window.realBooksCatalog 
      : (window.__lirea3DCarousel ? window.__lirea3DCarousel.books : []);

    const q = query.toLowerCase();
    const matches = books.filter(b => 
      (b.title && b.title.toLowerCase().includes(q)) ||
      (b.author && b.author.toLowerCase().includes(q)) ||
      (b.category && b.category.toLowerCase().includes(q))
    ).slice(0, 8);

    if (matches.length === 0) {
      resultsContainer.innerHTML = `<div class="lirea-cmdk-no-results">No editions found matching "<strong>${query}</strong>"</div>`;
      return;
    }

    resultsContainer.innerHTML = matches.map(b => `
      <div class="lirea-cmdk-item" data-book-id="${b.slug || b.id}" tabindex="0" role="button">
        <img src="${b.coverUrl || b.cover || '/covers/book-focus-architecture.jpg'}" alt="" class="lirea-cmdk-item-cover" />
        <div class="lirea-cmdk-item-info">
          <div class="lirea-cmdk-item-title">${b.title}</div>
          <div class="lirea-cmdk-item-meta">${b.author} &bull; ${b.category || b.tierLabel || 'Sanctuary Edition'}</div>
        </div>
        <div class="lirea-cmdk-item-price">${b.price || (b.tier === 'free' ? 'FREE' : '₹149')}</div>
      </div>
    `).join('');

    resultsContainer.querySelectorAll('.lirea-cmdk-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = item.getAttribute('data-book-id');
        const book = matches.find(b => (b.slug || b.id) === id);
        this.close();
        if (book && typeof window.__lireaOpenSlideOverPDP === 'function') {
          window.__lireaOpenSlideOverPDP(book);
        } else {
          window.location.href = `/book.html?id=${encodeURIComponent(id)}`;
        }
      });
    });
  }

  open() {
    this.isOpen = true;
    const modal = document.getElementById('lirea-cmdk-modal');
    const input = document.getElementById('lirea-cmdk-input');
    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }
    if (input) {
      setTimeout(() => input.focus(), 80);
    }
  }

  close() {
    this.isOpen = false;
    const modal = document.getElementById('lirea-cmdk-modal');
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }
}

export function initCommandPalette() {
  if (typeof window !== 'undefined') {
    const cmdk = new CommandPalette();
    window.__lireaCommandPalette = cmdk;
  }
}
