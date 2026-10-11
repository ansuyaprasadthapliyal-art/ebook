/**
 * Reading position and annotation anchoring engine for Liréa Books.
 * Anchors locations by chapterIndex + paragraphIndex + charOffset.
 * Reads and writes new format to `lirea_reading_position_v2` without modifying legacy keys.
 */

import { STORAGE_KEYS_V2 } from './types.js';

function safeLoadJSON(key, fallback = {}) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function safeSaveJSON(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`[ReaderAnchors] Failed to save key "${key}":`, e);
  }
}

/**
 * Resolves paragraph and character offset from a legacy page number.
 * @param {Object} book - Full book object
 * @param {number} pageNumber - 1-indexed legacy page number
 * @param {number} [pct] - Optional fallback completion percentage
 * @returns {{ chapterIndex: number, paragraphIndex: number, charOffset: number }}
 */
export function resolveAnchorFromPage(book, pageNumber, pct = 0) {
  if (!book) {
    return { chapterIndex: 0, paragraphIndex: 0, charOffset: 0 };
  }

  // 1. Try legacy book.pages mapping if built
  if (Array.isArray(book.pages) && book.pages.length > 0) {
    const clampedPage = Math.max(1, Math.min(book.pages.length, pageNumber || 1));
    const pageObj = book.pages[clampedPage - 1];
    if (pageObj) {
      const chapterIndex = typeof pageObj.chapterIndex === 'number' ? pageObj.chapterIndex : 0;
      let paragraphIndex = typeof pageObj.firstParagraphIndex === 'number' ? pageObj.firstParagraphIndex : 0;
      let charOffset = typeof pageObj.firstCharOffset === 'number' ? pageObj.firstCharOffset : 0;

      // If pageObj lacks paragraph index, find from text content in book chapters
      if (typeof pageObj.firstParagraphIndex !== 'number' && pageObj.text && Array.isArray(book.chapters)) {
        const chap = book.chapters[chapterIndex];
        if (chap && Array.isArray(chap.paragraphs)) {
          const firstWords = String(pageObj.text).trim().slice(0, 40);
          const foundIdx = chap.paragraphs.findIndex(p => p.includes(firstWords));
          if (foundIdx !== -1) paragraphIndex = foundIdx;
        }
      }

      return { chapterIndex, paragraphIndex, charOffset };
    }
  }

  // 2. Try book.chapterPageRanges if available
  if (book.chapterPageRanges && typeof book.chapterPageRanges === 'object') {
    for (const [chapIdxStr, range] of Object.entries(book.chapterPageRanges)) {
      const cIdx = parseInt(chapIdxStr, 10);
      if (range && pageNumber >= range.start && pageNumber <= range.end) {
        const totalPagesInChap = Math.max(1, range.end - range.start + 1);
        const pageOffsetInChap = pageNumber - range.start;
        const chap = Array.isArray(book.chapters) ? book.chapters[cIdx] : null;
        const totalParas = (chap && Array.isArray(chap.paragraphs)) ? chap.paragraphs.length : 1;
        const pIdx = Math.floor((pageOffsetInChap / totalPagesInChap) * totalParas);
        return { chapterIndex: cIdx, paragraphIndex: Math.max(0, pIdx), charOffset: 0 };
      }
    }
  }

  // 3. Fallback: map by percentage across all chapters and paragraphs
  if (Array.isArray(book.chapters) && book.chapters.length > 0) {
    const normalizedPct = Math.max(0, Math.min(100, pct || 0)) / 100;
    const chapFraction = 1 / book.chapters.length;
    const targetChapIdx = Math.min(book.chapters.length - 1, Math.floor(normalizedPct / chapFraction));
    const chap = book.chapters[targetChapIdx];
    const paras = (chap && Array.isArray(chap.paragraphs)) ? chap.paragraphs : [];
    const intraChapPct = (normalizedPct - (targetChapIdx * chapFraction)) / chapFraction;
    const targetParaIdx = paras.length > 0 ? Math.min(paras.length - 1, Math.floor(intraChapPct * paras.length)) : 0;

    return {
      chapterIndex: targetChapIdx,
      paragraphIndex: Math.max(0, targetParaIdx),
      charOffset: 0
    };
  }

  return { chapterIndex: 0, paragraphIndex: 0, charOffset: 0 };
}

/**
 * Loads the active reading position for a book.
 * Reads v2 anchor first; if absent, converts legacy page progress and caches in v2.
 * @param {string} bookId
 * @param {Object} book
 * @returns {{ chapterIndex: number, paragraphIndex: number, charOffset: number, pct: number, pageNumber: number, timestamp: number }}
 */
