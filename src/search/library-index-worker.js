/**
 * Background Web Worker for Global Library Inverted Index Construction.
 * Strips stop-words and builds a Word -> [BookID + ChapterIndex + Snippet] inverted index
 * off the main UI thread.
 */

const STOP_WORDS = new Set([
  'the', 'and', 'is', 'in', 'to', 'of', 'that', 'for', 'with', 'on', 'as', 'are',
  'was', 'were', 'be', 'been', 'being', 'by', 'at', 'from', 'or', 'an', 'this',
  'which', 'but', 'not', 'have', 'had', 'has', 'his', 'her', 'they', 'their',
  'them', 'you', 'your', 'our', 'who', 'whom', 'whose', 'what', 'when', 'where',
  'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
  'some', 'such', 'no', 'nor', 'only', 'own', 'same', 'so', 'than', 'too',
  'very', 'can', 'will', 'just', 'should', 'now', 'into', 'about', 'after',
  'before', 'between', 'through', 'during', 'under', 'over', 'again', 'then',
  'once', 'here', 'there', 'would', 'could', 'should', 'shall', 'might', 'must'
]);

function stripHtml(raw) {
  if (!raw) return '';
  return String(raw).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenizeAndIndexBook(book, invertedMap) {
  if (!book || !book.id) return;
  const bookId = book.id;
  const bookTitle = book.title || 'Untitled';
  const bookAuthor = book.author || 'Unknown Author';

  const addTokensFromBlock = (rawText, chapterIndex, chapterTitle) => {
    const cleanText = stripHtml(rawText);
    if (!cleanText) return;

    const words = cleanText.toLowerCase().match(/[a-z0-9]{3,28}/g);
    if (!words) return;

    const seenInChapter = new Set();
    for (const token of words) {
      if (STOP_WORDS.has(token)) continue;
      if (seenInChapter.has(token)) continue;
      seenInChapter.add(token);

      // Extract a concise snippet around the first occurrence of token in this block
      const idx = cleanText.toLowerCase().indexOf(token);
      const start = Math.max(0, idx - 45);
      const end = Math.min(cleanText.length, idx + token.length + 75);
      const snippet = (start > 0 ? '...' : '') + cleanText.slice(start, end).trim() + (end < cleanText.length ? '...' : '');

      let postings = invertedMap.get(token);
      if (!postings) {
        postings = [];
        invertedMap.set(token, postings);
      }

      // Avoid duplicate (bookId, chapterIndex) pair for the same token
      if (!postings.some(p => p.bookId === bookId && p.chapterIndex === chapterIndex)) {
        if (postings.length < 40) {
          postings.push({
            bookId,
            title: bookTitle,
            author: bookAuthor,
            chapterIndex,
            chapterTitle: chapterTitle || `Chapter ${chapterIndex + 1}`,
            snippet
          });
        }
      }
    }
  };

  // Index metadata & synopsis (chapterIndex = 0)
  const metaBlob = [book.title, book.author, book.category, book.description, book.synopsis].filter(Boolean).join(' — ');
  if (metaBlob) {
    addTokensFromBlock(metaBlob, 0, 'Book Overview');
  }

  // Index chapters if present
  if (Array.isArray(book.chapters) && book.chapters.length > 0) {
    for (let cIdx = 0; cIdx < book.chapters.length; cIdx++) {
      const chap = book.chapters[cIdx];
      if (!chap) continue;
      const chapTitle = chap.title || `Chapter ${cIdx + 1}`;
      const paraText = Array.isArray(chap.paragraphs)
        ? chap.paragraphs.map(p => (typeof p === 'string' ? p : (p?.text || ''))).join(' ')
        : (chap.content || chap.text || '');
      addTokensFromBlock(paraText, cIdx, chapTitle);
    }
  } else if (Array.isArray(book.pages) && book.pages.length > 0) {
    for (let pIdx = 0; pIdx < Math.min(book.pages.length, 120); pIdx++) {
      const p = book.pages[pIdx];
      const text = p?.html || p?.text || '';
      const cIdx = typeof p?.chapterIndex === 'number' ? p.chapterIndex : pIdx;
      addTokensFromBlock(text, cIdx, p?.chapterTitle || `Page ${pIdx + 1}`);
    }
  }
}

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'INDEX_BOOKS' && Array.isArray(data.books)) {
    const invertedMap = new Map();
    for (const book of data.books) {
      tokenizeAndIndexBook(book, invertedMap);
    }
    const serialized = [];
    for (const [word, postings] of invertedMap.entries()) {
      serialized.push({ word, postings });
    }
    self.postMessage({
      type: 'INDEX_BUILT',
      requestId: data.requestId || null,
      entries: serialized,
      bookCount: data.books.length
    });
  }
});
