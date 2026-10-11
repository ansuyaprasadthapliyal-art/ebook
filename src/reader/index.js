/**
 * Liréa Modular Responsive Reader Entrypoint (Phase 1)
 */

import './reader.css';
import { CORE_THEMES, normalizeReaderTheme } from './types.js';
import { computeResponsiveLayout, applyLayoutToDOM } from './layout.js';
import { loadReadingPosition, saveReadingPosition } from './anchors.js';
import { readerTracking } from '../tracking/index.js';

export function isNewReaderEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reader') === 'new') return true;
    return localStorage.getItem('lirea_reader_engine') === 'new';
  } catch (e) {
    return false;
  }
}

export class ModularReaderEngine {
  constructor() {
    this.isActive = false;
    this.currentBook = null;
    this.currentAnchor = null;
    this.layoutState = null;
    this.resizeObserver = null;
  }

  init() {
    if (typeof window === 'undefined') return;

    // Attach to window so app.js can delegate to it when flag is enabled
    window.__lireaIsNewReaderEnabled = isNewReaderEnabled;
    window.__lireaNewReaderOpenBook = (bookId, targetPageNum) => this.openBook(bookId, targetPageNum);
    window.__lireaNewReader = this;

    window.addEventListener('resize', () => {
      if (this.isActive) this.updateLayout();
    });
  }

  getBridge() {
    return window.__lireaReaderBridge || null;
  }

  applyThemeVariables(themeId) {
    const themeKey = normalizeReaderTheme(themeId);
    const theme = CORE_THEMES[themeKey] || CORE_THEMES.sepia;
    const modal = document.getElementById('reader-modal');
    if (!modal) return;

    modal.style.setProperty('--reader-bg', theme.bg);
    modal.style.setProperty('--reader-text', theme.text);
    modal.style.setProperty('--reader-muted', theme.muted);
    modal.style.setProperty('--reader-link', theme.link);
    modal.style.setProperty('--reader-border', theme.border);
    modal.dataset.paperStock = themeKey;
  }

  updateLayout() {
    const readerModal = document.getElementById('reader-modal');
    const scrollArea = document.getElementById('reader-scroll-area');
    const spreadStage = document.getElementById('reader-book-spread');
    if (!readerModal || !scrollArea) return;

    const width = scrollArea.clientWidth || window.innerWidth;
    const height = scrollArea.clientHeight || window.innerHeight;

    const bridge = this.getBridge();
    const settings = bridge ? bridge.getReaderSettings() : {};
    const isScrollMode = settings && settings.layoutMode === 'scroll';

    this.layoutState = computeResponsiveLayout(width, height, isScrollMode);
    applyLayoutToDOM({ readerModal, spreadStage, scrollArea }, this.layoutState);

    return this.layoutState;
  }

  async openBook(bookId, targetLocation = null) {
    const bridge = this.getBridge();
    const readerModal = document.getElementById('reader-modal');
    if (!readerModal) return false;

    // Activate new reader engine class on existing reader container
    readerModal.classList.add('new-reader-engine');
    readerModal.classList.add('open');
    readerModal.setAttribute('data-engine', 'new');
    this.isActive = true;

    // Retrieve book object from bridge or catalog
    const allBooks = window.libraryBooks || [];
    let book = allBooks.find(b => b.id === bookId);
    if (!book && bridge) book = bridge.getCurrentBook();

    if (!book) {
      console.warn('[ModularReader] Book not found:', bookId);
      return false;
    }

    this.currentBook = book;
    if (bridge) bridge.setCurrentBook(book);

    // Apply active theme
    const settings = bridge ? bridge.getReaderSettings() : {};
    this.applyThemeVariables(settings.paperStock || settings.theme || 'sepia');

    // Load canonical anchor (or migrate from legacy page number)
    const anchor = loadReadingPosition(bookId, book);
    this.currentAnchor = anchor;
    if (typeof targetLocation === 'number' && targetLocation > 0) {
      anchor.pageNumber = targetLocation;
    }

    // Update responsive layout
    this.updateLayout();

    // Set titles
    const titleEl = document.getElementById('reader-book-title');
    if (titleEl) titleEl.textContent = book.title || 'Untitled';

    const chapTitleEl = document.getElementById('reader-chapter-title');
    if (chapTitleEl) {
      const chap = (book.chapters && book.chapters[anchor.chapterIndex]) ? book.chapters[anchor.chapterIndex] : null;
      chapTitleEl.textContent = chap ? (chap.title || `Chapter ${anchor.chapterIndex + 1}`) : '';
      chapTitleEl.hidden = !chap;
    }

    // Populate page content into existing containers (#reader-page-left-body, #reader-page-right-body)
    this.renderCurrentSpread();

    // Emit tracking event
    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_view', {
      bookId,
      chapterIndex: anchor.chapterIndex,
      offset: { paragraphIndex: anchor.paragraphIndex, charOffset: anchor.charOffset },
      visibleText
    });

    return true;
  }

  renderCurrentSpread() {
    const book = this.currentBook;
    if (!book) return;

    const leftBody = document.getElementById('reader-page-left-body');
    const rightBody = document.getElementById('reader-page-right-body');
    const bridge = this.getBridge();

    // Use existing page generation if available, or chapter paragraphs
    const chapIdx = this.currentAnchor ? this.currentAnchor.chapterIndex : 0;
    const paraIdx = this.currentAnchor ? this.currentAnchor.paragraphIndex : 0;
    const chap = (book.chapters && book.chapters[chapIdx]) ? book.chapters[chapIdx] : null;

    if (chap && Array.isArray(chap.paragraphs)) {
      const pText = chap.paragraphs[paraIdx] || chap.paragraphs[0] || '';
      let html = `<p>${pText}</p>`;
      if (bridge && typeof bridge.applyTextHighlightsAndSearch === 'function') {
        html = bridge.applyTextHighlightsAndSearch(html, chapIdx, paraIdx);
      }
      if (rightBody) rightBody.innerHTML = html;
      if (leftBody && this.layoutState && this.layoutState.isTwoPage) {
        const prevPText = paraIdx > 0 ? chap.paragraphs[paraIdx - 1] : '';
        let leftHtml = prevPText ? `<p>${prevPText}</p>` : `<p class="chapter-start-heading">${chap.title || ''}</p>`;
        if (bridge && typeof bridge.applyTextHighlightsAndSearch === 'function') {
          leftHtml = bridge.applyTextHighlightsAndSearch(leftHtml, chapIdx, Math.max(0, paraIdx - 1));
        }
        leftBody.innerHTML = leftHtml;
      }
    } else if (bridge && typeof bridge.getCurrentPageNumber === 'function') {
      // Fallback: render via existing page builder
      const pNum = (this.currentAnchor && this.currentAnchor.pageNumber) || 1;
      if (typeof window.getRenderedPageContentHTML === 'function') {
        if (rightBody) rightBody.innerHTML = window.getRenderedPageContentHTML(book, pNum);
        if (leftBody && this.layoutState && this.layoutState.isTwoPage && pNum > 1) {
          leftBody.innerHTML = window.getRenderedPageContentHTML(book, pNum - 1);
        }
      }
    }
  }

  close() {
    const readerModal = document.getElementById('reader-modal');
    if (readerModal) {
      readerModal.classList.remove('new-reader-engine');
      readerModal.classList.remove('open');
      readerModal.removeAttribute('data-engine');
    }
    this.isActive = false;
  }
}

export const modularReader = new ModularReaderEngine();
modularReader.init();
