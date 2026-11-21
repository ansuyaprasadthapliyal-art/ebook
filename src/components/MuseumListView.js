// ========================================================
// Liréa Books — Museum Editorial List View Component
// Inspired by Shutabug.com Museum-Grade Editorial List Mode
// ========================================================

export class MuseumListView {
  constructor() {
    this.container = null;
    this.books = [];
    this.init();
  }

  init() {
    let wrap = document.getElementById('lirea-museum-list-view');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'lirea-museum-list-view';
      wrap.className = 'lirea-museum-list-view max-w-5xl mx-auto px-4 sm:px-6 py-12';
      wrap.style.display = 'none';

      // Place as a top-level child of main or body, completely outside rotunda hero
      const main = document.getElementById('main-site') || document.querySelector('main') || document.body;
      const shelves = document.getElementById('lirea-ecommerce-store');
      if (shelves && shelves.parentNode) {
        shelves.parentNode.insertBefore(wrap, shelves);
      } else {
        main.appendChild(wrap);
      }
    }
    this.container = wrap;

    window.__lireaRenderMuseumList = () => this.render();
  }

  getCuratedBooks() {
    // If 3D carousel books are accessible, reuse them, or pull from global real books
    if (window.__lirea3DCarousel && window.__lirea3DCarousel.books && window.__lirea3DCarousel.books.length > 0) {
      return window.__lirea3DCarousel.books;
    }
    if (window.realBooksCatalog && Array.isArray(window.realBooksCatalog)) {
      return window.realBooksCatalog.slice(0, 24);
    }
    return [
      { id: 'the-attention-advantage', slug: 'the-attention-advantage', title: 'The Attention Advantage', author: 'Shivam Thapliyal', category: 'Neuro-Architecture & Focus', price: 'FREE', coverUrl: '/covers/book-focus-architecture.jpg' },
      { id: 'the-great-gatsby', slug: 'the-great-gatsby', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic Literature', price: '₹149', coverUrl: '/covers/book-paid-5.jpg' },
      { id: 'think-and-grow-rich', slug: 'think-and-grow-rich', title: 'Think and Grow Rich', author: 'Napoleon Hill', category: 'Wealth Philosophy', price: '₹149', coverUrl: '/covers/book-paid-2.jpg' },
      { id: 'the-adventures-of-sherlock-holmes', slug: 'the-adventures-of-sherlock-holmes', title: 'The Adventures of Sherlock Holmes', author: 'Sir Arthur Conan Doyle', category: 'Mystery & Logic', price: '₹149', coverUrl: '/covers/book-paid-6.jpg' },
      { id: 'the-republic', slug: 'the-republic', title: 'The Republic', author: 'Plato', category: 'Classical Philosophy', price: 'FREE', coverUrl: '/covers/bestseller-79.jpg' },
      { id: 'war-and-peace', slug: 'war-and-peace', title: 'War and Peace', author: 'Leo Tolstoy', category: 'Historical Epic', price: 'FREE', coverUrl: '/covers/book-free-11.jpg' },
      { id: 'pride-and-prejudice', slug: 'pride-and-prejudice', title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Victorian Classics', price: 'FREE', coverUrl: '/covers/bestseller-78.jpg' },
      { id: 'the-art-of-war', slug: 'the-art-of-war', title: 'The Art of War', author: 'Sun Tzu', category: 'Strategic Philosophy', price: 'FREE', coverUrl: '/covers/the-art-of-war.jpg' }
    ];
  }

  render() {
    if (!this.container) return;
    const books = this.getCuratedBooks();

    this.container.innerHTML = `
      <div class="lirea-museum-header">
        <div class="lirea-museum-header-left">
          <span class="lirea-museum-kicker">EDITORIAL CATALOGUE</span>
          <h2 class="lirea-museum-heading">CURATED MASTERWORKS</h2>
        </div>
        <div class="lirea-museum-header-right">
          <span class="lirea-museum-count">${books.length} EDITIONS</span>
        </div>
      </div>

      <div class="lirea-museum-rows">
        ${books.map((book, idx) => `
          <div class="lirea-museum-row" data-book-id="${book.id || book.slug}" tabindex="0" role="button" aria-label="Inspect ${book.title}">
            <div class="lirea-museum-col-cover">
              <div class="lirea-museum-cover-wrap">
                <img src="${book.coverUrl || book.cover || '/covers/book-focus-architecture.jpg'}" alt="${book.title}" loading="lazy" class="lirea-museum-cover-img" />
              </div>
            </div>
            <div class="lirea-museum-col-info">
              <span class="lirea-museum-row-num">#${(idx + 1).toString().padStart(2, '0')}</span>
              <h3 class="lirea-museum-row-title">${book.title}</h3>
              <p class="lirea-museum-row-author">${book.author}</p>
              <p class="lirea-museum-row-category">${book.category || book.tierLabel || 'Boutique Sanctuary Edition'}</p>
            </div>
            <div class="lirea-museum-col-action">
              <span class="lirea-museum-row-price">${book.price || (book.tier === 'free' ? 'FREE' : '₹149')}</span>
              <span class="lirea-museum-row-arrow">→</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Bind row clicks
    this.container.querySelectorAll('.lirea-museum-row').forEach(row => {
      row.addEventListener('click', () => {
        const bookId = row.getAttribute('data-book-id');
        const found = books.find(b => (b.id || b.slug) === bookId);
        if (found) {
          if (typeof window.__lireaOpenSlideOverPDP === 'function') {
            window.__lireaOpenSlideOverPDP(found);
          } else {
            window.location.href = `/book.html?id=${encodeURIComponent(found.slug || found.id)}`;
          }
        }
      });

      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          row.click();
        }
      });
    });
  }
}

export function initMuseumListView() {
  if (typeof window !== 'undefined') {
    window.__lireaMuseumListView = new MuseumListView();
  }
}
