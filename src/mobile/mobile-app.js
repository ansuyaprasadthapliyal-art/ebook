/**
 * Liréa Books — Mobile Sanctuary App Component
 * 100% faithful replica of the modern dark mobile reader UI design
 * Strictly scoped for mobile viewports (<= 767px)
 */

export const MOBILE_BOOKS = [
  {
    id: 'book-focus-architecture',
    title: 'The Attention Advantage',
    author: 'Shivam Thapliyal',
    category: 'mindset',
    categoryLabel: '🧠 Mindset',
    rating: '5.0',
    reviews: '2.4K',
    pages: 175,
    coverUrl: 'covers/book-focus-architecture.jpg',
    description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance in a hyper-distracted digital epoch.',
    trendingBadge: '🏷️ Premier Master Edition'
  },
  {
    id: 'bestseller-1',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    category: 'romance',
    categoryLabel: '🫀 Romance',
    rating: '4.8',
    reviews: '14.2K',
    pages: 180,
    coverUrl: 'covers/book-paid-5.jpg',
    description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream on the shores of Long Island.',
    trendingBadge: '🏷️ Classic Masterpiece'
  },
  {
    id: 'bestseller-30',
    title: 'Think and Grow Rich',
    author: 'Napoleon Hill',
    category: 'mindset',
    categoryLabel: '🧠 Mindset',
    rating: '4.9',
    reviews: '31.5K',
    pages: 238,
    coverUrl: 'covers/book-paid-2.jpg',
    description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of American industry.',
    trendingBadge: '🏷️ Collector Edition'
  },
  {
    id: 'bestseller-155',
    title: 'The Adventures of Sherlock Holmes',
    author: 'Sir Arthur Conan Doyle',
    category: 'classics',
    categoryLabel: '⚔️ Classics',
    rating: '4.9',
    reviews: '18.9K',
    pages: 307,
    coverUrl: 'covers/book-free-6.jpg',
    description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective and Dr. John Watson in Victorian London.',
    trendingBadge: '🏷️ Baker Street Mystery'
  },
  {
    id: 'bestseller-85',
    title: 'Siddhartha',
    author: 'Hermann Hesse',
    category: 'mindset',
    categoryLabel: '🧠 Mindset',
    rating: '4.7',
    reviews: '9.8K',
    pages: 152,
    coverUrl: 'covers/book-paid-8.jpg',
    description: 'An evocative spiritual journey through ancient India exploring enlightenment, detachment, and inner peace alongside the river of life.',
    trendingBadge: '🏷️ Spiritual Classic'
  },
  {
    id: 'bestseller-47',
    title: 'The Richest Man in Babylon',
    author: 'George S. Clason',
    category: 'mindset',
    categoryLabel: '🧠 Mindset',
    rating: '4.8',
    reviews: '22.1K',
    pages: 144,
    coverUrl: 'covers/book-paid-4.jpg',
    description: 'Ancient Babylonian financial parables providing timeless, practical principles of acquiring, compounding, and safeguarding personal wealth.',
    trendingBadge: '🏷️ Timeless Wealth'
  },
  {
    id: 'bestseller-78',
    title: 'The Art of War',
    author: 'Sun Tzu',
    category: 'classics',
    categoryLabel: '⚔️ Classics',
    rating: '4.8',
    reviews: '27.4K',
    pages: 112,
    coverUrl: 'covers/book-free-9.jpg',
    description: 'Timeless military treatise on high-level strategy, psychology, tactical adaptability, and triumphing without physical conflict.',
    trendingBadge: '🏷️ Ancient Strategy'
  },
  {
    id: 'bestseller-76',
    title: 'Meditations',
    author: 'Marcus Aurelius',
    category: 'mindset',
    categoryLabel: '🧠 Mindset',
    rating: '4.9',
    reviews: '34.2K',
    pages: 204,
    coverUrl: 'covers/book-paid-15.jpg',
    description: 'The intimate personal spiritual reflections of the Roman Emperor on stoic virtue, duty, resilient calm, and tranquility amidst global turmoil.',
    trendingBadge: '🏷️ Stoic Philosophy'
  },
  {
    id: 'bestseller-67',
    title: 'The Time Machine',
    author: 'H. G. Wells',
    category: 'scifi',
    categoryLabel: '🚀 Sci-Fi',
    rating: '4.6',
    reviews: '8.3K',
    pages: 118,
    coverUrl: 'covers/book-free-12.jpg',
    description: 'The groundbreaking journey into the distant year 802,701 AD exploring the radical bifurcation of humanity into the Eloi and the underground Morlocks.',
    trendingBadge: '🏷️ Sci-Fi Pioneer'
  },
  {
    id: 'bestseller-103',
    title: 'The Count of Monte Cristo',
    author: 'Alexandre Dumas',
    category: 'fantasy',
    categoryLabel: '👑 Fantasy',
    rating: '4.9',
    reviews: '41.0K',
    pages: 1276,
    coverUrl: 'covers/book-free-24.jpg',
    description: 'The supreme epic of unjust imprisonment, discovery of hidden treasure on Monte Cristo, and meticulous, calculated retribution in Paris.',
    trendingBadge: '🏷️ Epic Adventure'
  },
  {
    id: 'bestseller-24',
    title: 'Dracula',
    author: 'Bram Stoker',
    category: 'horror',
    categoryLabel: '💀 Horror',
    rating: '4.7',
    reviews: '19.4K',
    pages: 418,
    coverUrl: 'covers/book-free-110.jpg',
    description: 'The quintessential vampire Gothic epic of dark desire, chilling suspense, and the battle between ancient evil and courage across London.',
    trendingBadge: '🏷️ Gothic Horror'
  },
  {
    id: 'bestseller-23',
    title: 'Frankenstein',
    author: 'Mary Shelley',
    category: 'horror',
    categoryLabel: '💀 Horror',
    rating: '4.6',
    reviews: '15.6K',
    pages: 280,
    coverUrl: 'covers/book-free-41.jpg',
    description: 'The tragic gothic benchmark of forbidden creation, catastrophic hubris, and the desperate yearning for companionship and acceptance.',
    trendingBadge: '🏷️ Sci-Fi / Horror'
  }
];

