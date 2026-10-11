/**
 * Bookshelf View & Category Grid Renderer for Liréa Books
 * Renders home, recent, paid, and free books with horizontal category carousels.
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { escapeHTML } from '../ui/helpers.js';
import { isBookOwned } from '../storage/local.js';
import { TOP_30_CATEGORIES_CATALOG } from './catalog.js';

export const CATEGORY_SUBHEADING_MAP = {
  'Self-Help': 'Mindset Mastery, Habits & Personal Transformation',
  'Mythology': 'Sacred Epics, Ancient Lore & Timeless Wisdom',
  'Finance': 'Wealth Building, Smart Investing & Financial Freedom',
  'Romance': 'Timeless Love Stories, Passion & Human Connection',
  'Thriller': 'Gripping Mysteries, Detective Cases & Suspense',
  'Coding': 'Software Craftsmanship, Algorithms & Modern Engineering',
  'Spirituality': 'Inner Peace, Meditation & Conscious Living',
  'Business': 'Leadership Strategy, Economics & Enterprise',
  'Biography': 'Remarkable Lives, Memoirs & Historical Legacies',
  'Historical': 'Epic Eras, Revolutions & World-Shaping Chronicles',
  'Sci-Fi': 'Futuristic Worlds, Time Travel & Speculative Visions',
  'Psychology': 'Human Behavior, Deep Mind & Cognitive Insight',
  'Classics': 'Enduring Literary Masterpieces of World Literature',
  'Manga': 'Samurai Strategy, Eastern Martial Arts & Graphic Lore',
  'Geopolitics': 'Statecraft, Diplomacy & Global Power Dynamics',
  'Young Adult': 'Coming-of-Age Journeys, Courage & Imagination',
  'Health': 'Holistic Vitality, Longevity & Restorative Living',
  'Career': 'Professional Excellence, Oratory & Leadership',
  'Horror': 'Gothic Supernatural Tales & Dark Classics',
  'Philosophy': 'Stoic Wisdom, Ethics & The Examined Life',
  'Regional': 'Cultural Heritage, Nobel Laureates & Regional Gems',
  'Law': 'Jurisprudence, Civil Liberty & Constitutional Thought',
  'Poetry': 'Lyrical Verse, Song Offerings & Poetic Soul',
  'Design': 'Classical Architecture, Aesthetics & Visual Harmony',
  'Parenting': 'Montessori Pedagogy, Child Growth & Education',
  'Science': 'Relativity, Natural Selection & Cosmic Discovery',
  'Travel': 'Global Expeditions, Voyages & World Exploration',
  'Children': 'Enchanting Fables, Wonderlands & Illustrated Classics',
  'Cinema': 'Dramatic Masterworks, Stagecraft & Theatrical Classics'
};

export const CATEGORY_COMPANION_MAP = {
  'Self-Help': ['Psychology', 'Career', 'Philosophy'],
  'Mythology': ['Spirituality', 'Historical', 'Classics'],
  'Finance': ['Business', 'Career', 'Self-Help'],
  'Romance': ['Classics', 'Young Adult', 'Poetry'],
  'Thriller': ['Horror', 'Sci-Fi', 'Historical'],
  'Coding': ['Science', 'Design', 'Business', 'Philosophy'],
  'Spirituality': ['Philosophy', 'Mythology', 'Self-Help'],
  'Business': ['Finance', 'Career', 'Geopolitics'],
  'Biography': ['Historical', 'Career', 'Philosophy'],
  'Historical': ['Biography', 'Classics', 'Geopolitics'],
  'Sci-Fi': ['Science', 'Thriller', 'Horror'],
  'Psychology': ['Self-Help', 'Philosophy', 'Health'],
  'Classics': ['Historical', 'Romance', 'Cinema'],
  'Manga': ['Mythology', 'Philosophy', 'Sci-Fi', 'Thriller'],
  'Geopolitics': ['Historical', 'Law', 'Business'],
  'Young Adult': ['Children', 'Romance', 'Sci-Fi'],
  'Health': ['Self-Help', 'Psychology', 'Science', 'Spirituality'],
  'Career': ['Self-Help', 'Business', 'Finance', 'Biography'],
  'Horror': ['Thriller', 'Sci-Fi', 'Classics'],
  'Philosophy': ['Spirituality', 'Psychology', 'Self-Help'],
  'Regional': ['Poetry', 'Mythology', 'Classics', 'Historical'],
  'Law': ['Geopolitics', 'Philosophy', 'Historical', 'Business'],
  'Poetry': ['Regional', 'Romance', 'Spirituality', 'Classics'],
  'Design': ['Science', 'Philosophy', 'Classics', 'Historical'],
  'Parenting': ['Psychology', 'Health', 'Children', 'Self-Help'],
  'Science': ['Sci-Fi', 'Philosophy', 'Psychology', 'Health'],
  'Travel': ['Historical', 'Biography', 'Sci-Fi', 'Classics'],
  'Children': ['Young Adult', 'Mythology', 'Classics'],
  'Cinema': ['Classics', 'Romance', 'Poetry', 'Historical']
};

export function getBooksForCategory(catId, sourceBooks, minRowBooks = 8) {
  const primary = sourceBooks.filter(b => b.category === catId);
  if (primary.length >= minRowBooks) return primary;

  const seenIds = new Set(primary.map(b => b.id));
  const result = [...primary];
  const companions = CATEGORY_COMPANION_MAP[catId] || ['Classics', 'Self-Help'];

  for (const compCat of companions) {
    for (const bk of sourceBooks) {
      if (bk.category === compCat && !seenIds.has(bk.id)) {
        seenIds.add(bk.id);
        result.push(bk);
        if (result.length >= minRowBooks) return result;
      }
    }
  }
  return result;
}

export function updateHorizontalShelfArrows(stageEl) {
  if (!stageEl) return;
  const track = stageEl.querySelector('.lirea-cat-horizontal-track');
  const prevBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-left');
  const nextBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-right');
  if (!track || !prevBtn || !nextBtn) return;
  if (track.clientWidth === 0) return;

  const scrollLeft = Math.round(track.scrollLeft);
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

  if (scrollLeft <= 10) {
    prevBtn.classList.add('is-hidden');
    prevBtn.setAttribute('aria-hidden', 'true');
  } else {
    prevBtn.classList.remove('is-hidden');
    prevBtn.setAttribute('aria-hidden', 'false');
  }

  if (maxScroll <= 10 || scrollLeft >= maxScroll - 10) {
    nextBtn.classList.add('is-hidden');
    nextBtn.setAttribute('aria-hidden', 'true');
  } else {
    nextBtn.classList.remove('is-hidden');
    nextBtn.setAttribute('aria-hidden', 'false');
  }
}

export function bindCategoryShelfInteractions(containerEl, onApplyCategory) {
  if (!containerEl) return;

  containerEl.querySelectorAll('.lirea-cat-row-stage').forEach(stageEl => {
    const track = stageEl.querySelector('.lirea-cat-horizontal-track');
    const prevBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-left');
    const nextBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-right');
    if (!track) return;

    const syncArrows = () => updateHorizontalShelfArrows(stageEl);

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shiftPx = Math.max(260, Math.round(track.clientWidth * 0.76));
        track.scrollBy({ left: -shiftPx, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shiftPx = Math.max(260, Math.round(track.clientWidth * 0.76));
        track.scrollBy({ left: shiftPx, behavior: 'smooth' });
      });
    }

    track.addEventListener('scroll', syncArrows, { passive: true });
    requestAnimationFrame(syncArrows);
    setTimeout(syncArrows, 120);
  });

  containerEl.querySelectorAll('[data-cat-view-all]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetCat = btn.getAttribute('data-cat-view-all') || 'all';
      if (typeof onApplyCategory === 'function') {
        onApplyCategory(targetCat, true);
      }
      const freeSec = document.getElementById('free-books-section');
      if (freeSec) {
        freeSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

export function createBookCardHTML(book) {
  const prog = state.readingProgress[book.id] || { chapterIndex: 0, pageNumber: 1, pct: 0 };
  const isPaid = book.tier === 'paid';
  const owned = isPaid && isBookOwned(book.id);
  const priceLabel = owned ? 'OWNED ✓' : (book.price || (isPaid ? '$12.99' : 'FREE'));
  const rankPrefix = book.rankBadge ? `${book.rankBadge} • ` : '';

  return `
    <article class="book-card" data-book-id="${book.id}">
      <div class="book-cover-art" style="background: ${book.coverGradient};">
        <div class="cover-top-badges">
          <span class="price-badge ${owned ? 'owned' : (isPaid ? 'paid' : 'free')}">${escapeHTML(priceLabel)}</span>
          <span class="format-badge">${escapeHTML(book.format)}</span>
        </div>
        <div class="cover-center-title">${escapeHTML(book.title)}</div>
        <div class="cover-seal-footer">Liréa Edition</div>
      </div>
      <div class="book-info">
        <div class="book-meta-row">
          <span class="book-category-tag">${escapeHTML(rankPrefix + book.category)}</span>
          <span class="book-tier-tag ${owned ? 'is-owned' : (isPaid ? 'is-paid' : 'is-free')}">${owned ? 'Owned ✓' : (isPaid ? `Paid • ${escapeHTML(priceLabel)}` : 'Free')}</span>
        </div>
        <h3 class="book-title">${escapeHTML(book.title)}</h3>
        <p class="book-author">${escapeHTML(book.author)}</p>
        <div class="book-progress-wrap">
          <div class="book-progress-bar">
            <div class="book-progress-fill" style="width: ${prog.pct}%;"></div>
          </div>
          <span class="book-progress-pct">${prog.pct}%</span>
        </div>
      </div>
    </article>
  `;
}

export function renderContinueBanner(onBookClick) {
  const container = document.getElementById('continue-reading-card');
  if (!container) return;

  let lastId = null;
  try { lastId = localStorage.getItem(STORAGE_KEYS.lastBookId); } catch (e) {}

  let book = null;
  if (state.activeCategoryFilter !== 'all') {
    book = state.libraryBooks.find(b => b.id === lastId && b.category === state.activeCategoryFilter) ||
           state.libraryBooks.find(b => b.category === state.activeCategoryFilter);
  }
  if (!book) {
    book = state.libraryBooks.find(b => b.id === lastId) || state.libraryBooks[0];
  }
  if (!book) return;

  const totalPages = (book.pages && book.pages.length) ? book.pages.length : (book.pageCount || 120);
  const prog = state.readingProgress[book.id] || { chapterIndex: 0, pageNumber: 1, pct: 8 };
  const savedPage = Math.max(1, Math.min(totalPages, prog.pageNumber || 1));
  const chapTitle = (book.pages && book.pages[savedPage - 1]) ? (book.pages[savedPage - 1].chapterTitle || book.title) : book.title;

  container.innerHTML = `
    <div class="continue-left">
      <div class="mini-cover" style="background: ${book.coverGradient};">
        <span>${escapeHTML(book.format)}</span>
        <span>LIRÉA</span>
      </div>
      <div class="continue-meta">
        <span class="continue-tag">Continue Reading • Page ${savedPage} of ${totalPages} (${escapeHTML(book.format)})</span>
        <div class="continue-title">${escapeHTML(book.title)}</div>
        <div class="continue-author">${escapeHTML(book.author)} — ${escapeHTML(chapTitle)}</div>
        <div class="continue-progress-row">
          <div class="mini-progress-track">
            <div class="mini-progress-fill" style="width: ${prog.pct}%;"></div>
          </div>
          <span class="mini-progress-label">${prog.pct}% • Page ${savedPage}</span>
        </div>
      </div>
    </div>
    <button class="resume-btn" type="button" data-open-book="${book.id}">
      <span>Continue reading</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <path d="M5 12h14"></path>
        <path d="m12 5 7 7-7 7"></path>
      </svg>
    </button>
  `;

  const btn = container.querySelector('[data-open-book]');
  if (btn && typeof onBookClick === 'function') {
    btn.addEventListener('click', () => onBookClick(book.id));
  }
}
