/**
 * Liréa Modular Responsive Reader Entrypoint (Phase 1)
 */

import './reader.css';
import { CORE_THEMES, normalizeReaderTheme } from './types.js';
import { computeResponsiveLayout, applyLayoutToDOM } from './layout.js';
import { loadReadingPosition, saveReadingPosition } from './anchors.js';
import { estimateReadingTimeLeft, updateReaderProgressUI } from './progress.js';
import { ReaderGestureController } from './gestures.js';
import { getOrComputePagination } from './pagination.js';
import { applyReaderSettingsToDOM, getEffectiveAnimationMode } from './settings.js';
import { readerTracking, countWords } from '../tracking/index.js';
import { LireaXRayEngine } from './xray.js';

export function isNewReaderEnabled() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reader') === 'old') {
      localStorage.setItem('lirea_reader_engine', 'old');
      return false;
    }
    if (params.get('reader') === 'new') {
      localStorage.setItem('lirea_reader_engine', 'new');
      return true;
    }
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
    this.computedPages = [];
    this.currentPageIndex = 0;
  }

  init() {
    if (typeof window === 'undefined') return;

    window.__lireaIsNewReaderEnabled = isNewReaderEnabled;
    window.__lireaNewReaderOpenBook = (bookId, targetPageNum) => this.openBook(bookId, targetPageNum);
    window.__lireaNewReaderNavigate = (targetPageNum, direction) => this.goToPage(targetPageNum);
    window.__lireaNewReaderGoToChapter = (chapterIndex) => this.goToChapter(chapterIndex);
    window.__lireaNewReaderGoToAnchor = (anchor) => this.goToAnchor(anchor);
    window.__lireaNewReader = this;
    window.__lireaXRayEngine = new LireaXRayEngine();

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
    const rawTheme = String(themeId || 'sepia').toLowerCase().trim();
    const modal = document.getElementById('reader-modal');
    if (!modal) return;

    const bridge = this.getBridge();
    const s = (bridge && bridge.getReaderSettings()) ? { ...bridge.getReaderSettings() } : {};
    s.paperStock = rawTheme;
    s.theme = rawTheme;
    applyReaderSettingsToDOM(s, modal);
    if (bridge) {
      bridge.setReaderSettings(s);
    }
  }

  async updateLayout() {
    const readerModal = document.getElementById('reader-modal');
    const scrollArea = document.getElementById('reader-scroll-area');
    const spreadStage = document.getElementById('reader-book-spread');
    if (!readerModal || !scrollArea) return;

    const width = scrollArea.clientWidth || window.innerWidth;
    const height = scrollArea.clientHeight || window.innerHeight;

    const bridge = this.getBridge();
    delete book._paginationSignature;
    delete book._cachedPagination;
    const settings = bridge ? bridge.getReaderSettings() : {};
    const isScrollMode = settings && (settings.layoutMode === 'scroll' || settings.spreadMode === 'scroll');

    this.layoutState = computeResponsiveLayout(width, height, isScrollMode);
    applyLayoutToDOM({ readerModal, spreadStage, scrollArea }, this.layoutState);

    // Recompute pagination for new container dimensions
    if (this.currentBook) {
      this.computedPages = await getOrComputePagination(
        this.currentBook,
        settings,
        width,
        height,
        this.layoutState.isTwoPage
      );
      this.syncCurrentPageIndexFromAnchor();
      this.renderCurrentSpread();
      this.updateProgressMetrics();
    }

    return this.layoutState;
  }

  toggleHud() {
    const modal = document.getElementById('reader-modal');
    if (!modal) return;
    this.hudVisible = !this.hudVisible;
    modal.classList.toggle('hud-hidden', !this.hudVisible);
  }

  syncCurrentPageIndexFromAnchor() {
    if (!this.computedPages || this.computedPages.length === 0 || !this.currentAnchor) {
      this.currentPageIndex = 0;
      return;
    }
    const { chapterIndex, paragraphIndex } = this.currentAnchor;
    const foundIdx = this.computedPages.findIndex(
      p => p.chapterIndex === chapterIndex && p.firstParagraphIndex <= paragraphIndex &&
           (p.firstParagraphIndex + (p.paragraphs?.length || 1)) > paragraphIndex
    );
    this.currentPageIndex = foundIdx !== -1 ? foundIdx : 0;
  }

  async openBook(bookId, targetLocation = null) {
    const authMgr = (typeof window !== 'undefined') ? window.__lireaGoogleAuth : null;
    const activeUser = (authMgr && authMgr.currentUser) || (typeof window !== 'undefined' ? window.currentUser : null);
    if (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local') {
      if (typeof window.openGoogleAuthGate === 'function') {
        window.openGoogleAuthGate();
      } else if (authMgr && typeof authMgr.signInWithGoogle === 'function') {
        authMgr.signInWithGoogle();
      }
      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast('Please continue with Google to read this edition.');
      }
      return false;
    }

    const bridge = this.getBridge();
    const readerModal = document.getElementById('reader-modal');
    if (!readerModal) return false;

    const allBooks = window.libraryBooks || [];
    let book = allBooks.find(b => b.id === bookId);
    if (!book && bridge) book = bridge.getCurrentBook();

    if (!book || book.quarantined || (typeof window !== 'undefined' && window.isBookQuarantined?.(book.id || bookId))) {
      console.warn('[ModularReader] Book not found or quarantined:', bookId);
      if (bridge && typeof bridge.showGpbToast === 'function') {
        bridge.showGpbToast('This edition is temporarily unavailable while being restored.');
      }
      return false;
    }

    readerModal.classList.add('new-reader-engine');
    readerModal.classList.add('open');
    readerModal.setAttribute('data-engine', 'new');
    readerModal.setAttribute('aria-hidden', 'false');
    this.isActive = true;
    this.hudVisible = true;
    readerModal.classList.remove('hud-hidden');

    this.currentBook = book;
    if (bridge) bridge.setCurrentBook(book);

    // Ensure unabridged chapters are loaded before pagination
    if (!book._fullLoaded || (book.chapters && book.chapters.length <= 3)) {
      if (typeof window.ensureFullBookLoaded === 'function') {
        await window.ensureFullBookLoaded(book, targetLocation);
      } else if (bridge && typeof bridge.ensureFullBookLoaded === 'function') {
        await bridge.ensureFullBookLoaded(book, targetLocation);
      } else {
        try {
          const map = window.LIREA_BOOK_FULLTEXT_MAP;
          const targetFile = (map && map[book.id]) || (book.fullTextFile || `${book.id}.json`);
          let resp = await fetch(`books/${targetFile}?v=v121_fast`);
          if (!resp.ok && targetFile !== `${book.id}.json`) {
            resp = await fetch(`books/${book.id}.json?v=v121_fast`);
          }
          if (resp.ok) {
            let rawText = await resp.text();
            if (rawText.charCodeAt(0) === 0xFEFF) rawText = rawText.slice(1);
            const data = JSON.parse(rawText);
            if (data && Array.isArray(data.chapters)) {
              book.chapters = data.chapters;
              book._fullLoaded = true;
            }
          }
        } catch (e) {}
      }
    }

    delete book._paginationSignature;
    delete book._cachedPagination;
    const settings = bridge ? bridge.getReaderSettings() : {};
    applyReaderSettingsToDOM(settings, readerModal);

    const anchor = loadReadingPosition(bookId, book);
    this.currentAnchor = anchor;
    if (typeof targetLocation === 'number' && targetLocation > 0) {
      anchor.pageNumber = targetLocation;
    }

    this.gestureController.attach(readerModal);

    const isPaid = typeof window.isBookPaid === 'function' ? window.isBookPaid(book) : false;
    const isOwned = typeof window.isBookOwned === 'function' ? window.isBookOwned(book?.id) : false;
    if (isPaid && !isOwned) {
      window.__lireaSampleMode = true;
      if (typeof targetLocation === 'number' && targetLocation > 15) {
        targetLocation = 1;
      }
    }

    // Initial Layout & Cooperative Pagination
    const scrollArea = document.getElementById('reader-scroll-area');
    const width = scrollArea?.clientWidth || window.innerWidth;
    const height = scrollArea?.clientHeight || window.innerHeight;
    const isScrollMode = settings && (settings.layoutMode === 'scroll' || settings.spreadMode === 'scroll');
    this.layoutState = computeResponsiveLayout(width, height, isScrollMode);
    applyLayoutToDOM({ readerModal, spreadStage: document.getElementById('reader-book-spread'), scrollArea }, this.layoutState);

    this.computedPages = await getOrComputePagination(
      book,
      settings,
      width,
      height,
      this.layoutState.isTwoPage
    );
    if (typeof targetLocation === 'number' && targetLocation > 0 && this.computedPages.length > 0) {
      this.currentPageIndex = Math.max(0, Math.min(this.computedPages.length - 1, targetLocation - 1));
      const targetPageObj = this.computedPages[this.currentPageIndex];
      if (targetPageObj) {
        this.currentAnchor.chapterIndex = targetPageObj.chapterIndex;
        this.currentAnchor.paragraphIndex = targetPageObj.firstParagraphIndex;
        this.currentAnchor.pageNumber = targetPageObj.pageNumber;
      }
    } else {
      this.syncCurrentPageIndexFromAnchor();
    }

    // Index full book for Global Library Search and X-Ray NER
    if (typeof window.__lireaLibrarySearch?.indexBooks === 'function') {
      window.__lireaLibrarySearch.indexBooks([book]);
    }
    if (typeof window.__lireaXRay?.getOrBuildEntityIndex === 'function') {
      window.__lireaXRay.getOrBuildEntityIndex(book);
    }

    const titleEl = document.getElementById('reader-book-title');
    if (titleEl) titleEl.textContent = book.title || 'Untitled';

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();
    if (bridge && typeof bridge.renderTOC === 'function') {
      bridge.renderTOC();
    }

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

    const totalPages = Math.max(1, this.computedPages.length || (book.pages ? book.pages.length : (book.pageCount || 100)));
    const currentPageNum = this.currentPageIndex + 1;
    const pct = Math.max(1, Math.min(100, Math.round((currentPageNum / totalPages) * 100)));
    anchor.pct = pct;
    anchor.pageNumber = currentPageNum;

    updateReaderProgressUI(
      {
        scrubberFill: document.getElementById('reader-progress-fill'),
        progressLabel: document.getElementById('reader-progress-text'),
        chapterPagesLeftLabel: document.getElementById('gpb-hud-chapter-pages-left'),
        bottomTimeLeftLabel: document.getElementById('reader-time-left-pill')
      },
      {
        pct,
        pageNumber: currentPageNum,
        totalPages,
        chapterTimeText: timeMetrics.chapterTimeText,
        fullCaption: timeMetrics.fullCaption
      }
    );

    saveReadingPosition(book.id, anchor);

    const bridge = this.getBridge();
    if (bridge) {
      bridge.setCurrentPageNumber(currentPageNum);
      bridge.setCurrentChapterIndex(anchor.chapterIndex);
      if (typeof bridge.updateBookmarkState === 'function') bridge.updateBookmarkState();
    }
  }

  goToPage(pageNum) {
    if (!this.computedPages || this.computedPages.length === 0) return;
    const book = this.currentBook;
    const isPaid = typeof window.isBookPaid === 'function' ? window.isBookPaid(book) : false;
    const isOwned = typeof window.isBookOwned === 'function' ? window.isBookOwned(book?.id) : false;

    const clampedPage = Math.max(1, Math.min(this.computedPages.length, pageNum));
    const targetIdx = this.computedPages.findIndex(p => p.pageNumber === clampedPage);
    const resolvedIdx = targetIdx !== -1 ? targetIdx : (clampedPage - 1);

    if (isPaid && !isOwned) {
      const targetPageObj = this.computedPages[resolvedIdx];
      if (targetPageObj && (targetPageObj.chapterIndex >= 2 || targetPageObj.type === 'sample-paywall-teaser')) {
        if (typeof window.showReaderSamplePaywall === 'function') {
          window.showReaderSamplePaywall(book);
        }
        return;
      }
    }
    this.currentPageIndex = resolvedIdx;

    const curPage = this.computedPages[this.currentPageIndex];
    if (curPage) {
      this.currentAnchor.chapterIndex = curPage.chapterIndex;
      this.currentAnchor.paragraphIndex = curPage.firstParagraphIndex;
      this.currentAnchor.pageNumber = curPage.pageNumber;
    }

    const bridge = this.getBridge();
    if (bridge) {
      bridge.setCurrentPageNumber(this.currentPageIndex + 1);
      bridge.setCurrentChapterIndex(this.currentAnchor.chapterIndex);
      if (typeof bridge.updateBookmarkState === 'function') bridge.updateBookmarkState();
    }

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();

    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_view', {
      bookId: this.currentBook?.id,
      chapterIndex: this.currentAnchor.chapterIndex,
      offset: { paragraphIndex: this.currentAnchor.paragraphIndex, charOffset: 0 },
      wordsVisible: countWords(visibleText),
      timestamp: Date.now()
    });
  }

  goToChapter(chapterIndex) {
    if (!this.computedPages || this.computedPages.length === 0) return;
    const book = this.currentBook;
    const isPaid = typeof window.isBookPaid === 'function' ? window.isBookPaid(book) : false;
    const isOwned = typeof window.isBookOwned === 'function' ? window.isBookOwned(book?.id) : false;
    if (isPaid && !isOwned && chapterIndex >= 2) {
      if (typeof window.showReaderSamplePaywall === 'function') {
        window.showReaderSamplePaywall(book);
      }
      return;
    }
    const foundIdx = this.computedPages.findIndex(p => p.chapterIndex === chapterIndex);
    const targetPage = foundIdx !== -1 ? (foundIdx + 1) : 1;
    this.goToPage(targetPage);
  }

  goToAnchor(anchor) {
    if (!anchor) return;
    this.currentAnchor = { ...anchor };
    this.syncCurrentPageIndexFromAnchor();
    this.renderCurrentSpread();
    this.updateProgressMetrics();
  }

  async onSettingsUpdated() {
    if (!this.isActive || !this.currentBook) return;
    const readerModal = document.getElementById('reader-modal');
    const scrollArea = document.getElementById('reader-scroll-area');
    if (!readerModal || !scrollArea) return;

    const bridge = this.getBridge();
    delete book._paginationSignature;
    delete book._cachedPagination;
    const settings = bridge ? bridge.getReaderSettings() : {};
    applyReaderSettingsToDOM(settings, readerModal);

    const width = scrollArea.clientWidth || window.innerWidth;
    const height = scrollArea.clientHeight || window.innerHeight;
    const isScrollMode = settings && (settings.layoutMode === 'scroll' || settings.spreadMode === 'scroll');
    this.layoutState = computeResponsiveLayout(width, height, isScrollMode);
    applyLayoutToDOM({ readerModal, spreadStage: document.getElementById('reader-book-spread'), scrollArea }, this.layoutState);

    this.computedPages = await getOrComputePagination(
      this.currentBook,
      settings,
      width,
      height,
      this.layoutState.isTwoPage
    );
    this.syncCurrentPageIndexFromAnchor();
    this.renderCurrentSpread();
    this.updateProgressMetrics();
    if (bridge && typeof bridge.renderTOC === 'function') {
      bridge.renderTOC();
    }
  }

  triggerTurnAnimation(direction = 'next') {
    const bridge = this.getBridge();
    const book = this.currentBook;
    if (book) {
      delete book._paginationSignature;
      delete book._cachedPagination;
    }
    const settings = bridge ? bridge.getReaderSettings() : {};
    const animMode = getEffectiveAnimationMode(settings, this.layoutState?.isTwoPage);

    if (animMode === 'none') return;

    if (animMode === 'curl' && this.layoutState?.isTwoPage) {
      if (typeof bridge?.applyPageCurlGeometry === 'function') {
        bridge.applyPageCurlGeometry(direction, 0.45);
        setTimeout(() => {
          if (typeof bridge?.clearPageCurlStyles === 'function') bridge.clearPageCurlStyles();
        }, 220);
        return;
      }
      if (typeof window.turnPageWithCurlEffect === 'function') {
        window.turnPageWithCurlEffect(direction);
        return;
      }
    }

    // Default fast slide animation
    const spread = document.getElementById('reader-book-spread');
    if (spread) {
      spread.classList.remove('spread-animating-next', 'spread-animating-prev');
      void spread.offsetWidth;
      spread.classList.add(direction === 'next' ? 'spread-animating-next' : 'spread-animating-prev');
      setTimeout(() => {
        spread.classList.remove('spread-animating-next', 'spread-animating-prev');
      }, 160);
    }
  }

  turnNext() {
    const book = this.currentBook;
    if (!book || !this.computedPages.length) return;

    const isPaid = typeof window.isBookPaid === 'function' ? window.isBookPaid(book) : false;
    const isOwned = typeof window.isBookOwned === 'function' ? window.isBookOwned(book.id) : false;
    const step = (this.layoutState && this.layoutState.isTwoPage) ? 2 : 1;

    if (isPaid && !isOwned) {
      const nextIdx = this.currentPageIndex + step;
      const targetPageObj = this.computedPages[nextIdx];
      if (targetPageObj && (targetPageObj.chapterIndex >= 2 || targetPageObj.type === 'sample-paywall-teaser')) {
        if (typeof window.showReaderSamplePaywall === 'function') {
          window.showReaderSamplePaywall(book);
        }
        return;
      }
    }

    if (this.currentPageIndex + step < this.computedPages.length) {
      this.currentPageIndex += step;
    } else {
      return; // End of book reached
    }

    this.triggerTurnAnimation('next');

    const curPage = this.computedPages[this.currentPageIndex];
    if (curPage) {
      this.currentAnchor.chapterIndex = curPage.chapterIndex;
      this.currentAnchor.paragraphIndex = curPage.firstParagraphIndex;
      this.currentAnchor.pageNumber = curPage.pageNumber;
    }

    const bridge = this.getBridge();
    if (bridge) {
      bridge.setCurrentPageNumber(this.currentPageIndex + 1);
      bridge.setCurrentChapterIndex(this.currentAnchor.chapterIndex);
      if (typeof bridge.updateBookmarkState === 'function') bridge.updateBookmarkState();
    }

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();

    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_turn', {
      bookId: book.id,
      chapterIndex: this.currentAnchor.chapterIndex,
      offset: { paragraphIndex: this.currentAnchor.paragraphIndex, charOffset: 0 },
      wordsVisible: countWords(visibleText),
      timestamp: Date.now()
    });
  }

  turnPrev() {
    const book = this.currentBook;
    if (!book || !this.computedPages.length) return;

    const step = (this.layoutState && this.layoutState.isTwoPage) ? 2 : 1;
    if (this.currentPageIndex - step >= 0) {
      this.currentPageIndex -= step;
    } else {
      this.currentPageIndex = 0;
    }

    this.triggerTurnAnimation('prev');

    const curPage = this.computedPages[this.currentPageIndex];
    if (curPage) {
      this.currentAnchor.chapterIndex = curPage.chapterIndex;
      this.currentAnchor.paragraphIndex = curPage.firstParagraphIndex;
      this.currentAnchor.pageNumber = curPage.pageNumber;
    }

    const bridge = this.getBridge();
    if (bridge) {
      bridge.setCurrentPageNumber(this.currentPageIndex + 1);
      bridge.setCurrentChapterIndex(this.currentAnchor.chapterIndex);
      if (typeof bridge.updateBookmarkState === 'function') bridge.updateBookmarkState();
    }

    this.updateChapterTitle();
    this.renderCurrentSpread();
    this.updateProgressMetrics();

    const visibleText = document.getElementById('reader-page-right-body')?.textContent || '';
    readerTracking.emit('reader:page_turn', {
      bookId: book.id,
      chapterIndex: this.currentAnchor.chapterIndex,
      offset: { paragraphIndex: this.currentAnchor.paragraphIndex, charOffset: 0 },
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

    if (this.computedPages.length > 0) {
      const rightPage = this.computedPages[this.currentPageIndex] || this.computedPages[0];
      const leftPage = (this.layoutState && this.layoutState.isTwoPage && this.currentPageIndex > 0)
        ? this.computedPages[this.currentPageIndex - 1]
        : null;

      const formatPageHtml = (page) => {
        if (!page) return '';
        if (page.html) {
          return page.html;
        }
        return (page.paragraphs || []).map((p, pIdx) => {
          let textHtml = p.text || '';
          if (bridge && typeof bridge.applyTextHighlightsAndSearch === 'function') {
            textHtml = bridge.applyTextHighlightsAndSearch(textHtml, page.chapterIndex, (page.firstParagraphIndex || 0) + pIdx);
          }
          return `<p data-p-idx="${(page.firstParagraphIndex || 0) + pIdx}">${textHtml}</p>`;
        }).join('');
      };

      if (rightBody) rightBody.innerHTML = formatPageHtml(rightPage);
      if (leftBody) leftBody.innerHTML = formatPageHtml(leftPage);

      const clampBodyOverflow = (bodyEl) => {
        if (!bodyEl) return;
        bodyEl.style.fontSize = '';
        bodyEl.style.lineHeight = '';
        const paragraphs = bodyEl.querySelectorAll('p');
        paragraphs.forEach(p => { p.style.marginBottom = ''; });
        if (bodyEl.clientHeight > 40 && bodyEl.scrollHeight > bodyEl.clientHeight) {
          paragraphs.forEach(p => { p.style.marginBottom = '0.25em'; });
          if (bodyEl.scrollHeight > bodyEl.clientHeight) {
            const ratio = Math.max(0.75, (bodyEl.clientHeight / bodyEl.scrollHeight) * 0.96);
            const computedFs = parseFloat(window.getComputedStyle(bodyEl).fontSize) || 18;
            bodyEl.style.fontSize = `${(computedFs * ratio).toFixed(2)}px`;
            bodyEl.style.lineHeight = '1.35';
          }
        }
      };
      clampBodyOverflow(rightBody);
      clampBodyOverflow(leftBody);

      if (bridge && typeof bridge.bindHighlightMarks === 'function') {
        if (rightBody) bridge.bindHighlightMarks(rightBody);
        if (leftBody) bridge.bindHighlightMarks(leftBody);
      }

      if (typeof window.translateVisibleReaderPage === 'function') {
        window.readerTranslationPromise = window.translateVisibleReaderPage();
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
