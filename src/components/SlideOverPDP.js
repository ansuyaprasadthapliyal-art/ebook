// ========================================================
// Liréa Books — Slide-Over Book Detail Drawer (PDP Overlay)
// Inspired by Shutabug.com Slide-Over PDP Overlay Architecture
// ========================================================

export class SlideOverPDP {
  constructor() {
    this.isOpen = false;
    this.currentBook = null;
    this.selectedFormat = 'ebook';
    this.init();
  }

  init() {
    let drawer = document.getElementById('lirea-pdp-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'lirea-pdp-drawer';
      drawer.className = 'lirea-pdp-drawer';
      drawer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(drawer);
    }

    drawer.innerHTML = `
      <div class="lirea-pdp-backdrop" id="lirea-pdp-backdrop"></div>
      <div class="lirea-pdp-panel" role="dialog" aria-modal="true" aria-labelledby="lirea-pdp-title">
        <!-- Close Bar -->
        <div class="lirea-pdp-topbar">
          <button type="button" class="lirea-pdp-back-btn" id="lirea-pdp-back-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            <span>BACK TO SANCTUARY</span>
          </button>
          <button type="button" class="lirea-pdp-close-btn" id="lirea-pdp-close-btn" aria-label="Close Book Details">✕</button>
        </div>

        <!-- Two-Column Content Body -->
        <div class="lirea-pdp-content">
          <!-- LEFT: BOOK COVER & VISUAL STAGE -->
          <div class="lirea-pdp-visual-col">
            <div class="lirea-pdp-cover-wrap">
              <img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" id="lirea-pdp-cover-img" class="lirea-pdp-cover-img" />
              <div class="lirea-pdp-cover-glow"></div>
            </div>
            <div class="lirea-pdp-look-inside-bar">
              <button type="button" class="lirea-pdp-preview-pill" id="lirea-pdp-look-inside-btn">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
                <span>LOOK INSIDE SAMPLE</span>
              </button>
              <button type="button" class="lirea-pdp-favorite-btn" id="lirea-pdp-favorite-btn" aria-label="Save to Vault">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              </button>
            </div>
          </div>

          <!-- RIGHT: METADATA, FORMATS & STORE PURCHASE -->
          <div class="lirea-pdp-details-col">
            <div class="lirea-pdp-category-tag" id="lirea-pdp-category">PHILOSOPHY &amp; STOICISM</div>
            <h1 class="lirea-pdp-title" id="lirea-pdp-title">Meditations</h1>
            <div class="lirea-pdp-author-row">
              <span class="lirea-pdp-by">by</span>
              <span class="lirea-pdp-author-name" id="lirea-pdp-author">Marcus Aurelius</span>
              <span class="lirea-pdp-verified-badge" title="Verified Classical Manuscript">✓</span>
            </div>

            <p class="lirea-pdp-synopsis" id="lirea-pdp-synopsis">
              The private spiritual reflections of the Roman Emperor Marcus Aurelius, offering timeless guidance on resilience, reason, and emotional sovereignty.
            </p>

            <div class="lirea-pdp-price-row">
              <span class="lirea-pdp-price" id="lirea-pdp-price">FREE</span>
              <span class="lirea-pdp-tier-pill" id="lirea-pdp-tier-pill">Sanctuary Public Edition</span>
            </div>

            <!-- FORMAT SELECTION (Matching Shutabug Material/Frame selector) -->
            <div class="lirea-pdp-section">
              <label class="lirea-pdp-section-label">SELECT EDITION</label>
              <div class="lirea-pdp-format-grid" id="lirea-pdp-format-grid">
                <button type="button" class="lirea-pdp-format-btn active" data-format="ebook">
                  <span class="format-name">Digital Sanctuary eBook</span>
                  <span class="format-meta">Instant Access &bull; EPUB + PDF</span>
                </button>
                <button type="button" class="lirea-pdp-format-btn" data-format="audio">
                  <span class="format-name">Whispersync Audio</span>
                  <span class="format-meta">Studio Narration &bull; Spatial Sound</span>
                </button>
                <button type="button" class="lirea-pdp-format-btn" data-format="leather">
                  <span class="format-name">Leatherbound Hardcover</span>
                  <span class="format-meta">Gold Foil Spine &bull; Ships Worldwide</span>
                </button>
              </div>
            </div>

            <!-- ACTION CTA BUTTONS -->
            <div class="lirea-pdp-actions">
              <button type="button" class="lirea-pdp-primary-cta" id="lirea-pdp-primary-cta">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span id="lirea-pdp-cta-text">START READING NOW</span>
              </button>
              <button type="button" class="lirea-pdp-secondary-cta" id="lirea-pdp-full-page-btn">
                <span>View Full Product Page</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
              </button>
            </div>

            <!-- ACCORDIONS (Paper & Sizes, Shipping, Authenticity) -->
            <div class="lirea-pdp-accordions">
              <details class="lirea-pdp-accordion" open>
                <summary><span>Overview &amp; Provenance</span><span class="chevron">+</span></summary>
                <div class="lirea-pdp-accordion-body" id="lirea-pdp-provenance-body">
                  Curated and formatted for the Liréa Sanctuary Reader. Complete with interactive table of contents, typography scaling, night/sepia tones, and cross-device sync.
                </div>
              </details>
              <details class="lirea-pdp-accordion">
                <summary><span>Whispersync &amp; Device Compatibility</span><span class="chevron">+</span></summary>
                <div class="lirea-pdp-accordion-body">
                  Syncs your active reading chapter, margin notes, and bookmarks automatically across your laptop, iPad, iPhone, and Android browser tabs.
                </div>
              </details>
              <details class="lirea-pdp-accordion">
                <summary><span>Reader Support &amp; Guarantee</span><span class="chevron">+</span></summary>
                <div class="lirea-pdp-accordion-body">
                  100% DRM-free offline reading support. If you have questions or formatting feedback, contact support@lireabooks.me.
                </div>
              </details>
            </div>

          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const backdrop = document.getElementById('lirea-pdp-backdrop');
    const closeBtn = document.getElementById('lirea-pdp-close-btn');
    const backBtn = document.getElementById('lirea-pdp-back-btn');
    const primaryCta = document.getElementById('lirea-pdp-primary-cta');
    const fullPageBtn = document.getElementById('lirea-pdp-full-page-btn');
    const lookInsideBtn = document.getElementById('lirea-pdp-look-inside-btn');

    const handleClose = () => this.close();

    if (backdrop) backdrop.addEventListener('click', handleClose);
    if (closeBtn) closeBtn.addEventListener('click', handleClose);
    if (backBtn) backBtn.addEventListener('click', handleClose);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });

    // Format selection
    const formatBtns = document.querySelectorAll('.lirea-pdp-format-btn');
    formatBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        formatBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedFormat = btn.getAttribute('data-format');
        this.updateFormatPricing();
      });
    });

    // Primary CTA click
    if (primaryCta) {
      primaryCta.addEventListener('click', () => {
        if (!this.currentBook) return;
        const bookId = this.currentBook.id || this.currentBook.slug;
        const slug = this.currentBook.slug || this.currentBook.id;
        const isFree = this.currentBook.tier === 'free' || this.currentBook.price === 'FREE';
        if (isFree && bookId) {
          try {
            const list = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
            if (Array.isArray(list) && !list.includes(bookId)) {
              list.push(bookId);
              localStorage.setItem('lirea_purchased_books_v1', JSON.stringify(list));
            }
          } catch (_) {}
          if (window.__lireaSupabase && typeof window.__lireaSupabase.rpc === 'function') {
            window.__lireaSupabase.rpc('unlock_free_book', { p_book_id: bookId }).catch(() => {});
          }
        }
        this.close();
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(slug);
        } else {
          window.location.href = `/book.html?id=${encodeURIComponent(slug)}`;
        }
      });
    }

    // Full page link
    if (fullPageBtn) {
      fullPageBtn.addEventListener('click', () => {
        if (!this.currentBook) return;
        const slug = this.currentBook.slug || this.currentBook.id;
        window.location.href = `/book.html?id=${encodeURIComponent(slug)}`;
      });
    }

    if (lookInsideBtn) {
      lookInsideBtn.addEventListener('click', () => {
        if (!this.currentBook) return;
        const slug = this.currentBook.slug || this.currentBook.id;
        this.close();
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(slug);
        }
      });
    }
  }

  updateFormatPricing() {
    const priceEl = document.getElementById('lirea-pdp-price');
    const ctaText = document.getElementById('lirea-pdp-cta-text');
    if (!this.currentBook) return;

    const isFree = this.currentBook.tier === 'free' || this.currentBook.price === 'FREE';

    if (this.selectedFormat === 'ebook') {
      if (priceEl) priceEl.textContent = isFree ? 'FREE' : '₹149.00';
      if (ctaText) ctaText.textContent = isFree ? 'START READING NOW' : 'PURCHASE EBOOK (₹149)';
    } else if (this.selectedFormat === 'audio') {
      if (priceEl) priceEl.textContent = '₹299.00';
      if (ctaText) ctaText.textContent = 'ADD AUDIO EDITION (₹299)';
    } else if (this.selectedFormat === 'leather') {
      if (priceEl) priceEl.textContent = '₹1,499.00';
      if (ctaText) ctaText.textContent = 'ORDER HARDCOVER (₹1,499)';
    }
  }

  open(book) {
    if (!book) return;
    this.currentBook = book;
    this.isOpen = true;

    const drawer = document.getElementById('lirea-pdp-drawer');
    const coverImg = document.getElementById('lirea-pdp-cover-img');
    const titleEl = document.getElementById('lirea-pdp-title');
    const authorEl = document.getElementById('lirea-pdp-author');
    const catEl = document.getElementById('lirea-pdp-category');
    const synopsisEl = document.getElementById('lirea-pdp-synopsis');
    const priceEl = document.getElementById('lirea-pdp-price');
    const tierPill = document.getElementById('lirea-pdp-tier-pill');

    if (coverImg) {
      coverImg.src = book.coverUrl || book.cover || '/covers/book-focus-architecture.jpg';
      coverImg.alt = book.title || 'Book cover';
    }
    if (titleEl) titleEl.textContent = book.title || 'Untitled Book';
    if (authorEl) authorEl.textContent = book.author || 'Author';
    if (catEl) catEl.textContent = (book.category || book.tierLabel || 'CURATED MASTERWORK').toUpperCase();
    if (synopsisEl) synopsisEl.textContent = book.description || 'Full synopsis and reader notes available in the sanctuary.';
    if (tierPill) tierPill.textContent = book.tierLabel || (book.tier === 'free' ? 'Public Domain' : 'Premier Release');

    this.selectedFormat = 'ebook';
    this.updateFormatPricing();

    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('lirea-pdp-active');
  }

  close() {
    this.isOpen = false;
    const drawer = document.getElementById('lirea-pdp-drawer');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('lirea-pdp-active');
  }
}

export function initSlideOverPDP() {
  if (typeof window !== 'undefined') {
    const pdp = new SlideOverPDP();
    window.__lireaSlideOverPDP = pdp;
    window.__lireaOpenSlideOverPDP = (book) => pdp.open(book);
  }
}