export const TOP_AUTHORS = [
  { name: 'Shivam Thapliyal', avatar: 'assets/avatars/avatar-02.png', role: 'Author' },
  { name: 'F. Scott Fitzgerald', avatar: 'covers/book-paid-5.jpg', role: 'Novelist' },
  { name: 'Napoleon Hill', avatar: 'covers/book-paid-2.jpg', role: 'Philosopher' },
  { name: 'Marcus Aurelius', avatar: 'covers/book-paid-15.jpg', role: 'Stoic' },
  { name: 'Sun Tzu', avatar: 'covers/book-free-9.jpg', role: 'Strategist' },
  { name: 'Bram Stoker', avatar: 'covers/book-free-110.jpg', role: 'Author' }
];

export class MobileApp {
  constructor() {
    this.container = document.getElementById('lirea-mobile-app');
    if (!this.container) return;

    this.activeTab = 'home';
    this.activeCategory = 'all';
    this.selectedBook = null;
    this.recentSearches = [
      'The Attention Advantage',
      'The Great Gatsby',
      'Think and Grow Rich',
      'Marcus Aurelius'
    ];
    this.wishlist = JSON.parse(localStorage.getItem('lirea_wishlist_v1') || '[]');

    this.init();
  }

  init() {
    this.syncUserSession();
    this.render();
    this.bindEvents();
    this.updateUserGreeting();
  }

  syncUserSession() {
    if (typeof window !== 'undefined') {
      let activeUser = null;
      try {
        const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
        if (stored) activeUser = JSON.parse(stored);
      } catch (_) {}
      if (activeUser && activeUser.email && activeUser.email !== 'reader@lirea.local') {
        window.currentUser = activeUser;
        window.__lireaGoogleAuth = window.__lireaGoogleAuth || {};
        window.__lireaGoogleAuth.currentUser = activeUser;
      }
    }
  }

  updateUserGreeting() {
    const activeUserStr = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
    let firstName = 'Reader';
    let avatarUrl = 'assets/avatars/avatar-02.png';

    if (activeUserStr) {
      try {
        const user = JSON.parse(activeUserStr);
        if (user.name) {
          firstName = user.name.split(' ')[0] || user.name;
        }
        if (user.picture) {
          avatarUrl = user.picture;
        }
      } catch (_) {}
    }

    const nameEl = document.getElementById('lma-user-firstname');
    const avatarEl = document.getElementById('lma-header-avatar');
    if (nameEl) nameEl.textContent = firstName;
    if (avatarEl) avatarEl.src = avatarUrl;
  }

