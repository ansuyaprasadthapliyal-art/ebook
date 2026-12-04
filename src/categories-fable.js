import catalog from './admin/real_books_catalog.json';
import { initSlideOverPDP } from './components/SlideOverPDP.js';
import { initHomeMarquee } from './components/home-marquee.js';

function getRealJpgBooks() {
  const seen = new Set();
  return catalog.filter((book) => {
    const cover = book.coverUrl || book.cover || '';
    if (!cover.startsWith('/covers/')) return false;
    if (!/\.(jpg|jpeg|png|webp)$/i.test(cover)) return false;
    if (cover.includes('logo-seal')) return false;
    if (seen.has(cover)) return false;
    seen.add(cover);
    return true;
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildShelves(books) {
  const usedIds = new Set();
  const take = (predicate, limit = 10) => {
    const matches = books.filter((b) => !usedIds.has(b.id) && predicate(b)).slice(0, limit);
    matches.forEach((b) => usedIds.add(b.id));
    return matches;
  };

  const featured = take((b) => b.tier === 'paid' || (b.rating && b.rating >= 4.9), 10);
  const classics1 = take((b) => b.category === 'Classics', 10);
  const comics = take((b) => b.category === 'Comics & Manga', 10);
  const fantasy = take((b) => /fantasy|fable|fairy|folklore/i.test(b.category || ''), 10);
  const mystery = take((b) => /mystery|adventure|historical/i.test(b.category || ''), 10);
  const strategy = take((b) => /philosophy|finance|strategy|math/i.test(b.category || ''), 10);
  const classics2 = take((b) => b.category === 'Classics', 10);
  const classics3 = take((b) => b.category === 'Classics', 10);

  return [
    {
      id: 'most-popular',
      title: 'Most Popular on Liréa',
      subtitle: 'Top curated editions and reader favorites across the sanctuary',
      books: featured.length >= 6 ? featured : books.slice(0, 10)
    },
    {
      id: 'classics',
      title: 'Classic Literature',
      subtitle: 'Timeless novels and foundational works in crisp 2:3 editions',
      books: classics1
    },
    {
      id: 'comics-manga',
      title: 'Comics & Graphic Stories',
      subtitle: 'Illustrated editions, visual storytelling, and collector issues',
      books: comics
    },
    {
      id: 'fantasy-folklore',
      title: 'Fantasy, Fables & Folklore',
      subtitle: 'Enchanting worlds, timeless fables, and imaginative adventures',
      books: fantasy.length >= 4 ? fantasy : classics2.slice(0, 8)
    },
    {
      id: 'mystery-adventure',
      title: 'Mystery & Historical Adventure',
      subtitle: 'Stay up late with classic suspense, voyages, and intrigue',
      books: mystery.length >= 4 ? mystery : classics3.slice(0, 8)
    },
    {
      id: 'philosophy-strategy',
      title: 'Philosophy, Strategy & Wealth',
      subtitle: 'Mental models, Stoic essays, and enduring founder playbooks',
      books: strategy.length >= 4 ? strategy : books.slice(10, 20)
    },
    {
      id: 'world-masterworks',
      title: 'World Masterworks',
      subtitle: 'Essential reading from global literary traditions',
      books: classics2
    },
    {
      id: 'deep-reading',
      title: 'Weekend Deep Reads',
      subtitle: 'Picked for quiet mornings and distraction-free focus',
      books: classics3
    }
  ].filter((s) => s.books && s.books.length > 0);
}

function renderBookCard(book) {
  return `
    <a class="fbk-book-card"
       href="/book.html?id=${encodeURIComponent(book.id)}"
       data-book-id="${escapeHtml(book.id)}">
      <div class="fbk-book-cover-wrap">
        <img src="${escapeHtml(book.coverUrl)}"
             alt="${escapeHtml(book.title)}"
             width="162" height="243"
             loading="lazy" decoding="async" />
      </div>
      <div class="fbk-book-title">${escapeHtml(book.title)}</div>
      <div class="fbk-book-author">${escapeHtml(book.author || 'Liréa Edition')}</div>
    </a>
  `;
}

function renderValuePropsSection() {
  return `
    <section class="fbk-value-section" aria-label="What's different about reading on Liréa">
      <h2 class="fbk-shelf-h2">What’s different about reading on Liréa</h2>
      <div class="fbk-value-grid">
        <article class="fbk-value-card">
          <div class="fbk-value-art">
            <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
              <rect x="16" y="20" width="88" height="80" rx="18" fill="#EBE7D9" />
              <circle cx="46" cy="54" r="14" fill="#4F8111" />
              <rect x="66" y="42" width="26" height="8" rx="4" fill="#1B1A1B" />
              <rect x="66" y="56" width="20" height="8" rx="4" fill="#746E72" />
              <rect x="30" y="76" width="60" height="10" rx="5" fill="#FFFFFF" />
            </svg>
          </div>
          <div class="fbk-value-copy">
            <h3>Distraction-free sanctuary</h3>
            <p>Read in crisp serif typography with instant theme, margin, and font controls.</p>
          </div>
        </article>

        <article class="fbk-value-card">
          <div class="fbk-value-art">
            <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
              <circle cx="60" cy="60" r="42" fill="#E8F1DC" />
              <path d="M40 64L54 78L82 46" stroke="#4F8111" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </div>
          <div class="fbk-value-copy">
            <h3>Whispersync everywhere</h3>
            <p>Pick up right where you left off across desktop, tablet, and mobile—even offline.</p>
          </div>
        </article>

        <article class="fbk-value-card">
          <div class="fbk-value-art">
            <svg width="110" height="110" viewBox="0 0 120 120" fill="none" aria-hidden="true">
              <rect x="24" y="18" width="52" height="76" rx="8" fill="#1B1A1B" />
              <rect x="44" y="28" width="52" height="76" rx="8" fill="#F4A261" />
              <rect x="54" y="42" width="32" height="6" rx="3" fill="#1B1A1B" />
              <rect x="54" y="54" width="24" height="6" rx="3" fill="#1B1A1B" />
            </svg>
          </div>
          <div class="fbk-value-copy">
            <h3>Instant X-Ray &amp; Audio</h3>
            <p>Switch seamlessly between reading, ambient soundscapes, and narration.</p>
          </div>
        </article>
      </div>
    </section>
  `;
}

function renderShelves(shelves) {
  const container = document.getElementById('fbk-shelves-container');
  if (!container) return;

  let html = '';
  shelves.forEach((shelf, idx) => {
    html += `
      <section class="fbk-shelf" id="shelf-${escapeHtml(shelf.id)}">
        <div class="fbk-shelf-header">
          <div>
            <h2 class="fbk-shelf-h2">${escapeHtml(shelf.title)}</h2>
            ${shelf.subtitle ? `<p class="fbk-shelf-sub">${escapeHtml(shelf.subtitle)}</p>` : ''}
          </div>
          <div class="fbk-shelf-arrows">
            <button type="button" class="fbk-arrow-btn" data-dir="prev" data-target="track-${escapeHtml(shelf.id)}" aria-label="Previous books" disabled>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <button type="button" class="fbk-arrow-btn" data-dir="next" data-target="track-${escapeHtml(shelf.id)}" aria-label="Next books">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
        <div class="fbk-shelf-track" id="track-${escapeHtml(shelf.id)}" role="region" aria-label="${escapeHtml(shelf.title)}">
          ${shelf.books.map(renderBookCard).join('')}
        </div>
      </section>
    `;

    if (idx === 0) {
      html += renderValuePropsSection();
    }
  });

  container.innerHTML = html;

  // Bind carousel prev/next buttons (1 card stride = 192px)
  container.querySelectorAll('.fbk-arrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const track = document.getElementById(btn.dataset.target);
      if (!track) return;
      const delta = btn.dataset.dir === 'next' ? 192 * 2 : -192 * 2;
      track.scrollBy({ left: delta, behavior: 'smooth' });
    });
  });

  container.querySelectorAll('.fbk-shelf-track').forEach((track) => {
    const syncButtons = () => {
      const shelf = track.closest('.fbk-shelf');
      if (!shelf) return;
      const prevBtn = shelf.querySelector('[data-dir="prev"]');
      const nextBtn = shelf.querySelector('[data-dir="next"]');
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    track.addEventListener('scroll', syncButtons, { passive: true });
    syncButtons();
  });
}

function initSearchModal(books, openBookFn) {
  const trigger = document.getElementById('fbk-search-trigger');
  const backdrop = document.getElementById('fbk-modal-backdrop');
  const closeBtn = document.getElementById('fbk-modal-close');
  const input = document.getElementById('fbk-modal-input');
  const results = document.getElementById('fbk-modal-results');
  if (!trigger || !backdrop || !input || !results) return;

  const renderMatches = (q) => {
    const query = q.trim().toLowerCase();
    const matched = query
      ? books
          .filter(
            (b) =>
              (b.title && b.title.toLowerCase().includes(query)) ||
              (b.author && b.author.toLowerCase().includes(query)) ||
              (b.category && b.category.toLowerCase().includes(query))
          )
          .slice(0, 18)
      : books.slice(0, 12);

    if (!matched.length) {
      results.innerHTML = `<div class="fbk-modal-empty">No matching books found for “${escapeHtml(q)}”.</div>`;
      return;
    }

    results.innerHTML = matched
      .map(
        (b) => `
      <a class="fbk-book-card" style="width:100%;" href="/book.html?id=${encodeURIComponent(b.id)}" data-book-id="${escapeHtml(b.id)}">
        <div class="fbk-book-cover-wrap" style="width:100%;height:auto;">
          <img src="${escapeHtml(b.coverUrl)}" alt="${escapeHtml(b.title)}" width="162" height="243" loading="lazy" />
        </div>
        <div class="fbk-book-title">${escapeHtml(b.title)}</div>
        <div class="fbk-book-author">${escapeHtml(b.author || '')}</div>
      </a>`
      )
      .join('');
  };

  const openModal = () => {
    backdrop.classList.add('open');
    renderMatches(input.value);
    setTimeout(() => input.focus(), 50);
  };

  const closeModal = () => backdrop.classList.remove('open');

  trigger.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal();
  });
  input.addEventListener('input', () => renderMatches(input.value));

  results.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-book-id]');
    if (!link) return;
    e.preventDefault();
    closeModal();
    openBookFn(link.dataset.bookId);
  });
}

