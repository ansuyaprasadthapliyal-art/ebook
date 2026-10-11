/**
 * Full-Book Text Search Engine & Highlight Markers
 */
import { state } from '../state.js';
import { escapeHTML } from '../ui/helpers.js';

export let activeSearchHighlight = '';

export function runFullBookSearch(rawQuery, onSelectPage) {
  const countEl = document.getElementById('book-search-count');
  const resultsEl = document.getElementById('book-search-results');
  if (!resultsEl || !state.currentBook) return;

  const query = String(rawQuery || '').trim();
  if (query.length < 2) {
    activeSearchHighlight = '';
    if (countEl) countEl.textContent = 'Type to search all pages';
    resultsEl.innerHTML = `<div class="lirea-search-count">Type at least 2 characters to search across every page of this book.</div>`;
    return;
  }

  activeSearchHighlight = query;
  const qLower = query.toLowerCase();
  const matches = [];

  const pages = Array.isArray(state.currentBook.pages) ? state.currentBook.pages : [];
  pages.forEach(pageObj => {
    const text = String(pageObj.searchText || '');
    const lower = text.toLowerCase();
    const idx = lower.indexOf(qLower);
    if (idx !== -1) {
      const start = Math.max(0, idx - 46);
      const end = Math.min(text.length, idx + query.length + 68);
      let snippet = text.slice(start, end).trim();
      if (start > 0) snippet = '…' + snippet;
      if (end < text.length) snippet = snippet + '…';

      const escapedTerm = escapeHTML(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const highlightedSnippet = escapeHTML(snippet).replace(
        new RegExp(`(${escapedTerm})`, 'gi'),
        '<mark class="lirea-search-match">$1</mark>'
      );

      matches.push({
        pageNumber: pageObj.pageNumber,
        chapterTitle: pageObj.chapterTitle || state.currentBook.title,
        snippetHtml: highlightedSnippet
      });
    }
  });

  if (countEl) countEl.textContent = `${matches.length} ${matches.length === 1 ? 'page match' : 'page matches'}`;

  if (matches.length === 0) {
    resultsEl.innerHTML = `<div class="lirea-search-count">No matches found for "${escapeHTML(query)}".</div>`;
    return;
  }

  resultsEl.innerHTML = matches.map(m => `
    <button type="button" class="lirea-search-hit" data-search-page="${m.pageNumber}">
      <div class="lirea-hit-head">
        <span>${escapeHTML(m.chapterTitle)}</span>
        <span>Page ${m.pageNumber}</span>
      </div>
      <div class="lirea-hit-snippet">${m.snippetHtml}</div>
    </button>
  `).join('');

  resultsEl.querySelectorAll('[data-search-page]').forEach(card => {
    card.addEventListener('click', () => {
      const targetPage = Number(card.getAttribute('data-search-page')) || 1;
      if (typeof onSelectPage === 'function') {
        onSelectPage(targetPage);
      }
    });
  });
}
