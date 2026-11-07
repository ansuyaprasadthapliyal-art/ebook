/**
 * Liréa Books — Mobile Sanctuary App Component (2.0)
 * Modern Apple Books & Google Play Books mobile bookstore experience.
 * Powered by live dynamic catalogs (Free Masterworks & Premier Paid Editions).
 * Strictly scoped to mobile viewports (<= 767px).
 */

export class MobileApp {
  constructor() {
    this.container = document.getElementById('lirea-mobile-app');
    if (!this.container) return;

    this.activeTab = 'home';
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.wishlist = [];
    try {
      this.wishlist = JSON.parse(localStorage.getItem('lirea_saved_library') || localStorage.getItem('lirea_wishlist_v1') || '[]');
    } catch (_) {}

    this.init();
  }

  init() {
    this.render();
    this.bindEvents();
    this.initLazyCovers();
    this.updateUserGreeting();
    this.updateCartBadge();

    // Sync catalogs if loaded asynchronously or deferred, but ONLY re-render if book count actually increased
    let lastBookCount = this.getAllBooks().length;
    const syncCatalogs = () => {
      const all = this.getAllBooks();
      if (all.length > lastBookCount) {
        lastBookCount = all.length;
        this.render();
        this.bindEvents();
        this.updateUserGreeting();
        this.updateCartBadge();
      }
    };

    window.addEventListener('load', syncCatalogs, { once: true });
    setTimeout(syncCatalogs, 400);
  }

  getAllBooks() {
    const books = [];
    const seen = new Set();

    const add = (b, defaultTier) => {
      if (!b || !b.id || seen.has(b.id)) return;
      seen.add(b.id);

      const isFree = (b.tier === 'free' || b.price === 'FREE' || b.isPaid === false) && b.id !== 'book-focus-architecture' && b.id !== 'bestseller-76';
      const tier = isFree ? 'free' : 'paid';

      let priceStr = 'FREE';
      if (!isFree) {
        if (typeof b.price === 'number') {
          priceStr = '₹' + b.price;
        } else if (typeof b.price === 'string' && b.price.startsWith('₹')) {
          priceStr = b.price.split('.')[0];
        } else if (b.id === 'book-focus-architecture') {
          priceStr = '₹399';
        } else {
          priceStr = '₹149';
        }
      }

      let cover = b.coverUrl || b.cover || '/logo-seal.svg?v=3';
      if (b.id === 'book-focus-architecture') cover = '/covers/the-attention-advantage.jpg';
      if (b.id === 'bestseller-76') cover = '/covers/meditations_master_edition.jpg';
      if (cover.includes('book-free-21.jpg')) cover = '/covers/meditations_master_edition.jpg';
      if (!cover.startsWith('/') && !cover.startsWith('http')) cover = '/' + cover;

      const title = b.title || 'Untitled Book';
      let author = b.cleanAuthor || b.author || 'Author';
      author = author.replace(/\s*\(\d+.*?\)$/, '');

      const category = b.genreLabel || b.category || 'Classics';
      const badge = b.rankBadge || b.badge || (isFree ? 'Free Classic' : 'Bestseller');

      books.push({
        id: b.id,
        title: title,
        author: author,
        category: category,
        cover: cover,
        rating: parseFloat(b.rating) || 4.9,
        pages: b.pages || 240,
        tier: tier,
        price: priceStr,
        badge: badge,
        desc: b.desc || b.subtitle || (title + ' by ' + author)
      });
    };

    // 1. Founder Masterpiece
    add({
      id: 'book-focus-architecture',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      category: 'Productivity',
      cover: '/covers/the-attention-advantage.jpg',
      rating: 5.0,
      tier: 'paid',
      price: 399,
      badge: '★ #1 Founder Masterpiece',
      desc: 'Reclaim your focus, master your biological prime time, and build cognitive sovereignty.'
    }, 'paid');

    // 2. Global Catalogs
    if (typeof window !== 'undefined') {
      if (window.PAID_BOOKS_CATALOG && Array.isArray(window.PAID_BOOKS_CATALOG)) {
        window.PAID_BOOKS_CATALOG.forEach(b => add(b, 'paid'));
      }
      if (window.FREE_BOOKS_CATALOG && Array.isArray(window.FREE_BOOKS_CATALOG)) {
        window.FREE_BOOKS_CATALOG.forEach(b => add(b, 'free'));
      }
      if (window.BESTSELLER_100_BOOKS && Array.isArray(window.BESTSELLER_100_BOOKS)) {
        window.BESTSELLER_100_BOOKS.forEach(b => add(b, b.tier || 'paid'));
      }
      if (window.TRENDING_100_BOOKS && Array.isArray(window.TRENDING_100_BOOKS)) {
        window.TRENDING_100_BOOKS.forEach(b => add(b, 'free'));
      }
      if (window.NEW_100_BESTSELLERS_CATALOG && Array.isArray(window.NEW_100_BESTSELLERS_CATALOG)) {
        window.NEW_100_BESTSELLERS_CATALOG.forEach(b => add(b, 'paid'));
      }
      if (window.ILLUSTRATED_100_BOOKS && Array.isArray(window.ILLUSTRATED_100_BOOKS)) {
        window.ILLUSTRATED_100_BOOKS.forEach(b => add(b, 'free'));
      }
    }

    return books;
  }

