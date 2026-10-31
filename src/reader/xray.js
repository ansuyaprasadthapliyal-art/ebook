/**
 * Liréa "X-Ray" Smart Context & Local Named Entity Recognition (NER) Engine
 * - Parses book chapters/pages and LRU pagination cache for capitalized proper nouns (characters, places, entities)
 * - 100% Content-Integrity Compliant: Never invents synthetic text; always shows the exact verbatim sentence
 *   from the book where the character/entity was first introduced, plus mention frequency & jump-to-first-mention.
 */

import { paginationCache } from './pagination.js';

const COMMON_SENTENCE_STARTERS = new Set([
  'the', 'a', 'an', 'and', 'but', 'or', 'nor', 'for', 'yet', 'so',
  'in', 'on', 'at', 'to', 'from', 'by', 'with', 'about', 'against', 'between',
  'into', 'through', 'during', 'before', 'after', 'above', 'below', 'under', 'over',
  'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
  'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'no', 'nor', 'not', 'only', 'own', 'same', 'than', 'too', 'very', 'can', 'will',
  'just', 'should', 'now', 'he', 'she', 'it', 'they', 'we', 'you', 'i', 'his', 'her',
  'their', 'our', 'your', 'my', 'its', 'this', 'that', 'these', 'those', 'what', 'which',
  'who', 'whom', 'whose', 'whichever', 'whoever', 'whatever', 'however', 'therefore',
  'moreover', 'furthermore', 'nevertheless', 'nonetheless', 'meanwhile', 'consequently',
  'although', 'though', 'even', 'because', 'since', 'unless', 'until', 'while', 'whereas',
  'whether', 'if', 'as', 'though', 'upon', 'within', 'without', 'along', 'amid', 'among',
  'around', 'behind', 'Beneath', 'beside', 'besides', 'beyond', 'concerning', 'considering',
  'despite', 'down', 'except', 'following', 'inside', 'near', 'next', 'off', 'onto', 'out',
  'outside', 'past', 'per', 'plus', 'regarding', 'round', 'save', 'since', 'than', 'towards',
  'toward', 'underneath', 'unlike', 'up', 'versus', 'via', 'chapter', 'part', 'book', 'section',
  'volume', 'page', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'first', 'second', 'third', 'last', 'many', 'much', 'every', 'either', 'neither', 'another',
  'perhaps', 'indeed', 'always', 'never', 'often', 'sometimes', 'already', 'still', 'almost',
  'enough', 'quite', 'rather', 'somewhat', 'today', 'tomorrow', 'yesterday', 'tonight', 'soon',
  'later', 'early', 'suddenly', 'finally', 'quickly', 'slowly', 'silently', 'quietly', 'nothing',
  'something', 'everything', 'anything', 'everyone', 'someone', 'anyone', 'no', 'yes', 'oh', 'ah', 'well'
]);

const HONORIFICS = new Set(['Mr.', 'Mrs.', 'Ms.', 'Miss', 'Dr.', 'Prof.', 'Sir', 'Lady', 'Lord', 'Captain', 'General', 'Colonel', 'Major', 'Father', 'Mother', 'Uncle', 'Aunt', 'Saint', 'St.']);