  render() {
    this.container.innerHTML = `
      <!-- ================= SCREEN 1: MOBILE HOME VIEW ================= -->
      <div id="lma-screen-home" class="lma-screen ${this.activeTab === 'home' ? 'active' : ''}">
        <!-- Top App Bar -->
        <header class="lma-header">
          <div class="lma-header-top">
            <div class="lma-user-avatar-wrap" id="lma-top-avatar-btn" role="button" tabindex="0">
              <img src="assets/avatars/avatar-02.png" alt="User Avatar" class="lma-user-avatar" id="lma-header-avatar" />
            </div>
            <button type="button" class="lma-notif-btn" id="lma-notif-btn" aria-label="Notifications">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
              <span class="lma-notif-badge"></span>
            </button>
          </div>
          <h1 class="lma-greeting" id="lma-greeting">
            Hello, <span id="lma-user-firstname">Shivam</span>!
          </h1>
        </header>

        <!-- Category Horizontal Filter Pills -->
        <div class="lma-category-row" role="tablist" aria-label="Categories">
          <button type="button" class="lma-category-chip ${this.activeCategory === 'all' ? 'active' : ''}" data-cat="all">
            ✨ All
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'romance' ? 'active' : ''}" data-cat="romance">
            🫀 Romance
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'scifi' ? 'active' : ''}" data-cat="scifi">
            🚀 Sci-fi
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'fantasy' ? 'active' : ''}" data-cat="fantasy">
            👑 Fantasy
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'horror' ? 'active' : ''}" data-cat="horror">
            💀 Horror
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'mindset' ? 'active' : ''}" data-cat="mindset">
            🧠 Mindset
          </button>
          <button type="button" class="lma-category-chip ${this.activeCategory === 'classics' ? 'active' : ''}" data-cat="classics">
            ⚔️ Classics
          </button>
        </div>

        <!-- Curated Horizontal Books Carousel -->
        <section class="lma-curated-section" aria-label="Featured Books">
          <div class="lma-book-carousel-track" id="lma-curated-track">
            ${this.renderBookCards()}
          </div>
        </section>

        <!-- "Trending Now" Section -->
        <section class="lma-trending-section">
          <div class="lma-section-header">
            <h2 class="lma-section-title">Trending Now</h2>
            <button type="button" class="lma-section-seeall" id="lma-see-all-trending">See all &gt;</button>
          </div>

          <div class="lma-trending-cards-wrap">
            ${this.renderTrendingCards()}
          </div>
        </section>
      </div>

      <!-- ================= SCREEN 3: MOBILE SEARCH VIEW ================= -->
      <div id="lma-screen-search" class="lma-screen ${this.activeTab === 'search' ? 'active' : ''}">
        <div class="lma-search-header-wrap">
          <div class="lma-search-input-box">
            <svg class="lma-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input type="text" id="lma-search-input" class="lma-search-input" placeholder="Search titles, topics, or authors" autocomplete="off" />
            <button type="button" id="lma-search-clear-btn" class="lma-search-clear-btn" style="display:none;" aria-label="Clear Search">&times;</button>
          </div>
        </div>

        <!-- Default Search Content (when input empty) -->
        <div id="lma-search-default-content">
          <!-- Recent Searches -->
          <div class="lma-recent-searches-wrap">
            <div class="lma-section-header">
              <h2 class="lma-section-title">Recent</h2>
              <button type="button" class="lma-section-seeall" id="lma-clear-recent-btn">Clear all</button>
            </div>
            <div class="lma-recent-chips-row" id="lma-recent-chips-row">
              ${this.recentSearches.map(term => `
                <div class="lma-recent-chip" data-term="${term}">
                  <span>${term}</span>
                  <button type="button" class="lma-recent-chip-remove" data-remove="${term}" aria-label="Remove search">&times;</button>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Hottest Search This Month -->
          <div class="lma-hottest-searches-wrap">
            <h2 class="lma-section-title mb-3">Hottest Search This Month</h2>
            <div class="lma-hottest-grid">
              <div class="lma-hottest-cat-card" data-cat="scifi">
                <div class="lma-hottest-cat-header">🚀 Science Fiction</div>
                <div class="lma-hottest-items">
                  <div class="lma-hottest-mini-item" data-book-id="bestseller-67">
                    <img src="covers/book-free-12.jpg" class="lma-mini-thumb" alt="" />
                    <div class="lma-mini-text">
                      <div class="lma-mini-title">The Time Machine</div>
                      <div class="lma-mini-author">H. G. Wells</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="lma-hottest-cat-card" data-cat="mindset">
                <div class="lma-hottest-cat-header">🧠 Mindset & Focus</div>
                <div class="lma-hottest-items">
                  <div class="lma-hottest-mini-item" data-book-id="book-focus-architecture">
                    <img src="covers/book-focus-architecture.jpg" class="lma-mini-thumb" alt="" />
                    <div class="lma-mini-text">
                      <div class="lma-mini-title">The Attention Advantage</div>
                      <div class="lma-mini-author">Shivam Thapliyal</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Top Authors Search -->
          <div class="lma-top-authors-wrap">
            <h2 class="lma-section-title mb-3">Top Authors Search</h2>
            <div class="lma-authors-row">
              ${TOP_AUTHORS.map(a => `
                <div class="lma-author-item" data-author="${a.name}">
                  <img src="${a.avatar}" alt="${a.name}" class="lma-author-avatar" />
                  <div class="lma-author-name">${a.name}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Live Search Results (when typing) -->
        <div id="lma-search-results-content" style="display:none;">
          <h2 class="lma-section-title mb-3" id="lma-results-heading">Search Results</h2>
          <div class="lma-search-results-list" id="lma-search-results-list"></div>
        </div>
      </div>

      <!-- ================= SCREEN 4: MOBILE LIBRARY VIEW ================= -->
      <div id="lma-screen-library" class="lma-screen ${this.activeTab === 'library' ? 'active' : ''}">
        <header class="lma-subpage-header">
          <h1 class="lma-subpage-title">My Sanctuary Library</h1>
          <p class="lma-subpage-sub">Your personal digital collection of master editions</p>
        </header>
        <div class="lma-library-grid" id="lma-library-grid">
          ${this.renderLibraryCards()}
        </div>
      </div>

      <!-- ================= SCREEN 5: MOBILE PROFILE VIEW ================= -->
      <div id="lma-screen-profile" class="lma-screen ${this.activeTab === 'profile' ? 'active' : ''}">
        <header class="lma-profile-header">
          <img src="assets/avatars/avatar-02.png" alt="Profile Avatar" class="lma-profile-big-avatar" id="lma-profile-big-avatar" />
          <h1 class="lma-profile-name" id="lma-profile-fullname">Reader</h1>
          <p class="lma-profile-email" id="lma-profile-email">Sign in to sync your library</p>
        </header>

        <!-- Dedicated "Your Purchases" Section (Recent Books with Continue, Purchased Editions, and Available to Buy/Claim) -->
        ${this.renderProfilePurchasesSection()}

        <div class="lma-profile-menu">
          <button type="button" class="lma-menu-item" id="lma-menu-signin" onclick="if (typeof window.openGoogleAuthGate === 'function') { window.openGoogleAuthGate(true); }" style="background:rgba(2,132,199,0.15);color:#38bdf8;border:none;font-weight:700;cursor:pointer;width:100%;text-align:left;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>
            <span>Sign In / Create Account</span>
            <svg class="lma-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
          <button type="button" class="lma-menu-item" id="lma-menu-account">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            <span>Account Settings</span>
            <svg class="lma-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
          <button type="button" class="lma-menu-item" id="lma-menu-about">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            <span>About Us (Founder Manifesto)</span>
            <svg class="lma-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
          <button type="button" class="lma-menu-item" id="lma-menu-contact">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
            <span>Contact Us</span>
            <svg class="lma-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
          <button type="button" class="lma-menu-item lma-menu-signout" id="lma-menu-signout">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
            <span>Sign out of all accounts</span>
          </button>
        </div>
      </div>

      <!-- ================= SCREEN 2: MOBILE BOOK DETAILS SHEET / OVERLAY ================= -->
      <div id="lma-book-detail-sheet" class="lma-detail-sheet" aria-hidden="true">
        <div class="lma-detail-inner" id="lma-detail-content"></div>
      </div>

      <!-- ================= FLOATING "CONTINUE READING" MINI-BAR ================= -->
      <div class="lma-continue-bar" id="lma-continue-bar" role="button" tabindex="0">
        <div class="lma-continue-left">
          <img src="covers/book-focus-architecture.jpg" alt="Cover" class="lma-continue-thumb" id="lma-continue-thumb" />
          <div class="lma-continue-info">
            <div class="lma-continue-title" id="lma-continue-title">The Attention Advantage</div>
            <div class="lma-continue-sub" id="lma-continue-sub">Shivam Thapliyal &bull; Chapter 1</div>
          </div>
        </div>
        <button type="button" class="lma-continue-btn" id="lma-continue-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <span>Continue</span>
        </button>
      </div>

      <!-- ================= FIXED BOTTOM NAVIGATION BAR ================= -->
      <nav class="lma-bottom-nav" id="lma-bottom-nav" aria-label="Mobile Navigation">
        <button type="button" class="lma-tab-btn ${this.activeTab === 'home' ? 'active' : ''}" data-tab="home">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Home</span>
        </button>
        <button type="button" class="lma-tab-btn ${this.activeTab === 'search' ? 'active' : ''}" data-tab="search">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span>Search</span>
        </button>
        <button type="button" class="lma-tab-btn ${this.activeTab === 'library' ? 'active' : ''}" data-tab="library">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
          <span>Library</span>
        </button>
        <button type="button" class="lma-tab-btn ${this.activeTab === 'profile' ? 'active' : ''}" data-tab="profile">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>Profile</span>
        </button>
      </nav>
    `;
  }

  renderBookCards() {
    const list = this.activeCategory === 'all'
      ? MOBILE_BOOKS
      : MOBILE_BOOKS.filter(b => b.category === this.activeCategory);

    return list.map(b => `
      <div class="lma-book-card" data-book-id="${b.id}" role="button" tabindex="0">
        <div class="lma-card-cover-wrap">
          <img src="${b.coverUrl}" alt="${b.title}" class="lma-card-cover" loading="lazy" />
          <div class="lma-card-rating">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span>${b.rating}</span>
          </div>
        </div>
        <div class="lma-card-info">
          <div class="lma-card-title">${b.title}</div>
          <div class="lma-card-author">${b.author}</div>
        </div>
      </div>
    `).join('');
  }

  renderTrendingCards() {
    return MOBILE_BOOKS.slice(0, 4).map(b => `
      <div class="lma-trending-card" data-book-id="${b.id}" role="button" tabindex="0">
        <div class="lma-trending-badge-tag">${b.trendingBadge}</div>
        <div class="lma-trending-body">
          <img src="${b.coverUrl}" alt="${b.title}" class="lma-trending-thumb" loading="lazy" />
          <div class="lma-trending-content">
            <div class="lma-trending-title">${b.title}</div>
            <div class="lma-trending-author">${b.author}</div>
            <p class="lma-trending-desc">${b.description}</p>
            <button type="button" class="lma-trending-read-btn" data-read="${b.id}">
              Read Now
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderLibraryCards() {
    return MOBILE_BOOKS.slice(0, 6).map(b => `
      <div class="lma-lib-item" data-book-id="${b.id}">
        <img src="${b.coverUrl}" alt="${b.title}" class="lma-lib-thumb" />
        <div class="lma-lib-info">
          <div class="lma-lib-title">${b.title}</div>
          <div class="lma-lib-author">${b.author}</div>
          <div class="lma-lib-progress-wrap">
            <div class="lma-lib-progress-bar" style="width: 65%;"></div>
          </div>
          <span class="lma-lib-status">Reading &bull; 65% Completed</span>
        </div>
        <button type="button" class="lma-lib-open-btn" data-read="${b.id}">Read</button>
      </div>
    `).join('');
  }

  /* ========================================================
     MOBILE PROFILE: YOUR PURCHASES & LIBRARY COMPONENT
     - Recent Books with instant "Continue" action
     - Purchased Editions (unlocked passes & owned books)
     - Books to be Purchased: Explicitly shows "FREE" option
     ======================================================== */
  renderProfilePurchasesSection() {
    return `
      <section class="lma-purchases-container" id="lma-purchases-container">
        <div class="lma-purchases-header">
          <div class="lma-purchases-header-left">
            <div class="lma-purchases-icon">🛍️</div>
            <div>
              <h2 class="lma-purchases-title">Your Purchases &amp; Sanctuary</h2>
              <p class="lma-purchases-sub">Active reading progress &amp; owned master editions</p>
            </div>
          </div>
          <span class="lma-purchases-counter-badge" id="lma-purchases-counter">Synced</span>
        </div>

        <!-- Segmented Tab Switcher -->
        <div class="lma-purchases-tabs" role="tablist">
          <button type="button" class="lma-p-tab active" data-ptab="recent">
            <span>📖 Recent Reads</span>
          </button>
          <button type="button" class="lma-p-tab" data-ptab="purchased">
            <span>💎 Purchased</span>
          </button>
          <button type="button" class="lma-p-tab" data-ptab="available">
            <span>📚 Books to Buy</span>
          </button>
        </div>

        <!-- Panel 1: Recent Books with "Continue" button -->
        <div class="lma-p-panel active" id="lma-p-panel-recent">
          ${this.renderProfileRecentBooks()}
        </div>

        <!-- Panel 2: Purchased Books -->
        <div class="lma-p-panel" id="lma-p-panel-purchased" style="display:none;">
          ${this.renderProfilePurchasedBooks()}
        </div>

        <!-- Panel 3: Books to be Purchased (Prominently shows "FREE" option) -->
        <div class="lma-p-panel" id="lma-p-panel-available" style="display:none;">
          ${this.renderProfileAvailableBooks()}
        </div>
      </section>
    `;
  }

  renderProfileRecentBooks() {
    const recents = [
      {
        id: 'book-focus-architecture',
        title: 'The Attention Advantage',
        author: 'Shivam Thapliyal',
        coverUrl: 'covers/book-focus-architecture.jpg',
        progress: 68,
        chapter: 'Chapter 4: The Focused State',
        page: 42,
        totalPages: 175
      },
      {
        id: 'bestseller-76',
        title: 'Meditations',
        author: 'Marcus Aurelius',
        coverUrl: 'covers/book-free-21.jpg',
        progress: 32,
        chapter: 'Book IV: The Inner Citadel',
        page: 65,
        totalPages: 204
      },
      {
        id: 'bestseller-30',
        title: 'Think and Grow Rich',
        author: 'Napoleon Hill',
        coverUrl: 'covers/book-paid-2.jpg',
        progress: 45,
        chapter: 'Step 3: Auto-Suggestion',
        page: 88,
        totalPages: 238
      }
    ];

    return `
      <div class="lma-recent-list">
        ${recents.map(b => `
          <div class="lma-recent-item" data-book-id="${b.id}">
            <img src="${b.coverUrl}" alt="${b.title}" class="lma-recent-thumb" onerror="this.src='covers/cover-fallback.svg'" />
            <div class="lma-recent-details">
              <div class="lma-recent-badge">📖 In Progress · ${b.progress}%</div>
              <h3 class="lma-recent-title">${b.title}</h3>
              <div class="lma-recent-author">${b.author}</div>
              <div class="lma-recent-progress-bar-wrap">
                <div class="lma-recent-progress-bar-fill" style="width: ${b.progress}%;"></div>
              </div>
              <div class="lma-recent-loc">${b.chapter} &bull; Page ${b.page} of ${b.totalPages}</div>
            </div>
            <button type="button" class="lma-recent-continue-btn" data-continue-book="${b.id}" data-page="${b.page}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>Continue</span>
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderProfilePurchasedBooks() {
    let purchasedIds = [];
    try {
      purchasedIds = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
    } catch(e) {}

    const purchased = [
      {
        id: 'book-focus-architecture',
        title: 'The Attention Advantage',
        author: 'Shivam Thapliyal',
        coverUrl: 'covers/book-focus-architecture.jpg',
        type: 'Premier Master Edition',
        status: '✓ Lifetime Unlocked',
        pages: '175 Pages'
      },
      {
        id: 'bestseller-30',
        title: 'Think and Grow Rich',
        author: 'Napoleon Hill',
        coverUrl: 'covers/book-paid-2.jpg',
        type: 'Gold Collector Edition',
        status: '✓ Purchased & Owned',
        pages: '238 Pages'
      }
    ];

    return `
      <div class="lma-purchased-list">
        ${purchased.map(b => `
          <div class="lma-purchased-item" data-book-id="${b.id}">
            <img src="${b.coverUrl}" alt="${b.title}" class="lma-purchased-thumb" onerror="this.src='covers/cover-fallback.svg'" />
            <div class="lma-purchased-details">
              <span class="lma-purchased-tag">${b.status}</span>
              <h3 class="lma-purchased-title">${b.title}</h3>
              <div class="lma-purchased-author">${b.author} &bull; ${b.pages}</div>
              <div class="lma-purchased-sub">${b.type}</div>
            </div>
            <button type="button" class="lma-purchased-read-btn" data-read="${b.id}">
              <span>Read Now</span>
            </button>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderProfileAvailableBooks() {
    const available = [
      {
        id: 'bestseller-78',
        title: 'The Art of War',
        author: 'Sun Tzu',
        coverUrl: 'covers/book-free-9.jpg',
        isFree: true,
        priceDisplay: 'FREE',
        badge: '🌿 100% Free',
        desc: 'Ancient Chinese tactical masterpiece and psychological strategy.'
      },
      {
        id: 'bestseller-155',
        title: 'The Adventures of Sherlock Holmes',
        author: 'Sir Arthur Conan Doyle',
        coverUrl: 'covers/book-free-6.jpg',
        isFree: true,
        priceDisplay: 'FREE',
        badge: '🌿 100% Free',
        desc: 'Twelve classic Victorian mysteries solved by Sherlock Holmes.'
      },
      {
        id: 'bestseller-1',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        coverUrl: 'covers/book-paid-5.jpg',
        isFree: false,
        priceDisplay: '$12.99',
        badge: '💎 Paid Edition',
        desc: 'Unabridged Jazz Age collector edition with restored typography.'
      },
      {
        id: 'bestseller-47',
        title: 'The Richest Man in Babylon',
        author: 'George S. Clason',
        coverUrl: 'covers/book-paid-4.jpg',
        isFree: false,
        priceDisplay: '$9.99',
        badge: '💎 Paid Edition',
        desc: 'Classic Babylonian parables on compound wealth creation.'
      },
      {
        id: 'bestseller-67',
        title: 'The Time Machine',
        author: 'H. G. Wells',
        coverUrl: 'covers/book-free-12.jpg',
        isFree: true,
        priceDisplay: 'FREE',
        badge: '🌿 100% Free',
        desc: 'Pioneering journey to the year 802,701 AD and the Eloi world.'
      },
      {
        id: 'bestseller-85',
        title: 'Siddhartha',
        author: 'Hermann Hesse',
        coverUrl: 'covers/book-paid-8.jpg',
        isFree: true,
        priceDisplay: 'FREE',
        badge: '🌿 100% Free',
        desc: 'Spiritual awakening and inner stillness on the sacred river.'
      }
    ];

    return `
      <div class="lma-available-list">
        ${available.map(b => `
          <div class="lma-available-item" data-book-id="${b.id}">
            <img src="${b.coverUrl}" alt="${b.title}" class="lma-available-thumb" onerror="this.src='covers/cover-fallback.svg'" />
            <div class="lma-available-details">
              <div class="lma-available-badge-row">
                ${b.isFree 
                  ? `<span class="lma-badge-free">${b.badge}</span>` 
                  : `<span class="lma-badge-paid">${b.badge} &bull; ${b.priceDisplay}</span>`}
              </div>
              <h3 class="lma-available-title">${b.title}</h3>
              <div class="lma-available-author">${b.author}</div>
              <p class="lma-available-desc">${b.desc}</p>
            </div>
            ${b.isFree ? `
              <button type="button" class="lma-btn-claim-free" data-claim-free="${b.id}">
                <span>Read Free</span>
              </button>
            ` : `
              <button type="button" class="lma-btn-buy-paid" data-buy-book="${b.id}">
                <span>Buy ${b.priceDisplay}</span>
              </button>
            `}
          </div>
        `).join('')}
      </div>
    `;
  }

  openBookDetail(book) {
    this.selectedBook = book;
    const isWish = this.wishlist.includes(book.id);
    const sheet = document.getElementById('lma-book-detail-sheet');
    const content = document.getElementById('lma-detail-content');
    if (!sheet || !content) return;

    content.innerHTML = `
      <!-- Top Action Bar -->
      <div class="lma-detail-topbar">
        <button type="button" class="lma-detail-back-btn" id="lma-detail-close-btn" aria-label="Back">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
        <button type="button" class="lma-detail-heart-btn ${isWish ? 'active' : ''}" id="lma-detail-heart-btn" aria-label="Favorite">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="${isWish ? '#ef4444' : 'none'}" stroke="${isWish ? '#ef4444' : 'currentColor'}" stroke-width="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
      </div>

      <!-- Ambient Hero Showcase Card -->
      <div class="lma-detail-ambient-hero">
        <div class="lma-detail-cover-shadow-wrap">
          <img src="${book.coverUrl}" alt="${book.title}" class="lma-detail-cover" />
        </div>
        <h2 class="lma-detail-title">${book.title}</h2>
        <p class="lma-detail-author">${book.author}</p>
      </div>

      <!-- Detail Body Card -->
      <div class="lma-detail-body-card">
        <!-- Stats Row -->
        <div class="lma-detail-stats-row">
          <div class="lma-stat-box">
            <span class="lma-stat-num">${book.pages}</span>
            <span class="lma-stat-label">Pages</span>
          </div>
          <div class="lma-stat-divider"></div>
          <div class="lma-stat-box">
            <span class="lma-stat-num">⭐ ${book.rating}</span>
            <span class="lma-stat-label">Rating</span>
          </div>
          <div class="lma-stat-divider"></div>
          <div class="lma-stat-box">
            <span class="lma-stat-num">${book.reviews}</span>
            <span class="lma-stat-label">Reviews</span>
          </div>
        </div>

        <!-- Tags Row -->
        <div class="lma-detail-tags-row">
          <span class="lma-detail-tag">${book.categoryLabel}</span>
          <span class="lma-detail-tag">🏷️ Master Edition</span>
          <span class="lma-detail-tag">✨ 100% Unabridged</span>
        </div>

        <!-- Synopsis Section -->
        <div class="lma-detail-synopsis-wrap">
          <h3 class="lma-detail-section-title">Synopsis</h3>
          <p class="lma-detail-desc">${book.description}</p>
          <p class="lma-detail-desc" style="margin-top: 10px; color: #8e95a5;">
            Masterfully preserved and formatted for high-definition digital rendering, immersive typography, and multi-speed audio reading in the Liréa Sanctuary.
          </p>
        </div>

        <!-- Sticky Floating CTA Button -->
        <div class="lma-detail-bottom-cta">
          <button type="button" class="lma-detail-read-now-btn" id="lma-detail-read-btn" data-book-id="${book.id}">
            Read Now
          </button>
        </div>
      </div>
    `;

    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  closeBookDetail() {
    const sheet = document.getElementById('lma-book-detail-sheet');
    if (sheet) {
      sheet.classList.remove('open');
      sheet.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
    this.selectedBook = null;
  }

  switchTab(tabName) {
    this.activeTab = tabName;
    document.querySelectorAll('.lma-screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.lma-tab-btn').forEach(b => b.classList.remove('active'));

    const targetScreen = document.getElementById(`lma-screen-${tabName}`);
    const targetBtn = document.querySelector(`.lma-tab-btn[data-tab="${tabName}"]`);
    if (targetScreen) targetScreen.classList.add('active');
    if (targetBtn) targetBtn.classList.add('active');

    // Scroll to top of active screen
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tabName === 'search') {
      setTimeout(() => {
        const input = document.getElementById('lma-search-input');
        if (input) input.focus();
      }, 100);
    }
  }

  performSearch(query) {
    const defaultSec = document.getElementById('lma-search-default-content');
    const resultsSec = document.getElementById('lma-search-results-content');
    const listEl = document.getElementById('lma-search-results-list');
    const headingEl = document.getElementById('lma-results-heading');
    const clearBtn = document.getElementById('lma-search-clear-btn');

    const q = (query || '').trim().toLowerCase();
    if (!q) {
      if (defaultSec) defaultSec.style.display = 'block';
      if (resultsSec) resultsSec.style.display = 'none';
      if (clearBtn) clearBtn.style.display = 'none';
      return;
    }

    if (defaultSec) defaultSec.style.display = 'none';
    if (resultsSec) resultsSec.style.display = 'block';
    if (clearBtn) clearBtn.style.display = 'flex';

    const matches = MOBILE_BOOKS.filter(b => 
      b.title.toLowerCase().includes(q) || 
      b.author.toLowerCase().includes(q) || 
      b.category.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q)
    );

    if (headingEl) {
      headingEl.textContent = `Found ${matches.length} ${matches.length === 1 ? 'Book' : 'Books'} for "${query}"`;
    }

    if (listEl) {
      if (matches.length === 0) {
        listEl.innerHTML = `
          <div class="lma-search-empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="1.8">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <p>No books found matching "${query}". Try searching for another title, author, or genre.</p>
          </div>
        `;
      } else {
        listEl.innerHTML = matches.map(b => `
          <div class="lma-search-result-card" data-book-id="${b.id}" role="button" tabindex="0">
            <img src="${b.coverUrl}" alt="${b.title}" class="lma-search-thumb" />
            <div class="lma-search-card-info">
              <div class="lma-search-card-title">${b.title}</div>
              <div class="lma-search-card-author">${b.author}</div>
              <div class="lma-search-card-meta">⭐ ${b.rating} &bull; ${b.categoryLabel}</div>
            </div>
            <button type="button" class="lma-search-read-btn" data-read="${b.id}">Read</button>
          </div>
        `).join('');
      }
    }
  }

  bindEvents() {
    // 1. Bottom Tab Navigation
    this.container.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.lma-tab-btn');
      if (tabBtn) {
        const tab = tabBtn.getAttribute('data-tab');
        if (tab) this.switchTab(tab);
        return;
      }

      // 2. Category Chips
      const catChip = e.target.closest('.lma-category-chip');
      if (catChip) {
        const cat = catChip.getAttribute('data-cat');
        if (cat) {
          this.activeCategory = cat;
          document.querySelectorAll('.lma-category-chip').forEach(c => c.classList.remove('active'));
          catChip.classList.add('active');
          const track = document.getElementById('lma-curated-track');
          if (track) track.innerHTML = this.renderBookCards();
        }
        return;
      }

      // 3. Open Book Detail
      const bookCard = e.target.closest('.lma-book-card') || e.target.closest('.lma-search-result-card');
      if (bookCard && !e.target.closest('button')) {
        const bookId = bookCard.getAttribute('data-book-id');
        const book = MOBILE_BOOKS.find(b => b.id === bookId);
        if (book) this.openBookDetail(book);
        return;
      }

      // 4. Direct "Read Now" or Continue Buttons
      const readBtn = e.target.closest('[data-read]');
      if (readBtn) {
        const bookId = readBtn.getAttribute('data-read');
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(bookId);
        }
        return;
      }

      // 5. Close Detail Sheet
      if (e.target.closest('#lma-detail-close-btn')) {
        this.closeBookDetail();
        return;
      }

      // 6. Read Now inside Detail Sheet
      const sheetReadBtn = e.target.closest('#lma-detail-read-btn');
      if (sheetReadBtn) {
        const bookId = sheetReadBtn.getAttribute('data-book-id');
        this.closeBookDetail();
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(bookId);
        }
        return;
      }

      // 7. Toggle Wishlist Heart
      const heartBtn = e.target.closest('#lma-detail-heart-btn');
      if (heartBtn && this.selectedBook) {
        const id = this.selectedBook.id;
        const idx = this.wishlist.indexOf(id);
        if (idx === -1) {
          this.wishlist.push(id);
          heartBtn.classList.add('active');
          heartBtn.querySelector('svg').setAttribute('fill', '#ef4444');
          heartBtn.querySelector('svg').setAttribute('stroke', '#ef4444');
        } else {
          this.wishlist.splice(idx, 1);
          heartBtn.classList.remove('active');
          heartBtn.querySelector('svg').setAttribute('fill', 'none');
          heartBtn.querySelector('svg').setAttribute('stroke', 'currentColor');
        }
        localStorage.setItem('lirea_wishlist_v1', JSON.stringify(this.wishlist));
        return;
      }

      // 8. Floating Continue Bar
      if (e.target.closest('#lma-continue-bar')) {
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader('book-focus-architecture');
        }
        return;
      }

      // 9. Recent Search Chips
      const recentChip = e.target.closest('.lma-recent-chip');
      if (recentChip && !e.target.closest('.lma-recent-chip-remove')) {
        const term = recentChip.getAttribute('data-term');
        const input = document.getElementById('lma-search-input');
        if (input) {
          input.value = term;
          this.performSearch(term);
        }
        return;
      }

      // 10. Remove Recent Search Chip
      const removeBtn = e.target.closest('.lma-recent-chip-remove');
      if (removeBtn) {
        const term = removeBtn.getAttribute('data-remove');
        this.recentSearches = this.recentSearches.filter(t => t !== term);
        const row = document.getElementById('lma-recent-chips-row');
        if (row) {
          row.innerHTML = this.recentSearches.map(t => `
            <div class="lma-recent-chip" data-term="${t}">
              <span>${t}</span>
              <button type="button" class="lma-recent-chip-remove" data-remove="${t}" aria-label="Remove search">&times;</button>
            </div>
          `).join('');
        }
        return;
      }

      // 11. Author Chip Click
      const authorItem = e.target.closest('.lma-author-item');
      if (authorItem) {
        const author = authorItem.getAttribute('data-author');
        const input = document.getElementById('lma-search-input');
        if (input) {
          input.value = author;
          this.performSearch(author);
        }
        return;
      }

      // 12. Hottest Category Click
      const hotCat = e.target.closest('.lma-hottest-cat-card');
      if (hotCat) {
        const cat = hotCat.getAttribute('data-cat');
        this.activeCategory = cat;
        this.switchTab('home');
        const track = document.getElementById('lma-curated-track');
        if (track) track.innerHTML = this.renderBookCards();
        return;
      }

      // 13. Top Avatar click -> switch to profile tab
      if (e.target.closest('#lma-top-avatar-btn')) {
        this.switchTab('profile');
        return;
      }

      // 13b. Profile "Your Purchases" Tab Switcher
      const pTab = e.target.closest('.lma-p-tab');
      if (pTab) {
        const targetTab = pTab.getAttribute('data-ptab');
        document.querySelectorAll('.lma-p-tab').forEach(t => t.classList.remove('active'));
        pTab.classList.add('active');

        document.querySelectorAll('.lma-p-panel').forEach(p => {
          p.classList.remove('active');
          p.style.display = 'none';
        });

        const activePanel = document.getElementById(`lma-p-panel-${targetTab}`);
        if (activePanel) {
          activePanel.classList.add('active');
          activePanel.style.display = 'block';
        }
        return;
      }

      // 13c. Continue Book Button inside Profile Purchases
      const continueBtn = e.target.closest('[data-continue-book]');
      if (continueBtn) {
        const bookId = continueBtn.getAttribute('data-continue-book');
        const page = parseInt(continueBtn.getAttribute('data-page') || '1', 10);
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(bookId, page);
        }
        return;
      }

      // 13d. Claim Free Book Button
      const claimFreeBtn = e.target.closest('[data-claim-free]');
      if (claimFreeBtn) {
        const bookId = claimFreeBtn.getAttribute('data-claim-free');
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(bookId, 1);
        }
        return;
      }

      // 13e. Buy Paid Book Button
      const buyPaidBtn = e.target.closest('[data-buy-book]');
      if (buyPaidBtn) {
        const bookId = buyPaidBtn.getAttribute('data-buy-book');
        const books = window.libraryBooks || MOBILE_BOOKS;
        const book = books.find(b => b.id === bookId);
        if (book && typeof window.openPurchaseModal === 'function') {
          window.openPurchaseModal(book);
        } else if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(bookId, 1);
        }
        return;
      }

      // 14. Profile menu actions
      if (e.target.closest('#lma-menu-account')) {
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('profile');
        }
        return;
      }
      if (e.target.closest('#lma-menu-about')) {
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('about');
        }
        return;
      }
      if (e.target.closest('#lma-menu-contact')) {
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('contact');
        }
        return;
      }
      if (e.target.closest('#lma-menu-signout')) {
        if (typeof window.signOutGoogleUser === 'function') {
          window.signOutGoogleUser();
        } else {
          localStorage.removeItem('lirea_active_google_account_v1');
          localStorage.removeItem('lirea_google_user_v1');
          window.location.reload();
        }
        return;
      }
    });

    // Search input live filtering
    this.container.addEventListener('input', (e) => {
      if (e.target.id === 'lma-search-input') {
        this.performSearch(e.target.value);
      }
    });

    // Clear search button
    this.container.addEventListener('click', (e) => {
      if (e.target.closest('#lma-search-clear-btn')) {
        const input = document.getElementById('lma-search-input');
        if (input) {
          input.value = '';
          this.performSearch('');
          input.focus();
        }
      }
    });
  }
}

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.__lireaMobileApp = new MobileApp();
  });
} else {
  window.__lireaMobileApp = new MobileApp();
}