  getFreeBooks() {
    return this.getAllBooks().filter(b => b.tier === 'free');
  }

  getPaidBooks() {
    return this.getAllBooks().filter(b => b.tier === 'paid');
  }

  getShelves() {
    return [
      { id: 'deals', title: '🔥 Best Deals & Bestsellers', subtitle: 'Premier editions up to 70% off • Live checkout', cat: 'deals' },
      { id: 'free', title: '🌿 100% Free Masterworks', subtitle: 'Complete unabridged classics • Instant reading', cat: 'free' },
      { id: 'psychology', title: '🧠 Psychology & Mindset', subtitle: 'Cognitive sovereignty, focus & self-mastery', cat: 'psychology' },
      { id: 'philosophy', title: '📜 Philosophy & Stoic Wisdom', subtitle: 'Timeless treatises from Aurelius to Seneca', cat: 'philosophy' },
      { id: 'classics', title: '🏛️ World Literature & Classics', subtitle: 'Epic novels and literary masterpieces', cat: 'classics' },
      { id: 'strategy', title: '⚔️ Strategy & Power', subtitle: 'Leadership, military tactics & game theory', cat: 'strategy' },
      { id: 'scifi', title: '🌌 Sci-Fi & Speculative', subtitle: 'Cosmic odysseys, time travel & dystopias', cat: 'scifi' },
      { id: 'mystery', title: '🕵️ Mystery & Detective Noir', subtitle: 'Sherlock Holmes, Gothic mysteries & thrillers', cat: 'mystery' }
    ];
  }

  getBooksByCategory(catKey) {
    const all = this.getAllBooks();
    if (catKey === 'all') return all;
    if (catKey === 'free') return all.filter(b => b.tier === 'free');
    if (catKey === 'deals' || catKey === 'bestseller') {
      return all.filter(b => b.tier === 'paid' || /deal|bestseller/i.test(b.badge) || b.id.startsWith('bestseller-'));
    }

    return all.filter(b => {
      const text = ((b.category || '') + ' ' + (b.title || '') + ' ' + (b.desc || '')).toLowerCase();
      if (catKey === 'psychology') return /psycholog|mindset|focus|habit|brain|self-help|wealth|behavio|think and grow/i.test(text);
      if (catKey === 'philosophy') return /philosoph|stoic|wisdom|ethics|aurelius|seneca|nietzsche|plato|spinoza|epictetus/i.test(text);
      if (catKey === 'classics') return /classic|literat|fiction|drama|novel|epic|giants|dumas|tolstoy|dostoevsky|gatsby|monte cristo/i.test(text);
      if (catKey === 'strategy') return /strategy|power|war|tactic|military|leadership|geopolitic|sun tzu|machiavelli/i.test(text);
      if (catKey === 'scifi') return /sci-fi|science fiction|speculative|cosmic|space|time machine|wells|verne|frankenstein/i.test(text);
      if (catKey === 'mystery') return /mystery|thriller|noir|detective|holmes|crime|horror|gothic|jekyll|poe/i.test(text);
      return text.includes(catKey.toLowerCase());
    });
  }

