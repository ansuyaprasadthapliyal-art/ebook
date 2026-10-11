import { resolveAnchorFromPage, enhanceBookmarkWithAnchor, enhanceHighlightWithAnchor } from '../src/reader/anchors.js';

console.log('=================================================================');
console.log('       TESTING READING POSITION & ANNOTATION MIGRATION           ');
console.log('=================================================================\n');

// Mock book with 3 chapters and paragraphs
const mockBook = {
  id: 'test-book-migration',
  title: 'Test Journey',
  chapters: [
    { title: 'Chapter 1', paragraphs: ['Paragraph 0 in chapter 1.', 'Paragraph 1 in chapter 1.', 'Paragraph 2 in chapter 1.'] },
    { title: 'Chapter 2', paragraphs: ['Paragraph 0 in chapter 2.', 'Paragraph 1 in chapter 2.', 'Paragraph 2 in chapter 2.'] },
    { title: 'Chapter 3', paragraphs: ['Paragraph 0 in chapter 3.', 'Paragraph 1 in chapter 3.', 'Paragraph 2 in chapter 3.'] }
  ],
  chapterPageRanges: {
    '0': { start: 1, end: 10 },
    '1': { start: 11, end: 20 },
    '2': { start: 21, end: 30 }
  }
};

// 1. Test page-to-anchor mapping
const anchorP5 = resolveAnchorFromPage(mockBook, 5, 15);
console.log('Legacy Page 5 anchor:', anchorP5);
if (anchorP5.chapterIndex !== 0 || typeof anchorP5.paragraphIndex !== 'number') {
  console.error('FAIL: Page 5 should map to Chapter 0');
  process.exit(1);
}

const anchorP15 = resolveAnchorFromPage(mockBook, 15, 50);
console.log('Legacy Page 15 anchor:', anchorP15);
if (anchorP15.chapterIndex !== 1 || typeof anchorP15.paragraphIndex !== 'number') {
  console.error('FAIL: Page 15 should map to Chapter 1');
  process.exit(1);
}

// 2. Test legacy bookmark enhancement
const legacyBookmark = {
  id: 'bm-12345',
  bookId: 'test-book-migration',
  pageNumber: 15,
  chapterIndex: 1,
  createdAt: '2026-10-10T00:00:00.000Z'
};
const enhancedBm = enhanceBookmarkWithAnchor(legacyBookmark, mockBook);
console.log('Enhanced Bookmark:', enhancedBm);
if (enhancedBm.pageNumber !== 15 || typeof enhancedBm.paragraphIndex !== 'number') {
  console.error('FAIL: Bookmark must retain pageNumber while adding paragraphIndex');
  process.exit(1);
}

// 3. Test legacy highlight enhancement
const legacyHighlight = {
  id: 'hl-98765',
  bookId: 'test-book-migration',
  chapterIndex: 0,
  pageNumber: 2,
  quote: 'Paragraph 1 in chapter 1',
  note: 'A test note',
  color: 'gold'
};
const enhancedHl = enhanceHighlightWithAnchor(legacyHighlight, mockBook);
console.log('Enhanced Highlight:', enhancedHl);
if (enhancedHl.paragraphIndex !== 1 || enhancedHl.quote !== 'Paragraph 1 in chapter 1' || enhancedHl.pageNumber !== 2) {
  console.error('FAIL: Highlight must retain quote, pageNumber, and match paragraph 1');
  process.exit(1);
}

console.log('\nSUCCESS: All migration tests passed cleanly.');