function initMobileDrawer() {
  const btn = document.getElementById('fbk-mobile-menu-btn');
  const drawer = document.getElementById('fbk-mobile-drawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', () => {
    const open = drawer.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
}

function init() {
  initSlideOverPDP();
  initHomeMarquee({
    sectionId: 'lirea-categories-marquee',
    upperId: 'lirea-cat-marquee-upper',
    lowerId: 'lirea-cat-marquee-lower'
  });
  const books = getRealJpgBooks();
  const byId = new Map(books.map((b) => [b.id, b]));

  const heroCover = document.getElementById('fbk-hero-collage-img');
  if (heroCover && books[0]) {
    heroCover.src = books[0].coverUrl;
    heroCover.alt = books[0].title;
  }

  const openBook = (bookId) => {
    const book = byId.get(bookId);
    if (book && typeof window.__lireaOpenSlideOverPDP === 'function') {
      window.__lireaOpenSlideOverPDP(book);
    } else if (bookId) {
      window.location.href = `/book.html?id=${encodeURIComponent(bookId)}`;
    }
  };

  const shelves = buildShelves(books);
  renderShelves(shelves);

  const shelvesContainer = document.getElementById('fbk-shelves-container');
  shelvesContainer?.addEventListener('click', (e) => {
    const card = e.target.closest('a[data-book-id]');
    if (!card) return;
    e.preventDefault();
    openBook(card.dataset.bookId);
  });

  initSearchModal(books, openBook);
  initMobileDrawer();
}

init();