  updateUserGreeting() {
    let name = 'Reader';
    let fullName = 'Guest Reader';
    let email = 'Sign in to sync your library across devices';
    let avatarUrl = '/assets/avatar-02-DVQcWAAk.png';
    let isAuthenticated = false;

    try {
      const active = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
      if (active) {
        const user = JSON.parse(active);
        if (user.name) {
          name = user.name.split(' ')[0] || user.name;
          fullName = user.name;
        }
        if (user.email) email = user.email;
        if (user.picture) avatarUrl = user.picture;
        isAuthenticated = true;
      }
    } catch (_) {}

    const nameEl = document.getElementById('lma-greeting-name');
    const avatarEl = document.getElementById('lma-header-avatar-img');
    const profNameEl = document.getElementById('lma-profile-full-name');
    const profEmailEl = document.getElementById('lma-profile-email');
    const profAvatarEl = document.getElementById('lma-profile-avatar-large');
    const authBtn = document.getElementById('lma-profile-auth-action-btn');

    if (nameEl) nameEl.textContent = name;
    if (avatarEl) avatarEl.src = avatarUrl;
    if (profNameEl) profNameEl.textContent = fullName;
    if (profEmailEl) profEmailEl.textContent = email;
    if (profAvatarEl) profAvatarEl.src = avatarUrl;
    if (authBtn) {
      if (isAuthenticated) {
        authBtn.textContent = 'Switch or Manage Account';
        authBtn.style.background = 'rgba(255, 255, 255, 0.08)';
        authBtn.style.color = '#c9d1d9';
      } else {
        authBtn.textContent = 'Sign In with Google';
        authBtn.style.background = 'var(--primary)';
        authBtn.style.color = '#ffffff';
      }
    }
  }

  updateCartBadge() {
    let count = 0;
    try {
      const cart = JSON.parse(localStorage.getItem('lirea_cart') || '[]');
      count = Array.isArray(cart) ? cart.length : 0;
    } catch (_) {}

    const badge = document.getElementById('lma-cart-badge-count');
    if (badge) {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    }
  }

