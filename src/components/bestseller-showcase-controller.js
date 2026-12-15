// ========================================================
// Liréa Books — Bestseller Showcase Controller
// 100% Faithful Replica of "Websites in 2026" (Shutabug Video)
// - Architectural Curved Corridor Spline Engine
// - Mouse Scroll Dolly Walk ("SCROLL OR DRAG TO WALK AROUND")
// - Wall-Mounted Artworks with Museum Placards
// - Floor Spatial HUD: "YOU ARE WALKING PAST [COLLECTION]"
// - Two-Stage Inspection ("CLICK TO OPEN IT • ESC TO STEP BACK")
// - Seamless 50/50 Split Product Detail Page
// - Slide-Over Bag Drawer (YOUR BAG)
// ========================================================

import { ThreeDCorridorEngine } from './ThreeDCorridorEngine.js';

export class BestsellerShowcaseController {
  constructor() {
    this.section = document.getElementById('ph-bestsellers-section');
    if (!this.section) return;
    this.corridor = null;
    this.books = this.getBestsellerBooks();
    this.currentMode = 'rotunda';
    this.currentIndex = 0;
    this.isCorridorInitialized = false;
    this.selectedBook = null;
    this.selectedFormat = 'FRAMED PRINT';
    this.selectedSize = '50 x 70 CM';
    this.bagItems = [];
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
        origPrice: null,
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
        id: 'bestseller-142',
        slug: 'the-mysterious-affair-at-styles',
        title: 'The Mysterious Affair at Styles',
        author: 'Agatha Christie',
        tier: 'paid',
        tierLabel: 'Detective Masterpiece',
        category: 'Mystery Canon',
        price: '₹149',
        origPrice: '₹249',
        rating: '4.8',
        reviews: '2,150',
        coverUrl: '/covers/book-paid-11.jpg',
        description: 'The monumental debut case introducing Hercule Poirot to world literature.'
      },
      {
        id: 'bestseller-5',
        slug: 'the-picture-of-dorian-gray',
        title: 'The Picture of Dorian Gray',
        author: 'Oscar Wilde',
        tier: 'paid',
        tierLabel: 'Aesthetic Canon',
        category: 'Philosophical Fiction',
        price: '₹149',
        origPrice: '₹249',
        rating: '4.9',
        reviews: '3,780',
        coverUrl: '/covers/book-paid-4.jpg',
        description: 'The mesmerizing moral fable of beauty, decadence, and the eternal price of vanity.'
      },
      {
        id: 'bestseller-12',
        slug: 'the-richest-man-in-babylon',
        title: 'The Richest Man in Babylon',
        author: 'George S. Clason',
        tier: 'paid',
        tierLabel: 'Prosperity Classic',
        category: 'Timeless Wealth',
        price: '₹99',
        origPrice: '₹199',
        rating: '5.0',
        reviews: '4,560',
        coverUrl: '/covers/richest-man-in-babylon.jpg',
        description: 'The legendary parables of ancient Babylon illuminating the timeless laws of building enduring prosperity.'
      },
      {
        id: 'bestseller-18',
        slug: 'the-art-of-war',
        title: 'The Art of War',
        author: 'Sun Tzu',
        tier: 'paid',
        tierLabel: 'Strategic Treatise',
        category: 'Military Philosophy',
        price: '₹99',
        origPrice: '₹199',
        rating: '5.0',
        reviews: '5,120',
        coverUrl: '/covers/book-free-9.jpg',
        description: 'The definitive strategic manual of conflict, victory without battle, and systemic mastery.'
      },
      {
        id: 'bestseller-22',
        slug: 'the-book-of-five-rings',
        title: 'The Book of Five Rings',
        author: 'Miyamoto Musashi',
        tier: 'paid',
        tierLabel: 'Samurai Canon',
        category: 'Martial Philosophy',
        price: '₹99',
        origPrice: '₹199',
        rating: '4.9',
        reviews: '3,210',
        coverUrl: '/covers/book-paid-15.jpg',
        description: 'The profound masterpiece on strategy, discipline, and the path of the dual swords.'
      }
    ];
  }

  init() {
    if (!this.section) {
      console.warn('BestsellerShowcaseController: #ph-bestsellers-section not found');
      return;
    }

    this.renderContainer();
    this.bindSwitcherEvents();
    this.bindCorridorControls();
    this.bindPDPEvents();
    this.bindBagEvents();
    if (document.documentElement.classList.contains('lirea-bestsellers-active') || window.__lireaBestsellersQueryMode) {
      this.setMode(this.currentMode);
    }

    // Navbar anchor listener: open native Liréa Bestsellers view in-app
    const navBtn = document.getElementById('nav-bestsellers-btn');
    if (navBtn && !navBtn._lireaBsBound) {
      navBtn._lireaBsBound = true;
      navBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof window.switchNavMode === 'function') {
          window.switchNavMode('bestsellers');
        }
      });
    }

    window.__lireaBestsellerController = this;
  }

  renderContainer() {
    this.section.innerHTML = `
      <div class="lirea-bestsellers-inner">
        <!-- Minimalist Architectural Gallery Header (Matching Video Top Header) -->
        <div class="lirea-bestsellers-header lirea-gallery-header">
          <div class="lirea-bestsellers-header-left">
            <span class="lirea-gallery-eyebrow">EXHIBITION 01 • LIRÉA MASTERWORK CANON</span>
            <h2 class="lirea-gallery-title">Curated Bestsellers Collection</h2>
            <p class="lirea-gallery-sub">Contemporary Architectural Gallery &bull; Available in Framed Print, Collector Hardcover, and Digital Sanctuary</p>
          </div>

          <div class="lirea-bestseller-switcher-wrap">
            <div class="lirea-gallery-view-pill" role="radiogroup" aria-label="Bestseller Display Mode">
              <button type="button" class="lirea-gallery-toggle-btn ${this.currentMode === 'rotunda' ? 'active' : ''}" data-bs-target="rotunda" aria-checked="${this.currentMode === 'rotunda'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                <span>GALLERY</span>
              </button>
              <button type="button" class="lirea-gallery-toggle-btn ${this.currentMode === 'shelves' ? 'active' : ''}" data-bs-target="shelves" aria-checked="${this.currentMode === 'shelves'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <span>SHELVES</span>
              </button>
              <button type="button" class="lirea-gallery-toggle-btn ${this.currentMode === 'list' ? 'active' : ''}" data-bs-target="list" aria-checked="${this.currentMode === 'list'}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                <span>LIST</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Dynamic Content Stage -->
        <div class="lirea-bestsellers-stage" id="lirea-bestsellers-stage">
          <!-- 1. 2026 ARCHITECTURAL CORRIDOR WALK -->
          <div class="lirea-bs-view-pane" id="lirea-bs-pane-rotunda">
            <!-- 3D Corridor Canvas Stage -->
            <div id="lirea-bestseller-rotunda-stage" class="lirea-bestseller-rotunda-stage" tabindex="0" role="region" aria-label="Interactive 3D Architectural Exhibition Corridor"></div>
            
            <!-- Floor Spatial HUD (Zero Box, Exact Video Floor Placement) -->
            <div class="lirea-gallery-floor-hud" id="lirea-gallery-floor-hud">
              <!-- Center Floor Placard: "YOU ARE WALKING PAST [TITLE]" -->
              <div class="lirea-gallery-floor-center" id="lirea-gallery-floor-center" title="Click to inspect this artwork">
                <span class="lirea-gallery-walking-kicker">YOU ARE WALKING PAST</span>
                <h3 class="lirea-gallery-floor-title" id="lirea-gallery-active-title">The Attention Advantage</h3>
                <div class="lirea-gallery-floor-link" id="lirea-gallery-enter-link">
                  <span>ENTER THE COLLECTION &rarr;</span>
                </div>
              </div>

              <!-- Lower-Right Navigation Arrows & Adaptive Guidance Prompt -->
              <div class="lirea-gallery-floor-controls">
                <div class="lirea-gallery-nav-arrows">
                  <button type="button" class="lirea-gallery-arrow-btn prev" id="lirea-gallery-prev-btn" aria-label="Previous Artwork">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                  </button>
                  <button type="button" class="lirea-gallery-arrow-btn next" id="lirea-gallery-next-btn" aria-label="Next Artwork">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </button>
                </div>
                <span class="lirea-gallery-prompt-text" id="lirea-gallery-prompt-text">
                  SCROLL OR DRAG TO WALK AROUND &bull; CLICK A PAINTING TO LOOK CLOSER
                </span>
              </div>
            </div>

            <!-- 50/50 Split Product Detail View (PDP) Overlay (Zoom In Result) -->
            <div class="lirea-gallery-split-pdp" id="lirea-gallery-split-pdp" aria-hidden="true">
              <button type="button" class="lirea-gallery-pdp-close" id="lirea-gallery-pdp-close-btn" aria-label="Close Product Detail">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>

              <div class="lirea-gallery-pdp-container">
                <!-- Left Column (50%): High-Res Framed Artwork -->
                <div class="lirea-gallery-pdp-left">
                  <div class="lirea-gallery-pdp-artwork-frame">
                    <img id="lirea-gallery-pdp-img" src="" alt="Selected Artwork" />
                  </div>
                  <div class="lirea-gallery-pdp-frame-options">
                    <span class="lirea-pdp-frame-dot active" data-frame-color="black" title="Black Wood Frame"></span>
                    <span class="lirea-pdp-frame-dot" data-frame-color="white" title="White Museum Frame"></span>
                    <span class="lirea-pdp-frame-dot" data-frame-color="oak" title="Natural Oak Frame"></span>
                  </div>
                </div>

                <!-- Right Column (50%): Editorial Buying Experience -->
                <div class="lirea-gallery-pdp-right">
                  <div class="lirea-gallery-pdp-header">
                    <h2 class="lirea-gallery-pdp-title" id="lirea-gallery-pdp-title">The Attention Advantage</h2>
                    <p class="lirea-gallery-pdp-artist" id="lirea-gallery-pdp-artist">Shivam Thapliyal</p>
                    <div class="lirea-gallery-pdp-price-row">
                      <span class="lirea-gallery-pdp-price" id="lirea-gallery-pdp-price">₹499</span>
                      <span class="lirea-gallery-pdp-vat">VAT INCLUDED &bull; FREE WORLDWIDE DELIVERY</span>
                    </div>
                  </div>

                  <!-- Format Selector Pills -->
                  <div class="lirea-gallery-pdp-selector-group">
                    <label class="lirea-gallery-selector-label">SELECT FORMAT</label>
                    <div class="lirea-gallery-pill-row" id="lirea-gallery-format-pills">
                      <button type="button" class="lirea-gallery-pill-btn active" data-format="FRAMED PRINT">FRAMED PRINT</button>
                      <button type="button" class="lirea-gallery-pill-btn" data-format="CANVAS">CANVAS</button>
                      <button type="button" class="lirea-gallery-pill-btn" data-format="COLLECTOR HARDCOVER">HARDCOVER</button>
                      <button type="button" class="lirea-gallery-pill-btn" data-format="DIGITAL SANCTUARY">DIGITAL EBOOK</button>
                    </div>
                  </div>

                  <!-- Dimension / Size Selector Pills -->
                  <div class="lirea-gallery-pdp-selector-group">
                    <label class="lirea-gallery-selector-label">SELECT SIZE</label>
                    <div class="lirea-gallery-pill-row" id="lirea-gallery-size-pills">
                      <button type="button" class="lirea-gallery-pill-btn" data-size="40 x 50 CM">40 x 50 CM</button>
                      <button type="button" class="lirea-gallery-pill-btn active" data-size="50 x 70 CM">50 x 70 CM</button>
                      <button type="button" class="lirea-gallery-pill-btn" data-size="70 x 100 CM">70 x 100 CM</button>
                    </div>
                  </div>

                  <!-- Solid Black Primary CTA -->
                  <button type="button" class="lirea-gallery-add-to-bag-btn" id="lirea-gallery-add-to-bag-btn">
                    <span>ADD TO BAG</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  </button>

                  <!-- Accordion Notes -->
                  <div class="lirea-gallery-accordion-wrap">
                    <details class="lirea-gallery-accordion" open>
                      <summary>MASTERWORK SPECIFICATIONS</summary>
                      <p id="lirea-gallery-pdp-desc">Exclusively curated collector edition printed on 280gsm archival rag paper with fade-resistant mineral inks and hand-finished museum timber moulding.</p>
                    </details>
                    <details class="lirea-gallery-accordion">
                      <summary>DELIVERY &amp; SANCTUARY ACCESS</summary>
                      <p>White-glove courier dispatch within 48 hours. Digital edition and Whispersync audio stream unlocked instantly in your Liréa reader library upon checkout.</p>
                    </details>
                  </div>
                </div>
              </div>
            </div>

            <!-- Slide-Over Bag Drawer (YOUR BAG) -->
            <div class="lirea-gallery-bag-drawer" id="lirea-gallery-bag-drawer" aria-hidden="true">
              <div class="lirea-gallery-bag-backdrop" id="lirea-gallery-bag-backdrop"></div>
              <div class="lirea-gallery-bag-panel">
                <div class="lirea-gallery-bag-header">
                  <h3 class="lirea-gallery-bag-heading">YOUR BAG (<span id="lirea-gallery-bag-count">0</span>)</h3>
                  <button type="button" class="lirea-gallery-bag-close" id="lirea-gallery-bag-close-btn" aria-label="Close Bag">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>

                <div class="lirea-gallery-bag-items" id="lirea-gallery-bag-items-list">
                  <!-- Injected dynamically -->
                </div>

                <div class="lirea-gallery-bag-footer">
                  <div class="lirea-gallery-bag-subtotal-row">
                    <span>SUBTOTAL</span>
                    <span id="lirea-gallery-bag-subtotal">₹0</span>
                  </div>
                  <p class="lirea-gallery-bag-tax-note">Taxes and insured shipping calculated at next step.</p>
                  <button type="button" class="lirea-gallery-checkout-btn" id="lirea-gallery-checkout-btn">
                    <span>CHECKOUT</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </button>
                </div>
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
            <div class="lirea-museum-list" id="lirea-bs-list-container">
              ${this.renderListHTML()}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderShelvesHTML() {
    return this.books.map((book) => `
      <div class="lirea-ecom-card" data-bestseller-id="${book.id}">
        <div class="lirea-ecom-card-visual" data-book-action="open-detail" data-book-id="${book.id}">
          <div class="lirea-ecom-cover-wrap">
            <img class="lirea-ecom-cover-img" src="${book.coverUrl}" alt="${book.title}" loading="lazy" decoding="async" onerror="this.src='/covers/cover-fallback.svg'" />
          </div>
          <span class="lirea-ecom-tier-badge">${book.tierLabel}</span>
        </div>
        <div class="lirea-ecom-card-body">
          <span class="lirea-ecom-category-label">${book.category || 'CANON'}</span>
          <h4 class="lirea-ecom-book-title" title="${book.title}">${book.title}</h4>
          <p class="lirea-ecom-book-author">${book.author}</p>
          <div class="lirea-ecom-price-row">
            <div class="lirea-ecom-price-group">
              <span class="lirea-ecom-price-current">${book.price}</span>
              ${book.origPrice ? `<span class="lirea-ecom-price-orig">${book.origPrice}</span>` : ''}
            </div>
            <span class="lirea-ecom-save-pill">Premier Edition</span>
          </div>
          <div class="lirea-ecom-btn-row">
            <button type="button" class="lirea-ecom-btn-bag" data-book-action="open-detail" data-book-id="${book.id}">
              <span>Inspect Piece</span>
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

    const buttons = this.section.querySelectorAll('[data-bs-target]');
    buttons.forEach(btn => {
      const active = btn.getAttribute('data-bs-target') === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    const paneRotunda = document.getElementById('lirea-bs-pane-rotunda');
    const paneShelves = document.getElementById('lirea-bs-pane-shelves');
    const paneList = document.getElementById('lirea-bs-pane-list');

    if (paneRotunda) paneRotunda.style.display = mode === 'rotunda' ? 'block' : 'none';
    if (paneShelves) paneShelves.style.display = mode === 'shelves' ? 'block' : 'none';
    if (paneList) paneList.style.display = mode === 'list' ? 'block' : 'none';

    if (mode === 'rotunda') {
      this.initOrResizeCorridor();
    }
  }

  initOrResizeCorridor() {
    const stage = document.getElementById('lirea-bestseller-rotunda-stage');
    if (!stage) return;

    if (!this.isCorridorInitialized) {
      this.isCorridorInitialized = true;
      try {
        this.corridor = new ThreeDCorridorEngine(stage, {
          books: this.books,
          onProximityChange: (book, idx, isFocused) => {
            this.updateFloorPlacard(book, isFocused);
          },
          onFocusPiece: (book, idx) => {
            this.updateFloorPlacard(book, true);
            this.updateInstructionPrompt(true);
          },
          onOpenPiece: (book, idx) => {
            this.openSplitPDP(book);
          },
          onStepBack: () => {
            this.updateInstructionPrompt(false);
          }
        });
      } catch (err) {
        console.error('Failed to init ThreeDCorridorEngine:', err);
      }
    } else if (this.corridor && typeof this.corridor.resume === 'function') {
      this.corridor.resume();
    }
  }

  updateFloorPlacard(book, isFocused) {
    if (!book) return;
    const titleEl = document.getElementById('lirea-gallery-active-title');
    const linkEl = document.getElementById('lirea-gallery-enter-link');

    if (titleEl) titleEl.innerText = book.title;
    if (linkEl) {
      linkEl.innerHTML = isFocused ? '<span>CLICK TO OPEN IT &rarr;</span>' : '<span>ENTER THE COLLECTION &rarr;</span>';
    }
  }

  updateInstructionPrompt(isFocused) {
    const promptEl = document.getElementById('lirea-gallery-prompt-text');
    if (!promptEl) return;
    if (isFocused) {
      promptEl.innerHTML = 'CLICK THE BOOK TO OPEN IT &bull; ESC OR CLICK AWAY TO STEP BACK';
    } else {
      promptEl.innerHTML = 'SCROLL OR DRAG TO WALK AROUND &bull; CLICK A BOOK TO LOOK CLOSER';
    }
  }

  bindCorridorControls() {
    const prevBtn = document.getElementById('lirea-gallery-prev-btn');
    const nextBtn = document.getElementById('lirea-gallery-next-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.corridor) this.corridor.prev();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (this.corridor) this.corridor.next();
      });
    }

    // Clicking floor placard focuses or opens active book
    const centerFloor = document.getElementById('lirea-gallery-floor-center');
    if (centerFloor) {
      centerFloor.addEventListener('click', () => {
        if (this.corridor) {
          if (this.corridor.isFocused) {
            const idx = this.corridor.focusedIndex;
            if (this.books[idx]) {
              this.openSplitPDP(this.books[idx]);
            }
          } else {
            const nearestIdx = this.corridor.getNearestArtworkIndex();
            this.corridor.focusOnPiece(nearestIdx);
          }
        }
      });
    }

    // Shelves card clicks
    this.section.addEventListener('click', (e) => {
      const target = e.target.closest('[data-book-action="open-detail"]');
      if (target) {
        const bookId = target.getAttribute('data-book-id');
        const book = this.books.find(b => b.id === bookId);
        if (book) {
          this.openSplitPDP(book);
        }
      }
    });
  }

  openSplitPDP(book) {
    this.selectedBook = book;
    const pdp = document.getElementById('lirea-gallery-split-pdp');
    if (!pdp) return;

    // Populate fields
    const imgEl = document.getElementById('lirea-gallery-pdp-img');
    const titleEl = document.getElementById('lirea-gallery-pdp-title');
    const artistEl = document.getElementById('lirea-gallery-pdp-artist');
    const priceEl = document.getElementById('lirea-gallery-pdp-price');
    const descEl = document.getElementById('lirea-gallery-pdp-desc');

    if (imgEl) imgEl.src = book.coverUrl;
    if (titleEl) titleEl.innerText = book.title;
    if (artistEl) artistEl.innerText = book.author;
    if (priceEl) priceEl.innerText = book.price;
    if (descEl) descEl.innerText = book.description;

    // Fade / slide in
    pdp.classList.add('active');
    pdp.setAttribute('aria-hidden', 'false');
  }

  closeSplitPDP() {
    const pdp = document.getElementById('lirea-gallery-split-pdp');
    if (!pdp) return;
    pdp.classList.remove('active');
    pdp.setAttribute('aria-hidden', 'true');

    if (this.corridor) {
      this.corridor.stepBack();
    }
  }

  bindPDPEvents() {
    const closeBtn = document.getElementById('lirea-gallery-pdp-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.closeSplitPDP();
      });
    }

    // Format selection
    const formatBtns = document.querySelectorAll('#lirea-gallery-format-pills .lirea-gallery-pill-btn');
    formatBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        formatBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedFormat = btn.getAttribute('data-format');
      });
    });

    // Size selection
    const sizeBtns = document.querySelectorAll('#lirea-gallery-size-pills .lirea-gallery-pill-btn');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedSize = btn.getAttribute('data-size');
      });
    });

    // Frame color dots
    const frameDots = document.querySelectorAll('.lirea-pdp-frame-dot');
    frameDots.forEach(dot => {
      dot.addEventListener('click', () => {
        frameDots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        const frameColor = dot.getAttribute('data-frame-color');
        const frameEl = document.querySelector('.lirea-gallery-pdp-artwork-frame');
        if (frameEl) {
          if (frameColor === 'white') {
            frameEl.style.borderColor = '#E5E5E8';
          } else if (frameColor === 'oak') {
            frameEl.style.borderColor = '#C49A6C';
          } else {
            frameEl.style.borderColor = '#18181B';
          }
        }
      });
    });

    // ADD TO BAG CTA
    const addBagBtn = document.getElementById('lirea-gallery-add-to-bag-btn');
    if (addBagBtn) {
      addBagBtn.addEventListener('click', () => {
        if (!this.selectedBook) return;
        this.addToBag(this.selectedBook, this.selectedFormat, this.selectedSize);
        this.openBagDrawer();
      });
    }
  }

  addToBag(book, format, size) {
    const existing = this.bagItems.find(item => item.book.id === book.id && item.format === format && item.size === size);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.bagItems.push({
        book,
        format,
        size,
        quantity: 1
      });
    }
    this.renderBagItems();
  }

  renderBagItems() {
    const list = document.getElementById('lirea-gallery-bag-items-list');
    const countEl = document.getElementById('lirea-gallery-bag-count');
    const subtotalEl = document.getElementById('lirea-gallery-bag-subtotal');
    if (!list) return;

    const totalCount = this.bagItems.reduce((acc, i) => acc + i.quantity, 0);
    if (countEl) countEl.innerText = totalCount;

    if (this.bagItems.length === 0) {
      list.innerHTML = `
        <div class="lirea-gallery-bag-empty">
          <p>Your bag is currently empty.</p>
        </div>
      `;
      if (subtotalEl) subtotalEl.innerText = '₹0';
      return;
    }

    list.innerHTML = this.bagItems.map((item, idx) => `
      <div class="lirea-gallery-bag-item" data-item-idx="${idx}">
        <img class="lirea-gallery-bag-thumb" src="${item.book.coverUrl}" alt="${item.book.title}" />
        <div class="lirea-gallery-bag-item-info">
          <h4 class="lirea-gallery-bag-item-title">${item.book.title}</h4>
          <p class="lirea-gallery-bag-item-author">${item.book.author}</p>
          <span class="lirea-gallery-bag-item-spec">${item.format} &bull; ${item.size}</span>
          <div class="lirea-gallery-bag-item-bottom">
            <div class="lirea-gallery-bag-qty">
              <button type="button" class="lirea-qty-btn minus" data-action="decrease" data-idx="${idx}">-</button>
              <span>${item.quantity}</span>
              <button type="button" class="lirea-qty-btn plus" data-action="increase" data-idx="${idx}">+</button>
            </div>
            <span class="lirea-gallery-bag-item-price">${item.book.price}</span>
          </div>
        </div>
      </div>
    `).join('');

    let subtotal = 0;
    this.bagItems.forEach(item => {
      const num = parseInt(item.book.price.replace(/[^\d]/g, ''), 10) || 0;
      subtotal += num * item.quantity;
    });
    if (subtotalEl) {
      subtotalEl.innerText = subtotal > 0 ? `₹${subtotal.toLocaleString()}` : 'FREE';
    }
  }

  openBagDrawer() {
    const drawer = document.getElementById('lirea-gallery-bag-drawer');
    if (!drawer) return;
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  closeBagDrawer() {
    const drawer = document.getElementById('lirea-gallery-bag-drawer');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  bindBagEvents() {
    const closeBtn = document.getElementById('lirea-gallery-bag-close-btn');
    const backdrop = document.getElementById('lirea-gallery-bag-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeBagDrawer());
    if (backdrop) backdrop.addEventListener('click', () => this.closeBagDrawer());

    const list = document.getElementById('lirea-gallery-bag-items-list');
    if (list) {
      list.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;
        const action = actionBtn.getAttribute('data-action');
        const idx = parseInt(actionBtn.getAttribute('data-idx'), 10);
        if (isNaN(idx) || !this.bagItems[idx]) return;

        if (action === 'increase') {
          this.bagItems[idx].quantity += 1;
        } else if (action === 'decrease') {
          this.bagItems[idx].quantity -= 1;
          if (this.bagItems[idx].quantity <= 0) {
            this.bagItems.splice(idx, 1);
          }
        }
        this.renderBagItems();
      });
    }

    const checkoutBtn = document.getElementById('lirea-gallery-checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (this.bagItems.length === 0) return;
        const first = this.bagItems[0];
        window.location.href = `/book.html?id=${encodeURIComponent(first.book.slug || first.book.id)}`;
      });
    }
  }
}

export function initBestsellerShowcase() {
  const section = document.getElementById('ph-bestsellers-section');
  if (section) {
    return new BestsellerShowcaseController();
  }
  return null;
}
