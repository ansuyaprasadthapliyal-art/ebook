// ========================================================
// Liréa Books — 3D Rotunda Room Interactive Placard
// Inspired by Shutabug.com 3D Gallery Alcove Placards
// ========================================================

export class RotundaPlacard {
  constructor(carouselStage) {
    this.stage = carouselStage;
    this.currentBook = null;
    this.currentIndex = 0;
    this.init();
  }

  init() {
    let wrap = document.getElementById('lirea-rotunda-placard-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'lirea-rotunda-placard-wrap';
      wrap.className = 'lirea-rotunda-placard-wrap';
      
      const parent = this.stage.closest('.lirea-3d-stage-wrapper') || this.stage.parentNode;
      if (parent) {
        parent.appendChild(wrap);
      }
    }

    wrap.innerHTML = `
      <div class="lirea-rotunda-nav-controls">
        <button type="button" class="lirea-rotunda-arrow-btn prev" id="lirea-rotunda-prev-btn" aria-label="Previous Alcove">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        </button>
        <button type="button" class="lirea-rotunda-arrow-btn next" id="lirea-rotunda-next-btn" aria-label="Next Alcove">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </button>
      </div>

      <div class="lirea-rotunda-placard-center" id="lirea-rotunda-placard-center">
        <span class="lirea-rotunda-kicker">YOU ARE WALKING PAST</span>
        <h2 class="lirea-rotunda-title" id="lirea-rotunda-active-title">The Attention Advantage</h2>
        <div class="lirea-rotunda-meta">
          <span class="lirea-rotunda-author" id="lirea-rotunda-active-author">Shivam Thapliyal</span>
          <span class="lirea-rotunda-dot">•</span>
          <span class="lirea-rotunda-tier" id="lirea-rotunda-active-tier">Premier Edition</span>
        </div>
        <button type="button" class="lirea-rotunda-action-btn" id="lirea-rotunda-enter-btn">
          <span>ENTER THE SANCTUARY</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </button>
      </div>

      <div class="lirea-rotunda-prompt-wrap">
        <span class="lirea-rotunda-prompt">SCROLL OR DRAG TO ROTATE SHELVES &bull; CLICK A BOOK TO LOOK CLOSER</span>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const prevBtn = document.getElementById('lirea-rotunda-prev-btn');
    const nextBtn = document.getElementById('lirea-rotunda-next-btn');
    const enterBtn = document.getElementById('lirea-rotunda-enter-btn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (window.__lirea3DCarousel && typeof window.__lirea3DCarousel.prev === 'function') {
          window.__lirea3DCarousel.prev();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (window.__lirea3DCarousel && typeof window.__lirea3DCarousel.next === 'function') {
          window.__lirea3DCarousel.next();
        }
      });
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        if (this.currentBook) {
          if (typeof window.__lireaOpenSlideOverPDP === 'function') {
            window.__lireaOpenSlideOverPDP(this.currentBook);
          } else {
            const slug = this.currentBook.slug || this.currentBook.id;
            window.location.href = `/book.html?id=${encodeURIComponent(slug)}`;
          }
        }
      });
    }
  }

  updateBook(book, index) {
    if (!book) return;
    this.currentBook = book;
    this.currentIndex = index;

    const titleEl = document.getElementById('lirea-rotunda-active-title');
    const authorEl = document.getElementById('lirea-rotunda-active-author');
    const tierEl = document.getElementById('lirea-rotunda-active-tier');

    if (titleEl) {
      titleEl.textContent = book.title || 'Untitled';
    }
    if (authorEl) {
      authorEl.textContent = book.author || 'Unknown Author';
    }
    if (tierEl) {
      tierEl.textContent = book.tierLabel || (book.tier === 'free' ? 'Public Domain Edition' : 'Collector Edition');
    }
  }
}

export function initRotundaPlacard(stage) {
  if (typeof window !== 'undefined') {
    window.__lireaRotundaPlacard = new RotundaPlacard(stage);
  }
}