export function loadReadingPosition(bookId, book) {
  if (!bookId) {
    return { chapterIndex: 0, paragraphIndex: 0, charOffset: 0, pct: 0, pageNumber: 1, timestamp: Date.now() };
  }

  const v2Store = safeLoadJSON(STORAGE_KEYS_V2.readingPosition, {});
  if (v2Store[bookId] && typeof v2Store[bookId].paragraphIndex === 'number') {
    return v2Store[bookId];
  }

  // Fallback to legacy readingProgress (lirea_reading_progress_v1)
  const legacyStore = safeLoadJSON('lirea_reading_progress_v1', {});
  const legacyEntry = legacyStore[bookId] || {};
  const legacyPage = legacyEntry.pageNumber || 1;
  const legacyPct = legacyEntry.pct || 0;

  const anchor = resolveAnchorFromPage(book, legacyPage, legacyPct);
  const v2Entry = {
    bookId,
    chapterIndex: anchor.chapterIndex,
    paragraphIndex: anchor.paragraphIndex,
    charOffset: anchor.charOffset,
    pct: legacyPct,
    pageNumber: legacyPage,
    timestamp: legacyEntry.timestamp || Date.now()
  };

  // Save converted anchor to v2 store (never touches legacy key)
  v2Store[bookId] = v2Entry;
  safeSaveJSON(STORAGE_KEYS_V2.readingPosition, v2Store);

  return v2Entry;
}

/**
 * Saves the active reading position anchor for a book to `lirea_reading_position_v2`.
 * @param {string} bookId
 * @param {Object} anchor
 */
export function saveReadingPosition(bookId, anchor) {
  if (!bookId || !anchor) return;
  const v2Store = safeLoadJSON(STORAGE_KEYS_V2.readingPosition, {});
  v2Store[bookId] = {
    bookId,
    chapterIndex: typeof anchor.chapterIndex === 'number' ? anchor.chapterIndex : 0,
    paragraphIndex: typeof anchor.paragraphIndex === 'number' ? anchor.paragraphIndex : 0,
    charOffset: typeof anchor.charOffset === 'number' ? anchor.charOffset : 0,
    pct: typeof anchor.pct === 'number' ? anchor.pct : 0,
    pageNumber: typeof anchor.pageNumber === 'number' ? anchor.pageNumber : 1,
    timestamp: Date.now()
  };
  safeSaveJSON(STORAGE_KEYS_V2.readingPosition, v2Store);
}

/**
 * Enhances a legacy bookmark object with paragraph anchor metadata without modifying existing fields.
 * @param {Object} bm
 * @param {Object} book
 * @returns {Object}
 */
export function enhanceBookmarkWithAnchor(bm, book) {
  if (!bm || !book) return bm;
  if (typeof bm.paragraphIndex === 'number') return bm;
  const anchor = resolveAnchorFromPage(book, bm.pageNumber, 0);
  return {
    ...bm,
    chapterIndex: typeof bm.chapterIndex === 'number' ? bm.chapterIndex : anchor.chapterIndex,
    paragraphIndex: anchor.paragraphIndex,
    charOffset: anchor.charOffset
  };
}

/**
 * Enhances a legacy highlight object with paragraph anchor metadata while preserving all existing fields.
 * Note: Legacy highlights are already text-anchored via `quote`. This adds paragraph-level index.
 * @param {Object} hl
 * @param {Object} book
 * @returns {Object}
 */
export function enhanceHighlightWithAnchor(hl, book) {
  if (!hl || !book) return hl;
  if (typeof hl.paragraphIndex === 'number') return hl;

  let paragraphIndex = 0;
  let charOffset = 0;
  const cIdx = typeof hl.chapterIndex === 'number' ? hl.chapterIndex : 0;

  if (Array.isArray(book.chapters) && book.chapters[cIdx] && Array.isArray(book.chapters[cIdx].paragraphs) && hl.quote) {
    const paras = book.chapters[cIdx].paragraphs;
    const cleanQ = String(hl.quote).trim();
    const foundIdx = paras.findIndex(p => p.includes(cleanQ));
    if (foundIdx !== -1) {
      paragraphIndex = foundIdx;
      charOffset = Math.max(0, paras[foundIdx].indexOf(cleanQ));
    }
  }

  return {
    ...hl,
    paragraphIndex,
    charOffset
  };
}
