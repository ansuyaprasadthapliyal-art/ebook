/**
 * Table of Contents & Navigation Drawer
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { saveJSON } from '../storage/local.js';
import { escapeHTML } from '../ui/helpers.js';

export function toggleBookmark(pageNumber) {
  if (!state.currentBook) return;
  const existingIdx = state.bookmarks.findIndex(
    b => b.bookId === state.currentBook.id && b.pageNumber === pageNumber
  );
  if (existingIdx !== -1) {
    state.bookmarks.splice(existingIdx, 1);
  } else {
    state.bookmarks.unshift({
      id: `bm-${Date.now()}`,
      bookId: state.currentBook.id,
      bookTitle: state.currentBook.title,
      pageNumber,
      chapterIndex: state.currentChapterIndex,
      createdAt: new Date().toISOString()
    });
  }
  saveJSON(STORAGE_KEYS.bookmarks, state.bookmarks);
}

export function isPageBookmarked(bookId, pageNumber) {
  return state.bookmarks.some(b => b.bookId === bookId && b.pageNumber === pageNumber);
}