  render() {
    const allBooks = this.getAllBooks();
    const freeBooks = this.getFreeBooks();
    const paidBooks = this.getPaidBooks();

    this.container.innerHTML = `
      <!-- Fixed Glassmorphic Mobile Header -->
      <header class="lma-navbar">
        <a href="/" class="lma-brand">
          <img src="/logo-seal.svg?v=3" alt="Liréa Books" class="lma-brand-logo" />
          <span class="lma-brand-title">Liréa Books</span>
        </a>

        <div class="lma-navbar-actions">
          <button type="button" class="lma-icon-btn" id="lma-nav-search-trigger" aria-label="Search Catalog">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          <button type="button" class="lma-icon-btn" id="lma-nav-cart-trigger" aria-label="Open Cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            <span class="lma-badge-count" id="lma-cart-badge-count" style="display:none;">0</span>
          </button>

          <button type="button" class="lma-avatar-btn" id="lma-nav-profile-trigger" aria-label="Account">
            <img src="/assets/avatar-02-DVQcWAAk.png" alt="Profile" id="lma-header-avatar-img" class="lma-avatar-img" />
          </button>
        </div>
      </header>

      <!-- ================= SCREEN 1: HOME ================= -->
      <div id="lma-screen-home" class="lma-screen ${this.activeTab === 'home' ? 'active' : ''}">
        
        <!-- Welcome Greeting -->
        <div class="lma-hero-greeting-box">
          <p class="lma-kicker">Digital Sanctuary &bull; Verified Editions</p>
          <h1 class="lma-headline">Good day, <span id="lma-greeting-name">Reader</span></h1>
        </div>

        <!-- Search Quick Pill -->
        <div class="lma-search-pill-bar" id="lma-home-search-pill" role="button" tabindex="0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span>Search titles, authors, philosophy, or classics...</span>
        </div>

        <!-- Spotlight Founder Masterpiece Card -->
        <div class="lma-spotlight-card" data-book-id="book-focus-architecture">
          <div class="lma-spotlight-badge">★ Founder Masterpiece</div>
          <div class="lma-spotlight-grid">
            <div class="lma-spotlight-cover-wrap">
              <img src="/covers/the-attention-advantage.jpg" alt="The Attention Advantage" class="lma-spotlight-cover" />
            </div>
            <div class="lma-spotlight-info">
              <h3 class="lma-spotlight-title">The Attention Advantage</h3>
              <p class="lma-spotlight-author">by Shivam Thapliyal</p>
              <div class="lma-spotlight-rating">
                <span class="lma-stars">★★★★★</span>
                <span class="lma-score">5.0 (2,450)</span>
              </div>
              <div class="lma-spotlight-price-row">
                <span class="lma-price-curr">₹399.00</span>
                <span class="lma-price-orig">₹799.00</span>
                <span class="lma-discount-pill">50% off</span>
              </div>
            </div>
          </div>
          <div class="lma-spotlight-actions">
            <a href="/book.html?id=book-focus-architecture" class="lma-btn-spotlight-primary">
              Buy Ebook &bull; ₹399
            </a>
            <a href="/?book=book-focus-architecture" class="lma-btn-spotlight-secondary">
              Read Sample
            </a>
          </div>
        </div>

        <!-- Category Horizontal Filter Chips -->
        <div class="lma-filter-chips-row" role="tablist">
          <button type="button" class="lma-chip ${this.activeCategory === 'all' ? 'active' : ''}" data-cat="all">✨ All Books</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'deals' ? 'active' : ''}" data-cat="deals">🔥 Best Deals</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'free' ? 'active' : ''}" data-cat="free">🌿 Free Classics</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'psychology' ? 'active' : ''}" data-cat="psychology">🧠 Mindset &amp; Focus</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'philosophy' ? 'active' : ''}" data-cat="philosophy">📜 Philosophy</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'classics' ? 'active' : ''}" data-cat="classics">🏛️ Literature</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'strategy' ? 'active' : ''}" data-cat="strategy">⚔️ Strategy</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'scifi' ? 'active' : ''}" data-cat="scifi">🌌 Sci-Fi</button>
          <button type="button" class="lma-chip ${this.activeCategory === 'mystery' ? 'active' : ''}" data-cat="mystery">🕵️ Mystery</button>
        </div>

        <!-- Dynamic Category Shelves -->
        ${this.getShelves().map(shelf => {
          const shelfBooks = this.getBooksByCategory(shelf.cat);
          if (!shelfBooks.length) return '';
          return `
            <section class="lma-shelf-section" id="lma-shelf-${shelf.id}">
              <div class="lma-shelf-header">
                <div>
                  <h2 class="lma-shelf-title">${shelf.title}</h2>
                  <p class="lma-shelf-subtitle">${shelf.subtitle}</p>
                </div>
                <button type="button" class="lma-shelf-seeall" data-shelf-id="${shelf.id}" data-cat="${shelf.cat}">
                  <span class="lma-seeall-text">View All (${shelfBooks.length})</span>
                  <span class="lma-seeall-arrow">&gt;</span>
                </button>
              </div>
              <div class="lma-shelf-carousel" id="lma-carousel-${shelf.id}">
                ${shelfBooks.slice(0, 10).map((b, idx) => this.renderShelfCard(b, idx)).join('')}
              </div>
            </section>
          `;
        }).join('')}

        <!-- Trust Badges -->
        <div class="lma-trust-row">
          <div class="lma-trust-item">
            <span class="lma-trust-icon">🔄</span>
            <div>
              <strong>Whispersync Cloud</strong>
              <p>Sync across Phone, Tablet & Laptop</p>
            </div>
          </div>
          <div class="lma-trust-item">
            <span class="lma-trust-icon">🔒</span>
            <div>
              <strong>Verified Razorpay</strong>
              <p>Instant UPI, Cards & NetBanking</p>
            </div>
          </div>
        </div>

      </div>

      <!-- ================= SCREEN 2: SEARCH ================= -->
      <div id="lma-screen-search" class="lma-screen ${this.activeTab === 'search' ? 'active' : ''}">
        <div class="lma-search-input-wrap">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" id="lma-main-search-input" class="lma-main-search-input" placeholder="Search 400+ books, authors, genres..." autocomplete="off" />
          <button type="button" id="lma-search-clear-btn" class="lma-clear-btn" style="display:none;">&times;</button>
        </div>

        <div id="lma-search-results-box" class="lma-search-results-grid">
          ${this.activeTab === 'search' ? this.renderSearchResults(allBooks.slice(0, 20)) : ''}
        </div>
      </div>

      <!-- ================= SCREEN 3: LIBRARY ================= -->
      <div id="lma-screen-library" class="lma-screen ${this.activeTab === 'library' ? 'active' : ''}">
        <div class="lma-library-header">
          <h1 class="lma-library-title">My Sanctuary Library</h1>
          <p class="lma-library-subtitle">Your saved wishlist and reading history</p>
        </div>

        <div class="lma-library-grid" id="lma-library-items">
          ${this.activeTab === 'library' ? this.renderLibraryGrid(allBooks) : ''}
        </div>
      </div>

      <!-- ================= SCREEN 4: PROFILE ================= -->
      <div id="lma-screen-profile" class="lma-screen ${this.activeTab === 'profile' ? 'active' : ''}">
        <div class="lma-profile-card">
          <img src="/assets/avatar-02-DVQcWAAk.png" alt="Profile" class="lma-profile-avatar" id="lma-profile-avatar-large" />
          <h2 class="lma-profile-name" id="lma-profile-full-name">Guest Reader</h2>
          <p class="lma-profile-email" id="lma-profile-email">Sign in to sync your library across devices</p>
          <button type="button" class="lma-btn-signin" id="lma-profile-auth-action-btn" onclick="if(window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.showGooglePrompt === 'function'){ window.__lireaGoogleAuth.showGooglePrompt(); } else if(typeof window.openGoogleAuthGate==='function'){window.openGoogleAuthGate(true);} else { window.location.href='/profile.html'; }">
            Sign In with Google
          </button>
        </div>

        <div class="lma-settings-list">
          <button type="button" class="lma-settings-item lirea-pwa-install-trigger" onclick="if(window.__lireaInstallPrompt) window.__lireaInstallPrompt.triggerPrompt();">
            <span>📲 Install Liréa App on Home Screen</span>
            <span>&gt;</span>
          </button>
          <a href="/categories.html" class="lma-settings-item">
            <span>📚 Browse All Categories</span>
            <span>&gt;</span>
          </a>
          <button type="button" class="lma-settings-item" onclick="var m=document.getElementById('regional-preference-modal');if(m)m.style.setProperty('display','flex','important');">
            <span>🌐 Region & Currency (INR / Global)</span>
            <span>&gt;</span>
          </button>
          <a href="/about.html" class="lma-settings-item">
            <span>🌿 About Liréa (Founder Manifesto)</span>
            <span>&gt;</span>
          </a>
          <a href="/contact.html" class="lma-settings-item">
            <span>✉️ Contact Support</span>
            <span>&gt;</span>
          </a>
        </div>
      </div>

      <!-- ================= FIXED BOTTOM TAB NAVIGATION ================= -->
      <nav class="lma-bottom-bar" aria-label="Mobile Navigation">
        <button type="button" class="lma-tab ${this.activeTab === 'home' ? 'active' : ''}" data-tab="home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Home</span>
        </button>

        <button type="button" class="lma-tab ${this.activeTab === 'search' ? 'active' : ''}" data-tab="search">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span>Search</span>
        </button>

        <button type="button" class="lma-tab ${this.activeTab === 'library' ? 'active' : ''}" data-tab="library">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
          <span>Library</span>
        </button>

        <button type="button" class="lma-tab ${this.activeTab === 'profile' ? 'active' : ''}" data-tab="profile">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>Profile</span>
        </button>
      </nav>
    `;
  }

