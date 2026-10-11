/**
 * Reading progress and time-left estimation engine for Liréa Reader.
 * Calculates time remaining using the standard reading speed constant (READER_WPM = 230).
 */

import { READER_WPM } from './types.js';
import { countWords } from '../tracking/index.js';

export function calculateBookWordMetrics(book) {
  if (!book || !Array.isArray(book.chapters)) {
    return {
      totalWords: 50000,
      chapterWordCounts: []
    };
  }

  const chapterWordCounts = book.chapters.map(chap => {
    if (!chap || !Array.isArray(chap.paragraphs)) return 500;
    return chap.paragraphs.reduce((sum, p) => sum + countWords(p), 0);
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
 * Computes time left in chapter and time left in book.
 * @param {Object} book
 * @param {number} currentChapterIndex
 * @param {number} currentParagraphIndex
 * @param {number} totalParagraphsInChapter
 * @returns {{ minLeftInChapter: number, minLeftInBook: number, chapterTimeText: string, bookTimeText: string, fullCaption: string }}
 */
export function estimateReadingTimeLeft(book, currentChapterIndex, currentParagraphIndex, totalParagraphsInChapter) {
  const { totalWords, chapterWordCounts } = calculateBookWordMetrics(book);

  const chapIdx = Math.max(0, Math.min(chapterWordCounts.length - 1, currentChapterIndex || 0));
  const chapWords = chapterWordCounts[chapIdx] || 1500;

  // Fraction of current chapter remaining
  const parasInChap = Math.max(1, totalParagraphsInChapter || 1);
  const chapFractionRemaining = Math.max(0, 1 - ((currentParagraphIndex + 1) / parasInChap));
  const wordsLeftInCurrentChapter = chapWords * chapFractionRemaining;

  // Words remaining in subsequent chapters
  let wordsLeftInSubsequentChapters = 0;
  for (let i = chapIdx + 1; i < chapterWordCounts.length; i++) {
    wordsLeftInSubsequentChapters += chapterWordCounts[i];
  }

  const totalWordsLeftInBook = wordsLeftInCurrentChapter + wordsLeftInSubsequentChapters;

  const minLeftInChapter = Math.max(1, Math.ceil(wordsLeftInCurrentChapter / READER_WPM));
  const minLeftInBook = Math.max(1, Math.ceil(totalWordsLeftInBook / READER_WPM));

  const chapterTimeText = `${formatTimeLeftHuman(minLeftInChapter)} in chapter`;
  const bookTimeText = `${formatTimeLeftHuman(minLeftInBook)} in book`;
  const fullCaption = `${chapterTimeText} • ${bookTimeText}`;

  return {
    minLeftInChapter,
    minLeftInBook,
    chapterTimeText,
    bookTimeText,
    fullCaption
  };
}

export function updateReaderProgressUI(elements, metrics) {
  const { scrubberFill, progressLabel, chapterPagesLeftLabel } = elements;
  const { pct, pageNumber, totalPages, fullCaption } = metrics;

  if (scrubberFill) {
    scrubberFill.style.width = `${Math.max(1, Math.min(100, pct || 1))}%`;
  }
  if (progressLabel) {
    progressLabel.textContent = `${pageNumber || 1} / ${totalPages || 100}`;
  }
  if (chapterPagesLeftLabel) {
    chapterPagesLeftLabel.textContent = fullCaption || '';
  }
}
