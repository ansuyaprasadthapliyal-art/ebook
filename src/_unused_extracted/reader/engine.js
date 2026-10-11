/**
 * Core Reader Engine for Liréa Books
 * Coordinates book pagination, dual-spread rendering, zoom, and reader lifecycle.
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { saveJSON } from '../storage/local.js';
import { playPaperTurnSound } from '../ui/soundscapes.js';
import { getUniformPageTypography, getEffectiveSpreadLayout } from './typography.js';
import { stopTextToSpeech } from './tts.js';
import { isPhysicsEnabled, clearPageCurlStyles } from './curl.js';

export let currentPageNumber = 1;
export let currentZoomScale = 1.0;
export const virtualPageHtmlCache = new Map();

export function getPageStep() {
  const layout = getEffectiveSpreadLayout();
  return layout === 'single' ? 1 : 2;
}

export function canTurnPrevPage() {
  return Boolean(state.currentBook && currentPageNumber > 1);
}

export function canTurnNextPage() {
  if (!state.currentBook || !Array.isArray(state.currentBook.pages)) return false;
  const step = getPageStep();
  return currentPageNumber + step <= state.currentBook.pages.length;
}

export function updateZoomLabel() {
  const lbl = document.getElementById('zoom-val-label');
  if (lbl) lbl.textContent = `${Math.round(currentZoomScale * 100)}%`;
}

export function recordRecentBook(bookId) {
  if (!bookId) return;
  state.recentBookIds = [bookId, ...state.recentBookIds.filter(id => id !== bookId)].slice(0, 20);
  saveJSON(STORAGE_KEYS.recentBooks, state.recentBookIds);
}

export function saveReadingProgress(bookId, pageNumber) {
  if (!bookId || !state.currentBook) return;
  const total = Array.isArray(state.currentBook.pages) ? state.currentBook.pages.length : 1;
  const pct = Math.max(1, Math.min(100, Math.round((pageNumber / total) * 100)));
  state.readingProgress[bookId] = {
    chapterIndex: state.currentChapterIndex,
    pageNumber,
    pct,
    updatedAt: new Date().toISOString()
  };
  saveJSON(STORAGE_KEYS.progress, state.readingProgress);
}

export async function openBookInReader(bookId, targetPageNum = null) {
  const book = state.libraryBooks.find(b => b.id === bookId);
  if (!book) return;

  stopTextToSpeech();
  state.currentBook = book;
  state.virtualPageHtmlCache = virtualPageHtmlCache;
  virtualPageHtmlCache.clear();
  updateZoomLabel();

  recordRecentBook(book.id);

  const savedProg = state.readingProgress[book.id];
  if (targetPageNum !== null) {
    currentPageNumber = targetPageNum;
  } else if (savedProg && savedProg.pageNumber) {
    currentPageNumber = savedProg.pageNumber;
  } else {
    currentPageNumber = 1;
  }

  document.documentElement.classList.add('reader-active');
  document.body.classList.add('reader-active');
  const readerModal = document.getElementById('reader-modal');
  if (readerModal) {
    readerModal.classList.add('open', 'hud-hidden');
    readerModal.setAttribute('aria-hidden', 'false');
  }
}

export function closeBookReader() {
  stopTextToSpeech();
  document.documentElement.classList.remove('reader-active');
  document.body.classList.remove('reader-active');
  const readerModal = document.getElementById('reader-modal');
  if (readerModal) {
    readerModal.classList.remove('open', 'hud-hidden');
    readerModal.setAttribute('aria-hidden', 'true');
  }
}