  renderShelfCard(b, index = 0) {
    const isFree = b.tier === 'free';
    const isLazy = index >= 3;
    const placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 2 3'%3E%3Crect width='2' height='3' fill='%231a2230'/%3E%3C/svg%3E";
    const srcAttr = isLazy
      ? `src="${placeholder}" data-src="${b.cover}" class="lma-card-img lma-lazy-cover"`
      : `src="${b.cover}" class="lma-card-img"`;

    const previewData = encodeURIComponent(JSON.stringify({
      id: b.id,
      title: b.title,
      author: b.author,
      cover: b.cover,
      category: b.category,
      price: b.price,
      tier: b.tier || (isFree ? 'free' : 'paid')
    }));

    return `
      <div class="lma-card" data-book-id="${b.id}" data-preview-enc="${previewData}" onclick="if (window.__lireaNavigateFromEnc) window.__lireaNavigateFromEnc(this); else window.location.href='/book.html?id=' + encodeURIComponent('${b.id}');">
        <div class="lma-card-cover-box">
          <img ${srcAttr} alt="${b.title}" loading="lazy" decoding="async" />
          <span class="lma-card-tag ${isFree ? 'tag-free' : 'tag-paid'}">${b.price}</span>
        </div>
        <div class="lma-card-details">
          <div class="lma-card-title">${b.title}</div>
          <div class="lma-card-author">${b.author}</div>
          <div class="lma-card-meta">
            <span class="lma-card-stars">★ ${b.rating.toFixed(1)}</span>
            <span class="lma-card-badge">${isFree ? 'Free Read' : 'Ebook'}</span>
          </div>
        </div>
      </div>
    `;
  }

