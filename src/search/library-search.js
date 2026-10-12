/**
 * Global Full-Text Search Across the Library (`lirea_library_search_index_v1`).
 * - Uses a background Web Worker (`library-index-worker.js`) with non-blocking fallback
 * - Strips stop-words and persists an inverted index (Word -> BookID + ChapterIndex + Snippet) in IndexedDB
 * - Renders instant full-text library chapter hits when searching in `#library-search`
 */

const DB_NAME = 'lirea_library_search_index_v1';
const DB_VERSION = 1;
const STORE_INVERTED = 'inverted_index';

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

export class GlobalLibrarySearchEngine {
  constructor() {
    this.memoryIndex = new Map(); // word -> Array<{ bookId, title, author, chapterIndex, chapterTitle, snippet }>
    this.indexedBookIds = new Set();
    this.dbPromise = null;
    this.worker = null;
  }

  openDatabase() {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_INVERTED)) {
            db.createObjectStore(STORE_INVERTED, { keyPath: 'word' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) {
        resolve(null);
      }
    });

    return this.dbPromise;
  }

  initWorker() {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
    if (this.worker) return this.worker;
    try {
      this.worker = new Worker(new URL('./library-index-worker.js', import.meta.url), { type: 'module' });
      this.worker.addEventListener('message', (event) => {
        const data = event.data || {};
        if (data.type === 'INDEX_BUILT' && Array.isArray(data.entries)) {
          this.mergeEntriesIntoIndex(data.entries);
        }
      });
    } catch (e) {
      this.worker = null;
    }
    return this.worker;
  }

  async mergeEntriesIntoIndex(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return;

    const modifiedWords = [];
    for (const { word, postings } of entries) {
      if (!word || !Array.isArray(postings)) continue;
      let existing = this.memoryIndex.get(word);
      if (!existing) {
        existing = [];
        this.memoryIndex.set(word, existing);
      }
      for (const p of postings) {
        if (!existing.some(e => e.bookId === p.bookId && e.chapterIndex === p.chapterIndex)) {
          existing.push(p);
        }
      }
      modifiedWords.push({ word, postings: existing });
    }

    // Persist batch to IndexedDB asynchronously
    const db = await this.openDatabase();
    if (db && modifiedWords.length > 0) {
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_INVERTED, 'readwrite');
          const store = tx.objectStore(STORE_INVERTED);
          // Limit batch write size per transaction for responsiveness
          for (let i = 0; i < Math.min(modifiedWords.length, 600); i++) {
            store.put(modifiedWords[i]);
          }
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (e) {
          resolve(false);
        }
      });
    }
  }

  /**
   * Synchronously or cooperatively indexes a single book (or array of books) into the inverted index.
   */
  async indexBooks(books = []) {
    const bookList = (Array.isArray(books) ? books : [books]).filter(
      b => b && b.id && !b.quarantined && !(typeof window !== 'undefined' && window.isBookQuarantined?.(b.id))
    );
    if (bookList.length === 0) return 0;

    // 1. Dispatch to background Web Worker if available
    const worker = this.initWorker();
    if (worker) {
      try {
        const slimBooks = bookList.map(b => ({
          id: b.id,
          title: b.title,
          author: b.author,
          category: b.category,
          description: b.description,
          synopsis: b.synopsis,
          chapters: Array.isArray(b.chapters) ? b.chapters.slice(0, 40) : undefined
        }));
        worker.postMessage({ type: 'INDEX_BOOKS', books: slimBooks });
      } catch (e) {}
    }

    // 2. Also populate local in-memory + IndexedDB index cooperatively so immediate queries succeed
    const localMap = new Map();
    for (const book of bookList) {
      this.indexedBookIds.add(book.id);
      const bookId = book.id;
      const bookTitle = book.title || 'Untitled';
      const bookAuthor = book.author || 'Unknown Author';

      const ingestBlock = (rawText, chapterIndex, chapterTitle) => {
        const cleanText = stripHtml(rawText);
        if (!cleanText) return;
        const words = cleanText.toLowerCase().match(/[a-z0-9]{3,28}/g);
        if (!words) return;

        const seen = new Set();
        for (const token of words) {
          if (STOP_WORDS.has(token) || seen.has(token)) continue;
          seen.add(token);

          const idx = cleanText.toLowerCase().indexOf(token);
          const start = Math.max(0, idx - 45);
          const end = Math.min(cleanText.length, idx + token.length + 75);
          const snippet = (start > 0 ? '...' : '') + cleanText.slice(start, end).trim() + (end < cleanText.length ? '...' : '');

          let arr = localMap.get(token);
          if (!arr) {
            arr = [];
            localMap.set(token, arr);
          }
          if (!arr.some(x => x.bookId === bookId && x.chapterIndex === chapterIndex)) {
            arr.push({
              bookId,
              title: bookTitle,
              author: bookAuthor,
              chapterIndex,
              chapterTitle: chapterTitle || `Chapter ${chapterIndex + 1}`,
              snippet
            });
          }
        }
      };

      const metaBlob = [book.title, book.author, book.category, book.description, book.synopsis].filter(Boolean).join(' — ');
      if (metaBlob) ingestBlock(metaBlob, 0, 'Book Overview');

      if (Array.isArray(book.chapters)) {
        for (let cIdx = 0; cIdx < book.chapters.length; cIdx++) {
          const chap = book.chapters[cIdx];
          if (!chap) continue;
          const pText = Array.isArray(chap.paragraphs)
            ? chap.paragraphs.map(p => (typeof p === 'string' ? p : (p?.text || ''))).join(' ')
            : (chap.content || chap.text || '');
          ingestBlock(pText, cIdx, chap.title || `Chapter ${cIdx + 1}`);
        }
      } else if (Array.isArray(book.pages)) {
        for (let pIdx = 0; pIdx < Math.min(book.pages.length, 80); pIdx++) {
          const p = book.pages[pIdx];
          ingestBlock(p?.html || p?.text || '', p?.chapterIndex || pIdx, p?.chapterTitle || `Page ${pIdx + 1}`);
        }
      }
    }

    const entries = [];
    for (const [word, postings] of localMap.entries()) {
      entries.push({ word, postings });
    }
    await this.mergeEntriesIntoIndex(entries);
    return entries.length;
  }

  /**
   * Queries the inverted index (memory + IndexedDB) for a word or multi-word query across all indexed books.
   */
  async search(rawQuery, limit = 15) {
    const clean = String(rawQuery || '').toLowerCase().trim();
    if (!clean) return [];

    const queryTokens = (clean.match(/[a-z0-9]{3,28}/g) || []).filter(t => !STOP_WORDS.has(t));
    if (queryTokens.length === 0) return [];

    const db = await this.openDatabase();
    const tokenPostingLists = [];

    for (const token of queryTokens) {
      let postings = this.memoryIndex.get(token) || [];

      // Also check prefix matches in memoryIndex if exact match is small
      if (postings.length < 5) {
        for (const [indexedWord, list] of this.memoryIndex.entries()) {
          if (indexedWord !== token && indexedWord.startsWith(token)) {
            postings = postings.concat(list);
            if (postings.length >= 25) break;
          }
        }
      }

      if (postings.length === 0 && db) {
        const dbRow = await new Promise((resolve) => {
          try {
            const tx = db.transaction(STORE_INVERTED, 'readonly');
            const req = tx.objectStore(STORE_INVERTED).get(token);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
          } catch (e) {
            resolve(null);
          }
        });
        if (dbRow && Array.isArray(dbRow.postings)) {
          postings = dbRow.postings;
          this.memoryIndex.set(token, postings);
        }
      }

      tokenPostingLists.push(postings);
    }

    // Score (bookId, chapterIndex) hits by how many query tokens matched
    const hitScores = new Map();
    tokenPostingLists.forEach((list) => {
      for (const item of list) {
        if (!item || (typeof window !== 'undefined' && window.isBookQuarantined?.(item.bookId))) continue;
        const key = `${item.bookId}::${item.chapterIndex}`;
        const existing = hitScores.get(key);
        if (!existing) {
          hitScores.set(key, { ...item, score: 1 });
        } else {
          existing.score += 1;
        }
      }
    });

    return Array.from(hitScores.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  renderSearchDropdownResults(query, hits) {
    let panel = document.getElementById('library-fulltext-hits-panel');
    const viewLibrary = document.getElementById('view-library');
    if (!viewLibrary) return;

    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'library-fulltext-hits-panel';
      panel.className = 'library-fulltext-hits-panel';
      panel.style.cssText = 'margin: 0 0 20px 0; padding: 14px 18px; border-radius: 14px; background: var(--bg-card, rgba(255,255,255,0.06)); border: 1px solid var(--border-soft, rgba(255,255,255,0.14)); display: none;';
      viewLibrary.insertBefore(panel, viewLibrary.firstChild);
    }

    if (!query || query.trim().length < 3 || !Array.isArray(hits) || hits.length === 0) {
      panel.style.display = 'none';
      panel.innerHTML = '';
      return;
    }

    panel.style.display = 'block';
    panel.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
        <strong style="font-size:0.88rem; letter-spacing:0.03em; text-transform:uppercase; opacity:0.85;">
          Global Full-Text Chapter Matches (${hits.length})
        </strong>
        <span style="font-size:0.78rem; opacity:0.65;">IndexedDB Inverted Index</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:10px;">
        ${hits.slice(0, 6).map(h => `
          <button type="button" class="global-ft-hit-card" data-book-id="${h.bookId}" data-chapter-idx="${h.chapterIndex}"
            style="text-align:left; padding:10px 12px; border-radius:10px; border:1px solid rgba(128,128,128,0.22); background:rgba(128,128,128,0.06); color:inherit; cursor:pointer;">
            <div style="font-weight:700; font-size:0.9rem; margin-bottom:2px;">${h.title}</div>
            <div style="font-size:0.76rem; opacity:0.75; margin-bottom:5px;">${h.chapterTitle} • ${h.author}</div>
            <div style="font-size:0.8rem; opacity:0.9; line-height:1.35;">${h.snippet}</div>
          </button>
        `).join('')}
      </div>
    `;

    panel.querySelectorAll('.global-ft-hit-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const bookId = btn.getAttribute('data-book-id');
        const chapIdx = parseInt(btn.getAttribute('data-chapter-idx'), 10) || 0;
        if (typeof window.openBookInReader === 'function' && bookId) {
          window.openBookInReader(bookId, chapIdx + 1);
        }
      });
    });
  }

  init() {
    if (typeof window === 'undefined') return;

    const bootstrapCatalogIndex = () => {
      const books = window.libraryBooks || [];
      if (books.length > 0) {
        this.indexBooks(books);
      }

      const searchInput = document.getElementById('library-search');
      if (searchInput && !searchInput._ftSearchBound) {
        searchInput._ftSearchBound = true;
        searchInput.addEventListener('input', async (e) => {
          const q = (e.target.value || '').trim();
          if (q.length < 3) {
            this.renderSearchDropdownResults('', []);
            return;
          }
          const hits = await this.search(q, 8);
          this.renderSearchDropdownResults(q, hits);
        });
      }
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', () => setTimeout(bootstrapCatalogIndex, 200));
    } else {
      setTimeout(bootstrapCatalogIndex, 200);
    }
  }
}

export const globalLibrarySearch = new GlobalLibrarySearchEngine();
globalLibrarySearch.init();

if (typeof window !== 'undefined') {
  window.__lireaLibrarySearch = globalLibrarySearch;
}
