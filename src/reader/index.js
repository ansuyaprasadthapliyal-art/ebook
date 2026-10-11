/**
 * Liréa Modular Responsive Reader Entrypoint (Phase 1)
 */

import './reader.css';
import { CORE_THEMES, normalizeReaderTheme } from './types.js';
import { computeResponsiveLayout, applyLayoutToDOM } from './layout.js';
import { loadReadingPosition, saveReadingPosition } from './anchors.js';
import { estimateReadingTimeLeft, updateReaderProgressUI } from './progress.js';
import { ReaderGestureController } from './gestures.js';
import { readerTracking, countWords } from '../tracking/index.js';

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
    this.gestureController = null;
    this.hudVisible = true;
  }

  init() {
    if (typeof window === 'undefined') return;

    window.__lireaIsNewReaderEnabled = isNewReaderEnabled;
    window.__lireaNewReaderOpenBook = (bookId, targetPageNum) => this.openBook(bookId, targetPageNum);
    window.__lireaNewReader = this;

    this.gestureController = new ReaderGestureController({
      onNext: () => this.turnNext(),
      onPrev: () => this.turnPrev(),
      onToggleHud: () => this.toggleHud()
    });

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

  toggleHud() {
    const modal = document.getElementById('reader-modal');
    if (!modal) return;
    this.hudVisible = !this.hudVisible;
    modal.classList.toggle('hud-hidden', !this.hudVisible);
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
    this.hudVisible = true;
    readerModal.classList.remove('hud-hidden');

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

    // Attach gestures controller
    this.gestureController.attach(readerModal);

    // Update responsive layout
    this.updateLayout();

    // Set titles
    const titleEl = document.getElementById('reader-book-title');
    if (titleEl) titleEl.textContent = book.title || 'Untitled';

    this.updateChapterTitle();

    // Populate page content into existing containers
    this.renderCurrentSpread();

    // Update progress bar & time-left estimation
    this.updateProgressMetrics();

    // Emit tracking event
    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_view', {
      bookId,
      chapterIndex: anchor.chapterIndex,
      offset: { paragraphIndex: anchor.paragraphIndex, charOffset: anchor.charOffset },
      wordsVisible: countWords(visibleText),
      timestamp: Date.now()
    });

    return true;
  }

  updateChapterTitle() {
    const book = this.currentBook;
    const anchor = this.currentAnchor;
    const chapTitleEl = document.getElementById('reader-chapter-title');
    if (!book || !anchor || !chapTitleEl) return;

    const chap = (book.chapters && book.chapters[anchor.chapterIndex]) ? book.chapters[anchor.chapterIndex] : null;
    chapTitleEl.textContent = chap ? (chap.title || `Chapter ${anchor.chapterIndex + 1}`) : '';
    chapTitleEl.hidden = !chap;
  }

  updateProgressMetrics() {
    const book = this.currentBook;
    const anchor = this.currentAnchor;
    if (!book || !anchor) return;

    const chap = (book.chapters && book.chapters[anchor.chapterIndex]) ? book.chapters[anchor.chapterIndex] : null;
    const totalParasInChap = (chap && Array.isArray(chap.paragraphs)) ? chap.paragraphs.length : 1;

    const timeMetrics = estimateReadingTimeLeft(
      book,
      anchor.chapterIndex,
      anchor.paragraphIndex,
      totalParasInChap
    );

    const totalPages = (book.pages && book.pages.length) ? book.pages.length : (book.pageCount || 100);
    const currentPageNum = anchor.pageNumber || 1;
    const pct = Math.max(1, Math.min(100, Math.round((currentPageNum / totalPages) * 100)));
    anchor.pct = pct;

    updateReaderProgressUI(
      {
        scrubberFill: document.getElementById('reader-progress-fill'),
        progressLabel: document.getElementById('reader-progress-text'),
        chapterPagesLeftLabel: document.getElementById('gpb-hud-chapter-pages-left')
      },
      {
        pct,
        pageNumber: currentPageNum,
        totalPages,
        fullCaption: timeMetrics.fullCaption
      }
    );

    // Save updated anchor to v2 store
    saveReadingPosition(book.id, anchor);
  }

  turnNext() {
    const book = this.currentBook;
    const anchor = this.currentAnchor;
    if (!book || !anchor) return;

    const step = (this.layoutState && this.layoutState.isTwoPage) ? 2 : 1;
    const chap = (book.chapters && book.chapters[anchor.chapterIndex]) ? book.chapters[anchor.chapterIndex] : null;
    const totalParas = (chap && Array.isArray(chap.paragraphs)) ? chap.paragraphs.length : 0;

    if (anchor.paragraphIndex + step < totalParas) {
      anchor.paragraphIndex += step;
    } else if (anchor.chapterIndex + 1 < (book.chapters ? book.chapters.length : 0)) {
      anchor.chapterIndex += 1;
      anchor.paragraphIndex = 0;
    }

    anchor.pageNumber = (anchor.pageNumber || 1) + step;

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();

    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_turn', {
      bookId: book.id,
      chapterIndex: anchor.chapterIndex,
      offset: { paragraphIndex: anchor.paragraphIndex, charOffset: anchor.charOffset },
      wordsVisible: countWords(visibleText),
      timestamp: Date.now()
    });
  }

  turnPrev() {
    const book = this.currentBook;
    const anchor = this.currentAnchor;
    if (!book || !anchor) return;

    const step = (this.layoutState && this.layoutState.isTwoPage) ? 2 : 1;

    if (anchor.paragraphIndex - step >= 0) {
      anchor.paragraphIndex -= step;
    } else if (anchor.chapterIndex > 0) {
      anchor.chapterIndex -= 1;
      const prevChap = book.chapters[anchor.chapterIndex];
      const prevParas = (prevChap && Array.isArray(prevChap.paragraphs)) ? prevChap.paragraphs.length : 1;
      anchor.paragraphIndex = Math.max(0, prevParas - 1);
    }

    anchor.pageNumber = Math.max(1, (anchor.pageNumber || 1) - step);

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();

    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_turn', {
      bookId: book.id,
      chapterIndex: anchor.chapterIndex,
      offset: { paragraphIndex: anchor.paragraphIndex, charOffset: anchor.charOffset },
      wordsVisible: countWords(visibleText),
      timestamp: Date.now()
    });
  }

  renderCurrentSpread() {
    const book = this.currentBook;
    if (!book) return;

    const leftBody = document.getElementById('reader-page-left-body');
    const rightBody = document.getElementById('reader-page-right-body');
    const bridge = this.getBridge();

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
    if (this.gestureController) {
      this.gestureController.detach();
    }
    this.isActive = false;
  }
}

export const modularReader = new ModularReaderEngine();
modularReader.init();