  initLazyCovers() {
    const lazyImages = document.querySelectorAll('.lma-lazy-cover');
    if (!lazyImages || lazyImages.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      lazyImages.forEach(img => {
        if (img.dataset.src) img.src = img.dataset.src;
      });
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.classList.remove('lma-lazy-cover');
          }
          obs.unobserve(img);
        }
      });
    }, { rootMargin: '300px 0px' });

    lazyImages.forEach(img => observer.observe(img));
  }

  renderSearchResults(books) {
    if (!books || books.length === 0) {
      return `<div class="lma-empty-state">No matching books found. Try a different search.</div>`;
    }
    return books.map(b => this.renderShelfCard(b)).join('');
  }

  renderLibraryGrid(allBooks) {
    let savedIds = [];
    try {
      savedIds = JSON.parse(localStorage.getItem('lirea_saved_library') || localStorage.getItem('lirea_wishlist_v1') || '[]');
    } catch (_) {}

    const downloadedIds = Array.from(window.__lireaOfflineManager?.downloadedBooks || []);
    const unionIds = Array.from(new Set([...savedIds, ...downloadedIds]));

    let list = allBooks.filter(b => unionIds.includes(b.id));
    if (list.length === 0) {
      // Default to curated essentials
      list = allBooks.slice(0, 6);
    }

    return list.map(b => {
      const isDownloaded = downloadedIds.includes(b.id);
      const previewData = encodeURIComponent(JSON.stringify({
        id: b.id,
        title: b.title,
        author: b.author,
        cover: b.cover,
        category: b.category,
        price: b.price,
        tier: b.tier || (b.price === 'FREE' ? 'free' : 'paid')
      }));
      return `
        <div class="lma-library-card" data-book-id="${b.id}" data-preview-enc="${previewData}" onclick="if (window.__lireaNavigateFromEnc) window.__lireaNavigateFromEnc(this); else window.location.href='/book.html?id=' + encodeURIComponent('${b.id}');">
          <img src="${b.cover}" alt="${b.title}" class="lma-lib-thumb" loading="lazy" decoding="async" />
          <div class="lma-lib-info">
            <div class="lma-lib-title">${b.title}</div>
            <div class="lma-lib-author">${b.author}</div>
            <div class="lma-lib-badge">${isDownloaded ? '✓ Offline Saved' : b.price}</div>
          </div>
          <button type="button" class="lma-lib-read-btn" onclick="event.stopPropagation(); window.location.href='/?book=' + encodeURIComponent('${b.id}');">
            Read
          </button>
        </div>
      `;
    }).join('');
  }

  bindEvents() {
    // Bottom Tab Switching
    this.container.querySelectorAll('.lma-tab').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const tab = tabBtn.getAttribute('data-tab');
        this.switchTab(tab);
      });
    });

    // Top action triggers
    const searchTrigger = document.getElementById('lma-nav-search-trigger');
    const homeSearchPill = document.getElementById('lma-home-search-pill');
    if (searchTrigger) searchTrigger.onclick = () => this.switchTab('search');
    if (homeSearchPill) homeSearchPill.onclick = () => this.switchTab('search');

    const cartTrigger = document.getElementById('lma-nav-cart-trigger');
    if (cartTrigger) {
      cartTrigger.onclick = () => {
        const modal = document.getElementById('blocksy-cart-modal');
        if (modal) modal.classList.add('active');
        else window.location.href = '/book.html?cart=open';
      };
    }

    const profileTrigger = document.getElementById('lma-nav-profile-trigger');
    if (profileTrigger) profileTrigger.onclick = () => this.switchTab('profile');

    // Search input live filtering
    const searchInput = document.getElementById('lma-main-search-input');
    const clearBtn = document.getElementById('lma-search-clear-btn');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const val = e.target.value.toLowerCase().trim();
        if (clearBtn) clearBtn.style.display = val.length > 0 ? 'block' : 'none';
        const allBooks = this.getAllBooks();
        const filtered = allBooks.filter(b => 
          b.title.toLowerCase().includes(val) || 
          b.author.toLowerCase().includes(val) || 
          b.category.toLowerCase().includes(val)
        );
        const resultsBox = document.getElementById('lma-search-results-box');
        if (resultsBox) resultsBox.innerHTML = this.renderSearchResults(filtered);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.onclick = () => {
        searchInput.value = '';
        clearBtn.style.display = 'none';
        searchInput.dispatchEvent(new Event('input'));
      };
    }

    // Shelf View All Expanders
    this.container.querySelectorAll('.lma-shelf-seeall').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const shelfId = btn.getAttribute('data-shelf-id');
        const cat = btn.getAttribute('data-cat');
        const carousel = document.getElementById('lma-carousel-' + shelfId);
        if (!carousel) return;

        const isExpanded = carousel.classList.contains('expanded');
        const shelfBooks = this.getBooksByCategory(cat);
        const textSpan = btn.querySelector('.lma-seeall-text');
        const arrowSpan = btn.querySelector('.lma-seeall-arrow');

        if (isExpanded) {
          carousel.classList.remove('expanded');
          carousel.innerHTML = shelfBooks.slice(0, 10).map((b, idx) => this.renderShelfCard(b, idx)).join('');
          if (textSpan) textSpan.textContent = `View All (${shelfBooks.length})`;
          if (arrowSpan) arrowSpan.textContent = '>';
          carousel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          carousel.classList.add('expanded');
          carousel.innerHTML = shelfBooks.slice(0, 30).map((b, idx) => this.renderShelfCard(b, idx)).join('');
          if (textSpan) textSpan.textContent = 'Show Less';
          if (arrowSpan) arrowSpan.textContent = '↑';
        }
        this.initLazyCovers();
      });
    });

    // Filter Chips
    this.container.querySelectorAll('.lma-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        this.container.querySelectorAll('.lma-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const cat = chip.getAttribute('data-cat');
        this.filterShelf(cat);
      });
    });
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    this.container.querySelectorAll('.lma-screen').forEach(s => s.classList.remove('active'));
    this.container.querySelectorAll('.lma-tab').forEach(t => t.classList.remove('active'));

    const targetScreen = document.getElementById('lma-screen-' + tabName);
    const targetTab = this.container.querySelector(`.lma-tab[data-tab="${tabName}"]`);
    if (targetScreen) targetScreen.classList.add('active');
    if (targetTab) targetTab.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tabName === 'search') {
      const resultsBox = document.getElementById('lma-search-results-box');
      if (resultsBox && !resultsBox.children.length) {
        resultsBox.innerHTML = this.renderSearchResults(this.getAllBooks().slice(0, 20));
      }
      const input = document.getElementById('lma-main-search-input');
      if (input) setTimeout(() => input.focus(), 150);
    } else if (tabName === 'library') {
      const libItems = document.getElementById('lma-library-items');
      if (libItems && !libItems.children.length) {
        libItems.innerHTML = this.renderLibraryGrid(this.getAllBooks());
      }
    }

    setTimeout(() => this.initLazyCovers(), 50);
  }

  filterShelf(cat) {
    this.activeCategory = cat;
    const shelves = this.getShelves();
    if (cat === 'all') {
      shelves.forEach(s => {
        const el = document.getElementById('lma-shelf-' + s.id);
        if (el) el.style.display = 'block';
      });
      const first = document.getElementById('lma-shelf-deals');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      shelves.forEach(s => {
        const el = document.getElementById('lma-shelf-' + s.id);
        if (el) {
          if (s.cat === cat || s.id === cat || (cat === 'bestseller' && s.id === 'deals')) {
            el.style.display = 'block';
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            el.style.display = 'none';
          }
        }
      });
    }
  }
}

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.__lireaMobileApp = new MobileApp();
    });
  } else {
    window.__lireaMobileApp = new MobileApp();
  }
}
