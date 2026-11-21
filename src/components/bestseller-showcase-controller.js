// ========================================================
// Liréa Books — Bestseller Showcase Controller
// Scoped Shutabug-Inspired Experience:
// - Scoped View Switcher: ROTUNDA | SHELVES | LIST
// - 3D Rotunda Room with Alcove Placard
// - Museum-Grade Editorial List Mode
// - Luxury Shelves Grid Mode
// - Integrated Slide-Over PDP Drawer
// ========================================================

import { ThreeDBookCarousel } from './ThreeDCarousel.js';

export class BestsellerShowcaseController {
  constructor() {
    this.section = document.getElementById('ph-bestsellers-section');
    this.carousel = null;
    this.books = this.getBestsellerBooks();
    this.currentMode = window.innerWidth <= 768 ? 'shelves' : 'rotunda';
    this.currentIndex = 0;
    this.isCarouselInitialized = false;
    this.init();
  }

  getBestsellerBooks() {
    return [
      {
        id: 'book-focus-architecture',
        slug: 'the-attention-advantage',
        title: 'The Attention Advantage',
        author: 'Shivam Thapliyal',
        tier: 'author_special',
        tierLabel: 'Author Premier Edition',
        category: 'Neuro-Architecture & Focus',
        price: 'FREE',
        origPrice: '₹499',
        rating: '5.0',
        reviews: '5,820',
        coverUrl: '/covers/book-focus-architecture.jpg',
        description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance.'
      },
      {
        id: 'bestseller-1',
        slug: 'the-great-gatsby',
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        tier: 'paid',
        tierLabel: 'Classic Masterpiece',
        category: 'American Literature',
        price: '₹149',
        origPrice: '₹299',
        rating: '4.9',
        reviews: '4,120',
        coverUrl: '/covers/book-paid-5.jpg',
        description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream.'
      },
      {
        id: 'bestseller-30',
        slug: 'think-and-grow-rich',
        title: 'Think and Grow Rich',
        author: 'Napoleon Hill',
        tier: 'paid',
        tierLabel: 'Collector Edition',
        category: 'Wealth Philosophy',
        price: '₹99',
        origPrice: '₹199',
        rating: '5.0',
        reviews: '3,420',
        coverUrl: '/covers/book-paid-2.jpg',
        description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of industry.'
      },
      {
        id: 'bestseller-155',
        slug: 'the-adventures-of-sherlock-holmes',
        title: 'The Adventures of Sherlock Holmes',
        author: 'Sir Arthur Conan Doyle',
        tier: 'paid',
        tierLabel: 'Baker Street Edition',
        category: 'Logic & Investigation',
        price: '₹149',
        origPrice: '₹249',
        rating: '4.9',
        reviews: '3,890',
        coverUrl: '/covers/book-paid-6.jpg',
        description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective.'
      },
      {
        id: 'bestseller-85',
        slug: 'siddhartha',
        title: 'Siddhartha',
        author: 'Hermann Hesse',
        tier: 'paid',
        tierLabel: 'Spiritual Classic',
        category: 'Spiritual Enlightenment',
        price: '₹149',
        origPrice: '₹249',
        rating: '4.9',
        reviews: '2,940',
        coverUrl: '/covers/book-paid-8.jpg',
        description: 'An evocative journey through ancient India exploring enlightenment, detachment, and inner peace.'
      },
      {
        id: 'bestseller-47',
        slug: 'the-richest-man-in-babylon',
        title: 'The Richest Man in Babylon',
        author: 'George S. Clason',
        tier: 'paid',
        tierLabel: 'Timeless Wealth',
        category: 'Financial Wisdom',
        price: '₹179',
        origPrice: '₹199',
        rating: '4.9',
        reviews: '2,350',
        coverUrl: '/covers/book-paid-4.jpg',
        description: 'Ancient Babylonian financial parables providing timeless principles of acquiring, compounding, and safeguarding wealth.'
      },
      {
        id: 'bestseller-78',
        slug: 'the-art-of-war',
        title: 'The Art of War',
        author: 'Sun Tzu',
        tier: 'free',
        tierLabel: 'Ancient Strategy',
        category: 'Strategic Philosophy',
        price: 'FREE',
        origPrice: '₹199',
        rating: '4.8',
        reviews: '6,100',
        coverUrl: '/covers/book-free-9.jpg',
        description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
      },
      {
        id: 'bestseller-76',
        slug: 'meditations',
        title: 'Meditations',
        author: 'Marcus Aurelius',
        tier: 'paid',
        tierLabel: 'Stoic Philosophy',
        category: 'Classical Philosophy',
        price: '₹149',
        origPrice: '₹299',
        rating: '5.0',
        reviews: '7,400',
        coverUrl: '/covers/book-paid-15.jpg',
        description: 'The private spiritual reflections of the Roman Emperor Marcus Aurelius on sovereignty, reason, and mortality.'
      },
      {
        id: 'bestseller-22',
        slug: 'the-picture-of-dorian-gray',
        title: 'The Picture of Dorian Gray',
        author: 'Oscar Wilde',
        tier: 'free',
        tierLabel: 'Literary Gothic',
        category: 'Gothic Classic',
        price: 'FREE',
        origPrice: '₹199',
        rating: '4.8',
        reviews: '3,120',
        coverUrl: '/covers/book-free-31.jpg',
        description: 'A dazzling, cautionary story of aesthetic obsession, moral decay, and eternal youth.'
      },
      {
        id: 'bestseller-79',
        slug: 'the-republic',
        title: 'The Republic',
        author: 'Plato',
        tier: 'paid',
        tierLabel: 'Philosophical Monument',
        category: 'Political Philosophy',
        price: '₹149',
        origPrice: '₹299',
        rating: '4.9',
        reviews: '1,890',
        coverUrl: '/covers/bestseller-79.jpg',
        description: 'The foundational cornerstone of Western political thought, justice, virtue, and the allegory of the cave.'
      }
    ];
  }

