/**
 * Reading progress and predictive "Time Left in Chapter" estimation engine for Liréa Reader.
 * Dynamically uses the user's 5-page rolling average WPM from `readerTracking.getRollingWpm()`
 * (falling back to READER_WPM = 230).
 */

import { READER_WPM } from './types.js';
import { countWords, readerTracking } from '../tracking/index.js';

export function calculateBookWordMetrics(book) {
  if (!book || !Array.isArray(book.chapters)) {
    return {
      totalWords: 50000,
      chapterWordCounts: []
    };
  }

  const chapterWordCounts = book.chapters.map(chap => {
    if (!chap || !Array.isArray(chap.paragraphs)) return 500;
    return chap.paragraphs.reduce((sum, p) => sum + countWords(typeof p === 'string' ? p : (p?.text || '')), 0);
  });

  const totalWords = chapterWordCounts.reduce((sum, count) => sum + count, 0);

  return {
    totalWords: Math.max(1, totalWords),
    chapterWordCounts
  };
}

export function formatTimeLeftHuman(minutes) {
  if (minutes <= 1) return '1 min left';
  if (minutes < 60) return `${Math.round(minutes)} mins left`;
  const hrs = Math.floor(minutes / 60);
  const remainingMins = Math.round(minutes % 60);
  return remainingMins > 0 ? `${hrs} hr ${remainingMins} mins left` : `${hrs} hr left`;
}

/**
 * Computes time left in chapter and time left in book using rolling WPM.
 * @param {Object} book
 * @param {number} currentChapterIndex
 * @param {number} currentParagraphIndex
 * @param {number} totalParagraphsInChapter
 * @param {number} [overrideWpm]
 * @returns {{ wpm: number, wordsLeftInChapter: number, minLeftInChapter: number, minLeftInBook: number, chapterTimeText: string, bookTimeText: string, fullCaption: string }}
 */
export function estimateReadingTimeLeft(book, currentChapterIndex, currentParagraphIndex, totalParagraphsInChapter, overrideWpm = null) {
  const { chapterWordCounts } = calculateBookWordMetrics(book);
  const activeWpm = Math.max(60, Number(overrideWpm) || readerTracking.getRollingWpm() || READER_WPM);

  const chapIdx = Math.max(0, Math.min(chapterWordCounts.length - 1, currentChapterIndex || 0));
  const chapWords = chapterWordCounts[chapIdx] || 1500;

  // Exact words remaining in current chapter from currentParagraphIndex onward if paragraphs array is available
  let wordsLeftInCurrentChapter = 0;
  const chapObj = book?.chapters?.[chapIdx];
  if (chapObj && Array.isArray(chapObj.paragraphs) && chapObj.paragraphs.length > 0) {
    const startIdx = Math.max(0, Math.min(chapObj.paragraphs.length - 1, currentParagraphIndex || 0));
    for (let i = startIdx; i < chapObj.paragraphs.length; i++) {
      const p = chapObj.paragraphs[i];
      wordsLeftInCurrentChapter += countWords(typeof p === 'string' ? p : (p?.text || ''));
    }
  } else {
    const parasInChap = Math.max(1, totalParagraphsInChapter || 1);
    const chapFractionRemaining = Math.max(0, 1 - ((currentParagraphIndex + 1) / parasInChap));
    wordsLeftInCurrentChapter = Math.round(chapWords * chapFractionRemaining);
  }

  // Words remaining in subsequent chapters
  let wordsLeftInSubsequentChapters = 0;
  for (let i = chapIdx + 1; i < chapterWordCounts.length; i++) {
    wordsLeftInSubsequentChapters += chapterWordCounts[i];
  }

  const totalWordsLeftInBook = wordsLeftInCurrentChapter + wordsLeftInSubsequentChapters;

  const minLeftInChapter = Math.max(1, Math.ceil(wordsLeftInCurrentChapter / activeWpm));
  const minLeftInBook = Math.max(1, Math.ceil(totalWordsLeftInBook / activeWpm));

  const chapterTimeText = `${formatTimeLeftHuman(minLeftInChapter)} in chapter`;
  const bookTimeText = `${formatTimeLeftHuman(minLeftInBook)} in book`;
  const fullCaption = `${chapterTimeText} • ${bookTimeText}`;

  return {
    wpm: activeWpm,
    wordsLeftInChapter: wordsLeftInCurrentChapter,
    minLeftInChapter,
    minLeftInBook,
    chapterTimeText,
    bookTimeText,
    fullCaption
  };
}

export function updateReaderProgressUI(elements, metrics) {
  const { scrubberFill, progressLabel, chapterPagesLeftLabel, bottomTimeLeftLabel } = elements;
  const { pct, pageNumber, totalPages, fullCaption, chapterTimeText } = metrics;

  if (scrubberFill) {
    scrubberFill.style.width = `${Math.max(1, Math.min(100, pct || 1))}%`;
  }
  if (progressLabel) {
    progressLabel.textContent = `${pageNumber || 1} / ${totalPages || 100}`;
  }
  if (chapterPagesLeftLabel) {
    chapterPagesLeftLabel.textContent = fullCaption || '';
  }
  const bottomPill = bottomTimeLeftLabel || (typeof document !== 'undefined' ? document.getElementById('reader-time-left-pill') : null);
  if (bottomPill) {
    bottomPill.textContent = chapterTimeText || (fullCaption ? fullCaption.split('•')[0].trim() : '');
  }
}

if (typeof window !== 'undefined') {
  window.__lireaEstimateReadingTimeLeft = estimateReadingTimeLeft;
}