function stripHtmlTags(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts the sentence containing the match from a paragraph.
 */
export function extractFirstSentenceSnippet(paragraphText, term) {
  const clean = stripHtmlTags(paragraphText);
  if (!clean) return '';
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const lowerTerm = String(term || '').toLowerCase().trim();
  for (const s of sentences) {
    if (s.toLowerCase().includes(lowerTerm)) {
      return s.length > 260 ? s.slice(0, 257) + '...' : s;
    }
  }
  return clean.length > 260 ? clean.slice(0, 257) + '...' : clean;
}

export class LireaXRayEngine {
  constructor(maxCachedBooks = 12) {
    this.maxCachedBooks = maxCachedBooks;
    this.bookEntityCache = new Map(); // bookId -> Map<lowerName, EntityRecord>
  }

  /**
   * Builds or retrieves the in-memory Named Entity Recognition (NER) index for a book.
   * Also cross-references the pagination LRU cache if available to attach exact page numbers.
   */
  getOrBuildEntityIndex(book) {
    if (!book || !book.id) return new Map();

    if (this.bookEntityCache.has(book.id)) {
      const cached = this.bookEntityCache.get(book.id);
      this.bookEntityCache.delete(book.id);
      this.bookEntityCache.set(book.id, cached);
      return cached;
    }

    const entityMap = new Map();

    // Check if pagination LRU cache already has computed pages for this book
    let cachedPages = null;
    for (const [key, pages] of paginationCache.cache.entries()) {
      if (key.startsWith(`${book.id}_`) && Array.isArray(pages) && pages.length > 0) {
        cachedPages = pages;
        break;
      }
    }

    const findPageNumberForLocation = (chapIdx, paraIdx) => {
      if (cachedPages) {
        const found = cachedPages.find(
          p => p.chapterIndex === chapIdx &&
               p.firstParagraphIndex <= paraIdx &&
               (p.firstParagraphIndex + (p.paragraphs?.length || 1)) > paraIdx
        );
        if (found) return found.pageNumber;
      }
      return null;
    };

    const recordEntityOccurrence = (rawName, chapIdx, chapTitle, paraIdx, paraText, explicitPageNum = null) => {
      const cleanName = rawName.replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ]+|[^A-Za-zÀ-ÖØ-öø-ÿ.]+$/g, '').trim();
      if (cleanName.length < 3) return;

      const words = cleanName.split(/\s+/);
      // Filter single-word sentence starters
      if (words.length === 1 && COMMON_SENTENCE_STARTERS.has(cleanName.toLowerCase())) {
        return;
      }
      // If first word is a common starter in a multi-word match, strip it
      if (words.length > 1 && COMMON_SENTENCE_STARTERS.has(words[0].toLowerCase()) && !HONORIFICS.has(words[0])) {
        words.shift();
      }
      const finalName = words.join(' ').trim();
      if (finalName.length < 3 || COMMON_SENTENCE_STARTERS.has(finalName.toLowerCase())) return;

      const key = finalName.toLowerCase();
      const existing = entityMap.get(key);
      if (!existing) {
        const pageNum = explicitPageNum || findPageNumberForLocation(chapIdx, paraIdx) || (chapIdx + 1);
        entityMap.set(key, {
          name: finalName,
          key,
          count: 1,
          firstMention: {
            chapterIndex: chapIdx,
            chapterTitle: chapTitle || `Chapter ${chapIdx + 1}`,
            paragraphIndex: paraIdx,
            pageNumber: pageNum,
            snippet: extractFirstSentenceSnippet(paraText, finalName)
          },
          chapters: [chapIdx]
        });
      } else {
        existing.count += 1;
        if (!existing.chapters.includes(chapIdx)) {
          existing.chapters.push(chapIdx);
        }
      }
    };

    // Regex matching capitalized proper nouns & honorific pairs (e.g. "Mr. Darcy", "Elizabeth Bennet", "Sherlock")
    const entityRegex = /\b(?:(?:Mr\.|Mrs\.|Ms\.|Miss|Dr\.|Prof\.|Sir|Lady|Lord|Captain|St\.)\s+)?[A-Z][a-z]{2,20}(?:\s+[A-Z][a-z]{2,20}){0,2}\b/g;

    if (Array.isArray(book.chapters) && book.chapters.length > 0) {
      for (let cIdx = 0; cIdx < book.chapters.length; cIdx++) {
        const chap = book.chapters[cIdx];
        if (!chap || !Array.isArray(chap.paragraphs)) continue;
        const chapTitle = chap.title || `Chapter ${cIdx + 1}`;

        for (let pIdx = 0; pIdx < chap.paragraphs.length; pIdx++) {
          const rawPara = chap.paragraphs[pIdx];
          const text = stripHtmlTags(typeof rawPara === 'string' ? rawPara : (rawPara?.text || ''));
          if (!text) continue;

          let match;
          entityRegex.lastIndex = 0;
          while ((match = entityRegex.exec(text)) !== null) {
            recordEntityOccurrence(match[0], cIdx, chapTitle, pIdx, text, null);
          }
        }
      }
    } else if (Array.isArray(book.pages) && book.pages.length > 0) {
      for (let pageIdx = 0; pageIdx < book.pages.length; pageIdx++) {
        const pageObj = book.pages[pageIdx];
        const text = stripHtmlTags(pageObj?.html || pageObj?.text || '');
        if (!text) continue;
        const cIdx = typeof pageObj?.chapterIndex === 'number' ? pageObj.chapterIndex : 0;
        const chapTitle = pageObj?.chapterTitle || `Page ${pageIdx + 1}`;

        let match;
        entityRegex.lastIndex = 0;
        while ((match = entityRegex.exec(text)) !== null) {
          recordEntityOccurrence(match[0], cIdx, chapTitle, 0, text, pageIdx + 1);
        }
      }
    }

    if (this.bookEntityCache.size >= this.maxCachedBooks) {
      const oldest = this.bookEntityCache.keys().next().value;
      this.bookEntityCache.delete(oldest);
    }
    this.bookEntityCache.set(book.id, entityMap);
    return entityMap;
  }

  /**
   * Looks up a selected name or term in the active book's NER index or LRU page cache
   * and returns its first-introduction snippet and frequency.
   */
  lookupEntity(queryText, book = null) {
    const activeBook = book ||
      window.__lireaNewReader?.currentBook ||
      window.__lireaReaderBridge?.getCurrentBook?.() ||
      null;

    const cleanQuery = String(queryText || '').replace(/\s+/g, ' ').trim();
    if (!cleanQuery || !activeBook) return null;

    const entityMap = this.getOrBuildEntityIndex(activeBook);
    const lowerQuery = cleanQuery.toLowerCase();

    // 1. Exact or partial match in the capitalized NER index
    if (entityMap.has(lowerQuery)) {
      return entityMap.get(lowerQuery);
    }
    for (const [k, record] of entityMap.entries()) {
      if (k.includes(lowerQuery) || lowerQuery.includes(k)) {
        return record;
      }
    }

    // 2. Fallback: Direct full-book scan across LRU cache / chapters for the first mention of any selected term
    if (Array.isArray(activeBook.chapters) && activeBook.chapters.length > 0) {
      let totalCount = 0;
      let firstHit = null;

      for (let cIdx = 0; cIdx < activeBook.chapters.length; cIdx++) {
        const chap = activeBook.chapters[cIdx];
        if (!chap || !Array.isArray(chap.paragraphs)) continue;
        for (let pIdx = 0; pIdx < chap.paragraphs.length; pIdx++) {
          const text = stripHtmlTags(chap.paragraphs[pIdx]);
          if (text.toLowerCase().includes(lowerQuery)) {
            totalCount += 1;
            if (!firstHit) {
              firstHit = {
                chapterIndex: cIdx,
                chapterTitle: chap.title || `Chapter ${cIdx + 1}`,
                paragraphIndex: pIdx,
                pageNumber: cIdx + 1,
                snippet: extractFirstSentenceSnippet(text, cleanQuery)
              };
            }
          }
        }
      }

      if (firstHit) {
        return {
          name: cleanQuery,
          key: lowerQuery,
          count: totalCount,
          firstMention: firstHit,
          chapters: [firstHit.chapterIndex]
        };
      }
    }

    return null;
  }

  /**
   * Opens the `#term-inspector-popover` card showing the X-Ray first-introduction snippet for the selected entity.
   */
  inspectSelection(explicitText = null, anchorRect = null) {
    const sel = typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
    const rawText = explicitText || (sel && !sel.isCollapsed ? sel.toString() : '');
    const cleanText = String(rawText || '').trim();
    if (!cleanText) return null;

    const result = this.lookupEntity(cleanText);
    if (!result || !result.firstMention) return null;

    const card = document.getElementById('term-inspector-popover');
    const titleEl = document.getElementById('term-inspector-title');
    const typeEl = document.getElementById('term-inspector-type');
    const bodyEl = document.getElementById('term-inspector-body');
    const contextEl = document.getElementById('term-inspector-context');

    if (card && titleEl && bodyEl) {
      // Ensure the popover lives inside #reader-modal when reader is open so Theme Isolation applies
      const readerModal = document.getElementById('reader-modal');
      if (readerModal && readerModal.classList.contains('open') && card.parentElement !== readerModal) {
        readerModal.appendChild(card);
      }

      if (typeEl) {
        typeEl.textContent = `X-Ray • Mentioned ${result.count} ${result.count === 1 ? 'time' : 'times'} in book`;
      }
      titleEl.textContent = result.name;
      bodyEl.textContent = `“${result.firstMention.snippet}”`;
      if (contextEl) {
        const chapLabel = result.firstMention.chapterTitle || `Chapter ${result.firstMention.chapterIndex + 1}`;
        contextEl.innerHTML = `First introduced in <strong>${chapLabel}</strong> (Paragraph ${result.firstMention.paragraphIndex + 1}) • <button type="button" id="xray-jump-first-btn" class="xray-jump-btn">Jump to First Mention →</button>`;
        const jumpBtn = document.getElementById('xray-jump-first-btn');
        if (jumpBtn) {
          jumpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            card.style.display = 'none';
            if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
              window.__lireaNewReader.goToAnchor({
                chapterIndex: result.firstMention.chapterIndex,
                paragraphIndex: result.firstMention.paragraphIndex,
                charOffset: 0
              });
            } else if (typeof window.__lireaNewReaderGoToChapter === 'function') {
              window.__lireaNewReaderGoToChapter(result.firstMention.chapterIndex);
            }
          });
        }
      }

      let rect = anchorRect;
      if (!rect && sel && sel.rangeCount > 0) {
        try { rect = sel.getRangeAt(0).getBoundingClientRect(); } catch (e) {}
      }
      const topPx = rect && rect.bottom ? Math.max(20, Math.min(window.innerHeight - 240, rect.bottom + 14)) : 120;
      const leftPx = rect && rect.left ? Math.max(20, Math.min(window.innerWidth - 360, rect.left)) : Math.round((window.innerWidth - 340) / 2);

      card.style.top = `${topPx}px`;
      card.style.left = `${leftPx}px`;
      card.style.display = 'block';
    }

    return result;
  }

  init() {
    if (typeof window === 'undefined') return;

    const bindXRayButton = () => {
      const xrayBtn = document.getElementById('xray-sel-btn');
      if (xrayBtn && !xrayBtn._xrayBound) {
        xrayBtn._xrayBound = true;
        xrayBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.inspectSelection();
        });
      }
    };

    if (document.readyState === 'loading') {
      window.addEventListener('DOMContentLoaded', bindXRayButton);
    } else {
      bindXRayButton();
    }
  }
}

export const lireaXRay = new LireaXRayEngine();
lireaXRay.init();

if (typeof window !== 'undefined') {
  window.__lireaXRay = lireaXRay;
}