  init() {
    if (!this.section) return;

    this.renderContainer();
    this.bindSwitcherEvents();
    this.setMode(this.currentMode);

    // Navbar anchor listener: smooth scroll to Bestsellers
    const navBtn = document.getElementById('nav-bestsellers-btn');
    if (navBtn) {
      navBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  renderContainer() {
    this.section.innerHTML = `
      <div class="lirea-bestsellers-inner">
        <!-- Section Header with Scoped View Toggle Pill -->
        <div class="lirea-bestsellers-header">
          <div class="lirea-bestsellers-header-left">
            <span class="lirea-bestsellers-eyebrow">👑 NEW YORK TIMES &amp; WORLD LITERARY CANON</span>
            <h2 class="lirea-bestsellers-title">Curated Bestsellers Collection</h2>
            <p class="lirea-bestsellers-sub">Hand-selected definitive masterworks &bull; Available in Digital eBook, Whispersync Audio, and Leatherbound Hardcover</p>
          </div>

          <div class="lirea-bestseller-switcher-wrap">
            <div class="lirea-view-toggle-pill" role="radiogroup" aria-label="Bestseller Display Mode">
              <button type="button" class="lirea-view-btn ${this.currentMode === 'rotunda' ? 'active' : ''}" data-bs-target="rotunda" aria-checked="${this.currentMode === 'rotunda'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                <span>ROTUNDA</span>
              </button>
              <button type="button" class="lirea-view-btn ${this.currentMode === 'shelves' ? 'active' : ''}" data-bs-target="shelves" aria-checked="${this.currentMode === 'shelves'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <span>SHELVES</span>
              </button>
              <button type="button" class="lirea-view-btn ${this.currentMode === 'list' ? 'active' : ''}" data-bs-target="list" aria-checked="${this.currentMode === 'list'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                <span>LIST</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Dynamic Content Stage -->
        <div class="lirea-bestsellers-stage" id="lirea-bestsellers-stage">
          <!-- 1. 3D ROTUNDA ROOM WITH AUTHENTIC FLOATING SPATIAL HUD -->
          <div class="lirea-bs-view-pane" id="lirea-bs-pane-rotunda">
            <div id="lirea-bestseller-rotunda-stage" class="lirea-bestseller-rotunda-stage" tabindex="0" role="region" aria-label="Interactive 3D Floating Bestseller Gallery"></div>
            
            <!-- Authentic Floating Spatial HUD Overlay (Weightless, Zero Box, Sits Over Canvas) -->
            <div class="lirea-bs-floating-hud" id="lirea-bs-floating-hud">
              <!-- Center Floor Placard -->
              <div class="lirea-bs-floating-center">
                <span class="lirea-rotunda-kicker">YOU ARE WALKING PAST</span>
                <h3 class="lirea-bs-floating-title" id="lirea-bs-active-title">The Attention Advantage</h3>
                <div class="lirea-bs-floating-meta">
                  <span id="lirea-bs-active-author">Shivam Thapliyal</span>
                  <span class="lirea-rotunda-dot">&bull;</span>
                  <span class="lirea-rotunda-tier" id="lirea-bs-active-tier">Author Premier Edition</span>
                </div>
                <button type="button" class="lirea-bs-enter-pill" id="lirea-bs-enter-btn">
                  <span>ENTER THE SANCTUARY</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                </button>
              </div>

              <!-- Lower-Right Controls & Instruction (Matching Shutabug Floor Placement) -->
              <div class="lirea-bs-floating-controls">
                <div class="lirea-bs-nav-arrows">
                  <button type="button" class="lirea-rotunda-arrow-btn prev" id="lirea-bs-prev-btn" aria-label="Previous Book">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                  </button>
                  <button type="button" class="lirea-rotunda-arrow-btn next" id="lirea-bs-next-btn" aria-label="Next Book">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </button>
                </div>
                <span class="lirea-bs-prompt-text">SCROLL OR DRAG TO ROTATE &bull; CLICK ANY BOOK TO LOOK CLOSER</span>
              </div>
            </div>
          </div>

          <!-- 2. LUXURY SHELVES GRID -->
          <div class="lirea-bs-view-pane" id="lirea-bs-pane-shelves" style="display:none;">
            <div class="lirea-bestsellers-grid" id="lirea-bs-grid-container">
              ${this.renderShelvesHTML()}
            </div>
          </div>

          <!-- 3. MUSEUM EDITORIAL LIST -->
          <div class="lirea-bs-view-pane" id="lirea-bs-pane-list" style="display:none;">
            <div class="lirea-museum-header">
              <div class="lirea-museum-header-left">
                <span class="lirea-museum-kicker">EDITORIAL CATALOGUE</span>
                <h3 class="lirea-museum-heading">CANONICAL BESTSELLERS</h3>
              </div>
              <div class="lirea-museum-header-right">
                <span class="lirea-museum-count">${this.books.length} EDITIONS</span>
              </div>
            </div>
            <div class="lirea-museum-rows">
              ${this.renderListHTML()}
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindPlacardEvents();
    this.bindRowCardClicks();
  }

  renderShelvesHTML() {
    return this.books.map((book, idx) => `
      <div class="lirea-ecom-card group" data-bestseller-id="${book.id}">
        <div class="lirea-ecom-card-badge lirea-ecom-badge-discount">#${String(idx + 1).padStart(2, '0')} BESTSELLER</div>
        <div class="lirea-ecom-cover-container">
          <img src="${book.coverUrl}" alt="${book.title}" class="lirea-ecom-cover-img" loading="lazy" decoding="async" onerror="this.src='/covers/cover-fallback.svg'" />
        </div>
        <div class="lirea-ecom-card-info">
          <span class="lirea-ecom-category-label">${book.category || 'CANON'}</span>
          <h4 class="lirea-ecom-book-title" title="${book.title}">${book.title}</h4>
          <p class="lirea-ecom-book-author">${book.author}</p>
          <div class="lirea-ecom-rating-row">
            <span class="lirea-ecom-stars">★★★★★</span>
            <span class="lirea-ecom-rating-num">${book.rating}</span>
            <span class="lirea-ecom-reviews-num">(${book.reviews})</span>
          </div>
          <div class="lirea-ecom-price-row">
            <div class="lirea-ecom-price-group">
              <span class="lirea-ecom-price-current">${book.price}</span>
              ${book.origPrice ? `<span class="lirea-ecom-price-orig">${book.origPrice}</span>` : ''}
            </div>
            <span class="lirea-ecom-save-pill">Premier Edition</span>
          </div>
          <div class="lirea-ecom-btn-row">
            <button type="button" class="lirea-ecom-btn-sample" data-book-action="sample" data-book-id="${book.id}">Look Inside</button>
            <button type="button" class="lirea-ecom-btn-bag" data-book-action="drawer" data-book-id="${book.id}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              <span>Explore</span>
            </button>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderListHTML() {
    return this.books.map((book, idx) => `
      <div class="lirea-museum-row" data-bestseller-id="${book.id}">
        <div class="lirea-museum-cover-thumb">
          <img src="${book.coverUrl}" alt="${book.title}" loading="lazy" decoding="async" onerror="this.src='/covers/cover-fallback.svg'" />
        </div>
        <div class="lirea-museum-info">
          <div class="lirea-museum-rank">#${String(idx + 1).padStart(2, '0')}</div>
          <h4 class="lirea-museum-row-title">${book.title}</h4>
          <div class="lirea-museum-row-meta">
            <span>${book.author}</span>
            <span class="dot">&bull;</span>
            <span>${book.category}</span>
          </div>
        </div>
        <div class="lirea-museum-row-right">
          <span class="lirea-museum-row-price">${book.price}</span>
          <svg class="lirea-museum-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </div>
      </div>
    `).join('');
  }

  bindSwitcherEvents() {
    const buttons = this.section.querySelectorAll('[data-bs-target]');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-bs-target');
        this.setMode(target);
      });
    });
  }

  setMode(mode) {
    if (!['rotunda', 'shelves', 'list'].includes(mode)) return;
    this.currentMode = mode;
    this.section.setAttribute('data-bestseller-view', mode);

    // Update buttons active class
    const buttons = this.section.querySelectorAll('[data-bs-target]');
    buttons.forEach(btn => {
      const active = btn.getAttribute('data-bs-target') === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    // Update panes display
    const paneRotunda = document.getElementById('lirea-bs-pane-rotunda');
    const paneShelves = document.getElementById('lirea-bs-pane-shelves');
    const paneList = document.getElementById('lirea-bs-pane-list');

    if (paneRotunda) paneRotunda.style.display = mode === 'rotunda' ? 'block' : 'none';
    if (paneShelves) paneShelves.style.display = mode === 'shelves' ? 'block' : 'none';
    if (paneList) paneList.style.display = mode === 'list' ? 'block' : 'none';

    if (mode === 'rotunda') {
      this.initOrResizeCarousel();
    }
  }

  initOrResizeCarousel() {
    const stage = document.getElementById('lirea-bestseller-rotunda-stage');
    if (!stage) return;

    if (!this.isCarouselInitialized) {
      this.isCarouselInitialized = true;
      try {
        this.carousel = new ThreeDBookCarousel(stage, {
          books: this.books,
          bookWidth: 3.8,
          bookHeight: 5.8,
          thickness: 0.38,
          gap: 3.6,
          curve: 1.15,
          baseRotation: 62,
          offsetY: 0.68,
          cameraZ: 10.6,
          fov: 54,
          tiltAngle: 3,
          floatingEffect: true,
          dragSpeed: 1.6,
          momentum: 0.92,
          autoplaySpeed: 0.45,
          snapToCenter: true,
          lightIntensity: 1.25,
          shadowOpacity: 0.65,
          sheen: 0.55,
          onCenterChange: (book, idx) => {
            this.updatePlacard(book, idx);
          },
          onSelectBook: (book) => {
            this.openBookPDP(book);
          }
        });

        // Initialize placard with first book
        if (this.books.length > 0) {
          this.updatePlacard(this.books[0], 0);
        }

        // Viewport throttling via IntersectionObserver
        if ('IntersectionObserver' in window) {
          const obs = new IntersectionObserver((entries) => {
            if (entries[0]) {
              if (entries[0].isIntersecting) {
                this.carousel?.play?.();
              } else {
                this.carousel?.pause?.();
              }
            }
          }, { threshold: 0.05 });
          obs.observe(stage);
        }
      } catch (err) {
        console.warn('[Bestseller Rotunda Error]:', err);
      }
    } else if (this.carousel && typeof this.carousel.onResize === 'function') {
      setTimeout(() => this.carousel.onResize(), 60);
    }
  }

  updatePlacard(book, idx) {
    if (!book) return;
    this.currentIndex = idx;
    const titleEl = document.getElementById('lirea-bs-active-title');
    const authorEl = document.getElementById('lirea-bs-active-author');
    const tierEl = document.getElementById('lirea-bs-active-tier');

    if (titleEl) titleEl.textContent = book.title;
    if (authorEl) authorEl.textContent = book.author;
    if (tierEl) tierEl.textContent = book.tierLabel || 'Curated Bestseller';
  }

  bindPlacardEvents() {
    const prevBtn = document.getElementById('lirea-bs-prev-btn');
    const nextBtn = document.getElementById('lirea-bs-next-btn');
    const enterBtn = document.getElementById('lirea-bs-enter-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.carousel && typeof this.carousel.prev === 'function') {
          this.carousel.prev();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (this.carousel && typeof this.carousel.next === 'function') {
          this.carousel.next();
        }
      });
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        const book = this.books[this.currentIndex] || this.books[0];
        this.openBookPDP(book);
      });
    }
  }

  bindRowCardClicks() {
    // Card clicks in Shelves mode
    this.section.addEventListener('click', (e) => {
      const card = e.target.closest('[data-bestseller-id]');
      if (card) {
        const id = card.getAttribute('data-bestseller-id');
        const book = this.books.find(b => b.id === id);
        if (book) {
          this.openBookPDP(book);
        }
      }
    });
  }

  openBookPDP(book) {
    if (typeof window.__lireaOpenSlideOverPDP === 'function') {
      window.__lireaOpenSlideOverPDP(book);
    } else {
      const targetSlug = book.slug || book.id;
      window.location.href = '/book.html?id=' + encodeURIComponent(targetSlug);
    }
  }
}

export function initBestsellerShowcase() {
  if (typeof document !== 'undefined') {
    const sec = document.getElementById('ph-bestsellers-section');
    if (sec) {
      window.__lireaBestsellerController = new BestsellerShowcaseController();
    }
  }
}
