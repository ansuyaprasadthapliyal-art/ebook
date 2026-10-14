import { chromium } from 'playwright-core';
import { preview } from 'vite';
import fs from 'fs';
import path from 'path';

const RESULTS_DIR = path.resolve('tests/results');
fs.mkdirSync(RESULTS_DIR, { recursive: true });

async function launchBrowser() {
  for (const ch of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
    } catch (e) {}
  }
  throw new Error('Could not launch Chromium/Edge/Chrome browser');
}

async function openLocalPage(browser, baseUrl, urlPath = '/', viewport = { width: 1280, height: 800 }) {
  const page = await browser.newPage({ viewport });
  await page.route('**/*', (route) => {
    const reqUrl = route.request().url();
    if (reqUrl.startsWith(baseUrl) || reqUrl.startsWith('data:') || reqUrl.startsWith('blob:')) {
      route.continue();
    } else {
      route.abort();
    }
  });
  await page.goto(`${baseUrl}${urlPath}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.isBookQuarantined === 'function' && Array.isArray(window.libraryBooks) && window.libraryBooks.length > 0);
  return page;
}

async function runAllVerificationTests() {
  console.log('Starting Vite preview server on port 4179...');
  const previewServer = await preview({
    preview: { port: 4179, host: '127.0.0.1', strictPort: false }
  });
  const addr = previewServer.httpServer.address();
  const port = typeof addr === 'object' && addr ? addr.port : 4179;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`Preview server listening at ${baseUrl}`);
  const browser = await launchBrowser();

  try {
    // =========================================================================
    // 1. QUARANTINE AUDIT (Legacy & ?reader=new)
    // =========================================================================
    console.log('Running Test 1: Quarantine Audit (78 hidden IDs)...');
    const qPage = await openLocalPage(browser, baseUrl, '/');

    const quarantineLegacy = await qPage.evaluate(async () => {
      const registry = window.QUARANTINED_BOOK_REASONS || {};
      const hiddenIds = Object.keys(registry);
      const allBooks = window.libraryBooks || [];
      const activeBooks = allBooks.filter(b => !window.isBookQuarantined(b));
      const shelfCards = Array.from(document.querySelectorAll('#library-grid [data-book-id]')).map(el => el.getAttribute('data-book-id'));
      const leakedOnShelf = shelfCards.filter(id => registry[id]);

      // Search test for quarantined books
      const searchInput = document.getElementById('search-input');
      const searchTests = ['Think and Grow Rich', 'Eloquent JavaScript', 'Pro Git', 'Monte Cristo'];
      const searchLeaks = [];
      for (const q of searchTests) {
        if (searchInput) {
          searchInput.value = q;
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const visibleIds = Array.from(document.querySelectorAll('#library-grid [data-book-id]')).map(el => el.getAttribute('data-book-id'));
        const leaked = visibleIds.filter(id => registry[id]);
        if (leaked.length > 0) searchLeaks.push({ query: q, leaked });
      }
      if (searchInput) {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }

      // Direct opening test on sample of quarantined books including the 3 licensing-risk books
      const directOpenSamples = ['book-paid-2', 'book-paid-7', 'book-free-7', 'book-paid-19', 'book-paid-21', 'book-free-119'];
      const directOpenResults = {};
      for (const id of directOpenSamples) {
        const res = await window.openBookInReader(id);
        const modalOpen = document.getElementById('reader-modal')?.classList.contains('open') || false;
        directOpenResults[id] = { returned: res, modalOpened: modalOpen };
      }

      const detailedList = hiddenIds.map(id => {
        const b = allBooks.find(x => x.id === id);
        return {
          id,
          title: b ? b.title : 'Unknown',
          author: b ? b.author : 'Unknown',
          reason: registry[id]
        };
      });

      return {
        totalCatalogBooks: allBooks.length,
        quarantinedCount: hiddenIds.length,
        activeLibraryCount: activeBooks.length,
        shelfRenderedCount: shelfCards.length,
        leakedOnShelf,
        searchLeaks,
        directOpenResults,
        hiddenIds,
        detailedList
      };
    });
    await qPage.close();

    const qPageNew = await openLocalPage(browser, baseUrl, '/?reader=new');
    const quarantineNewReader = await qPageNew.evaluate(async () => {
      const directOpenSamples = ['book-paid-2', 'book-paid-7', 'book-free-7', 'book-paid-19', 'book-paid-21', 'book-free-119'];
      const directOpenResults = {};
      for (const id of directOpenSamples) {
        const res = await window.__lireaNewReader.openBook(id);
        const modalOpen = document.getElementById('reader-modal')?.classList.contains('open') || false;
        directOpenResults[id] = { returned: res, modalOpened: modalOpen };
      }
      return { directOpenResults };
    });
    await qPageNew.close();

    const quarantineReport = {
      timestamp: new Date().toISOString(),
      status: (
        quarantineLegacy.quarantinedCount === 78 &&
        quarantineLegacy.activeLibraryCount === 233 &&
        quarantineLegacy.leakedOnShelf.length === 0 &&
        quarantineLegacy.searchLeaks.length === 0 &&
        Object.values(quarantineLegacy.directOpenResults).every(r => r.returned === false && r.modalOpened === false) &&
        Object.values(quarantineNewReader.directOpenResults).every(r => r.returned === false && r.modalOpened === false)
      ) ? 'PASS' : 'FAIL',
      legacy: quarantineLegacy,
      newReader: quarantineNewReader
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'quarantine-audit.json'), JSON.stringify(quarantineReport, null, 2));
    console.log(`Test 1 Status: ${quarantineReport.status} (${quarantineLegacy.quarantinedCount} hidden, ${quarantineLegacy.activeLibraryCount} active)`);

    // =========================================================================
    // 2. PAGINATOR COVERAGE & NO-OVERFLOW TEST (Legacy & ?reader=new)
    //    + RUNTIME TEXT REWRITING REMOVAL CHECK
    // =========================================================================
    console.log('Running Test 2A: Legacy Paginator Coverage across 233 books x 3 font sizes x 3 viewports...');
    const pPage = await openLocalPage(browser, baseUrl, '/');

    // Preload all 233 active books' JSON files + book-free-63 in browser memory once
    await pPage.evaluate(async () => {
      const active = window.libraryBooks.filter(b => !window.isBookQuarantined(b) || b.id === 'book-free-63');
      await Promise.all(active.map(async (b) => {
        if (!b._fullLoaded && /^book-/.test(b.id)) {
          try {
            const r = await fetch(`books/${b.id}.json`);
            if (r.ok) {
              const d = await r.json();
              if (d && Array.isArray(d.chapters) && d.chapters.length > 0) {
                b.chapters = d.chapters;
                b._fullLoaded = true;
              }
            }
          } catch (e) {}
        }
      }));
    });

    // Check runtime text rewriting removal first
    const textRewritingCheck = await pPage.evaluate(async () => {
      const testBook = window.libraryBooks.find(b => b.id === 'book-free-2');
      window.ensureBookPagesBuilt(testBook, true);
      const sourceChapters = testBook.chapters || [];
      const sourceParas = [];
      sourceChapters.forEach((ch, cIdx) => {
        (ch.paragraphs || []).forEach((p, pIdx) => {
          const t = String(typeof p === 'string' ? p : (p?.caption || '')).trim();
          if (t) sourceParas.push({ cIdx, pIdx, text: t });
        });
      });

      const pageParaByIdx = new Map();
      (testBook.pages || []).forEach(pg => {
        if (pg.type !== 'content' || !Array.isArray(pg.blocks)) return;
        pg.blocks.forEach(blk => {
          if (blk.type === 'paragraph') {
            const key = `${blk.chapterIndex ?? pg.chapterIndex}:${blk.pIdx}`;
            const prev = pageParaByIdx.get(key) || '';
            pageParaByIdx.set(key, prev ? `${prev} ${blk.text}` : blk.text);
          }
        });
      });

      let exactMatches = 0;
      const mismatches = [];
      for (const sp of sourceParas) {
        const key = `${sp.cIdx}:${sp.pIdx}`;
        const reconstructed = (pageParaByIdx.get(key) || '').replace(/\s+/g, ' ').trim();
        const original = sp.text.replace(/\s+/g, ' ').trim();
        if (reconstructed === original) {
          exactMatches++;
        } else {
          mismatches.push({ key, original: original.slice(0, 80), reconstructed: reconstructed.slice(0, 80) });
        }
      }

      const sampleInput = 'word_with_underscore and well-known hyphen';
      const highlightedOut = window.__lireaReaderBridge.applyTextHighlightsAndSearch(sampleInput, 0, 0);

      return {
        bookId: 'book-free-2',
        totalSourceParagraphs: sourceParas.length,
        exactUnmodifiedParagraphs: exactMatches,
        mismatchesCount: mismatches.length,
        mismatches: mismatches.slice(0, 5),
        underscorePreservedInHighlightFn: highlightedOut.includes('word_with_underscore') && !highlightedOut.includes('—')
      };
    });
    fs.writeFileSync(path.join(RESULTS_DIR, 'text-rewriting-check.json'), JSON.stringify({
      timestamp: new Date().toISOString(),
      status: (textRewritingCheck.mismatchesCount === 0 && textRewritingCheck.underscorePreservedInHighlightFn) ? 'PASS' : 'FAIL',
      ...textRewritingCheck
    }, null, 2));

    // Before/After page counts at default settings (1280x800, default 15px double spread) for the 3 requested books
    const beforeAfterBooks = await pPage.evaluate(() => {
      const targets = [
        { id: 'book-free-2', title: 'As a Man Thinketh', beforePagesMain: 14 },
        { id: 'book-free-63', title: 'The Scarlet Letter', beforePagesMain: 71 },
        { id: 'book-free-5', title: 'Pride and Prejudice', beforePagesMain: 112 }
      ];
      const modal = document.getElementById('reader-modal');
      modal.classList.remove('open');
      window.readerSettings.sizeDouble = 15;
      window.readerSettings.sizeSingle = 16;
      window.readerSettings.line = 1.65;
      window.applyReaderSettings();

      return targets.map(t => {
        const b = window.libraryBooks.find(x => x.id === t.id);
        window.ensureBookPagesBuilt(b, true);
        const contentPages = (b.pages || []).filter(p => p.type === 'content');
        let wordCount = 0;
        (b.chapters || []).forEach(c => (c.paragraphs || []).forEach(p => {
          const s = String(typeof p === 'string' ? p : '').trim();
          if (s) wordCount += s.split(/\s+/).length;
        }));
        return {
          id: t.id,
          title: t.title,
          wordCount,
          chapterCount: (b.chapters || []).length,
          beforeTotalPages: t.beforePagesMain,
          afterTotalPages: (b.pages || []).length,
          afterContentPages: contentPages.length
        };
      });
    });

    const viewports = [
      { width: 375, height: 667, label: '375x667' },
      { width: 768, height: 1024, label: '768x1024' },
      { width: 1280, height: 800, label: '1280x800' }
    ];
    const fontSizes = [14, 18, 24];

    const legacyMatrixSummary = [];
    let legacyTotalRuns = 0;
    let legacyUnreachableParasTotal = 0;
    let legacyOverflowPagesTotal = 0;

    for (const vp of viewports) {
      await pPage.setViewportSize({ width: vp.width, height: vp.height });
      for (const fsPx of fontSizes) {
        console.log(`  Legacy coverage: viewport=${vp.label}, fontSize=${fsPx}px...`);
        const runRes = await pPage.evaluate(({ fsPx }) => {
          const modal = document.getElementById('reader-modal');
          // Keep modal closed during mathematical pagination of 233 books for fast execution,
          // then open modal to measure real DOM scrollHeight <= clientHeight!
          modal.classList.remove('open');
          window.readerSettings.sizeSingle = fsPx;
          window.readerSettings.sizeDouble = fsPx;
          window.readerSettings.size = fsPx;
          window.readerSettings.fontSize = fsPx;
          window.applyReaderSettings();

          const leftBody = document.getElementById('reader-page-left-body');
          const leftSheet = document.getElementById('reader-page-left');
          const leftHeader = document.getElementById('left-page-header-title');
          const leftFooter = document.getElementById('left-page-number');

          const activeBooks = window.libraryBooks.filter(b => !window.isBookQuarantined(b));
          let booksChecked = 0;
          let booksWithAllParasReachable = 0;
          let unreachableParas = 0;
          let totalPagesGenerated = 0;
          let domPagesMeasured = 0;
          let domOverflowCount = 0;
          const bookFailures = [];
          const domMeasureQueue = [];

          for (let bIdx = 0; bIdx < activeBooks.length; bIdx++) {
            const book = activeBooks[bIdx];
            window.ensureBookPagesBuilt(book, true);
            booksChecked++;
            const pages = book.pages || [];
            totalPagesGenerated += pages.length;

            // 1. Check that every non-empty paragraph of every deduplicated chapter is reachable on some page
            const reachableSet = new Set();
            for (const pg of pages) {
              if (pg.type === 'content' && Array.isArray(pg.blocks)) {
                for (const blk of pg.blocks) {
                  if (blk.type === 'paragraph') {
                    const cIdx = blk.chapterIndex !== undefined ? blk.chapterIndex : pg.chapterIndex;
                    reachableSet.add(`${cIdx}:${blk.pIdx}`);
                  }
                }
              }
            }

            const rawChapters = Array.isArray(book.chapters) ? book.chapters : [];
            let bookMissingParas = 0;
            rawChapters.forEach((chap, idx) => {
              if (rawChapters.length > 6 && idx < 5) {
                const paras = Array.isArray(chap.paragraphs) ? chap.paragraphs : [];
                if (paras.length > 0 && paras.length <= 6) {
                  const firstSnippet = String(paras[0] || '').trim().slice(0, 65).toLowerCase();
                  if (firstSnippet.length >= 25) {
                    for (let j = idx + 1; j < rawChapters.length; j++) {
                      const laterParas = Array.isArray(rawChapters[j].paragraphs) ? rawChapters[j].paragraphs : [];
                      const laterSnippet = String(laterParas[0] || '').trim().slice(0, 65).toLowerCase();
                      if (laterSnippet === firstSnippet && laterParas.length >= paras.length) {
                        return;
                      }
                    }
                  }
                }
              }
              const paras = Array.isArray(chap.paragraphs) ? chap.paragraphs : [];
              paras.forEach((rawP, pIdx) => {
                const text = String(typeof rawP === 'string' ? rawP : (rawP?.caption || '')).trim();
                if (!text) return;
                if (/^(?:chapter|book|part|section|stave|act|scene|letter|epistle|volume)\s+(?:[ivxlcdm]+|\d+)\.?$/i.test(text)) return;
                if (!reachableSet.has(`${idx}:${pIdx}`)) {
                  bookMissingParas++;
                }
              });
            });

            if (bookMissingParas === 0) {
              booksWithAllParasReachable++;
            } else {
              unreachableParas += bookMissingParas;
              bookFailures.push({ id: book.id, missingParas: bookMissingParas });
            }

            const contentPages = pages.filter(p => p.type === 'content');
            if (contentPages.length > 0) {
              let densestP = contentPages[0];
              for (const cp of contentPages) {
                if ((cp.searchText?.length || 0) > (densestP.searchText?.length || 0)) densestP = cp;
              }
              domMeasureQueue.push({ book, pageNumber: densestP.pageNumber });
            }
          }

          // Now open modal once and measure DOM scrollHeight <= clientHeight on all 233 densest pages
          modal.classList.add('open');
          window.updateResponsiveBookStage();
          for (const item of domMeasureQueue) {
            window.populateSheetElement(leftSheet, leftHeader, leftBody, leftFooter, item.book, item.pageNumber, 'left');
            domPagesMeasured++;
            if (leftBody.clientHeight > 0 && leftBody.scrollHeight > leftBody.clientHeight + 1) {
              domOverflowCount++;
              bookFailures.push({
                id: item.book.id,
                pageNumber: item.pageNumber,
                scrollHeight: leftBody.scrollHeight,
                clientHeight: leftBody.clientHeight
              });
            }
          }
          modal.classList.remove('open');

          return {
            booksChecked,
            booksWithAllParasReachable,
            unreachableParas,
            totalPagesGenerated,
            domPagesMeasured,
            domOverflowCount,
            bookFailures: bookFailures.slice(0, 10)
          };
        }, { fsPx });

        legacyTotalRuns += runRes.booksChecked;
        legacyUnreachableParasTotal += runRes.unreachableParas;
        legacyOverflowPagesTotal += runRes.domOverflowCount;
        legacyMatrixSummary.push({
          viewport: vp.label,
          fontSizePx: fsPx,
          ...runRes
        });
      }
    }

    const legacyCoverageReport = {
      timestamp: new Date().toISOString(),
      reader: 'legacy',
      status: (legacyUnreachableParasTotal === 0 && legacyOverflowPagesTotal === 0) ? 'PASS' : 'FAIL',
      totalBookConfigRuns: legacyTotalRuns,
      totalUnreachableParagraphs: legacyUnreachableParasTotal,
      totalOverflowingPages: legacyOverflowPagesTotal,
      beforeAfterPageCounts: beforeAfterBooks,
      matrix: legacyMatrixSummary
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'paginator-coverage-legacy.json'), JSON.stringify(legacyCoverageReport, null, 2));
    console.log(`Test 2A Status: ${legacyCoverageReport.status} (runs=${legacyTotalRuns}, unreachable=${legacyUnreachableParasTotal}, overflow=${legacyOverflowPagesTotal})`);

    // Now run Test 2B on ?reader=new
    console.log('Running Test 2B: New Reader (?reader=new) Paginator Coverage across 233 books x 3 font sizes x 3 viewports...');
    await pPage.close();
    const pPageNew = await openLocalPage(browser, baseUrl, '/?reader=new');

    await pPageNew.evaluate(async () => {
      const active = window.libraryBooks.filter(b => !window.isBookQuarantined(b) || b.id === 'book-free-63');
      await Promise.all(active.map(async (b) => {
        if (!b._fullLoaded && /^book-/.test(b.id)) {
          try {
            const r = await fetch(`books/${b.id}.json`);
            if (r.ok) {
              const d = await r.json();
              if (d && Array.isArray(d.chapters) && d.chapters.length > 0) {
                b.chapters = d.chapters;
                b._fullLoaded = true;
              }
            }
          } catch (e) {}
        }
      }));
    });

    const newReaderBeforeAfter = await pPageNew.evaluate(async () => {
      const nr = window.__lireaNewReader;
      await nr.openBook('book-free-2', 1);
      const isTwoPage = Boolean(nr.layoutState?.isTwoPage);
      const bounds = window.__lireaGetPageTypographyBounds(1280, 800, isTwoPage, 18, 1.65);
      const targets = ['book-free-2', 'book-free-63', 'book-free-5'];
      const out = [];
      for (const id of targets) {
        const b = window.libraryBooks.find(x => x.id === id);
        const pages = await window.__lireaPaginateCooperative(b, bounds, null);
        out.push({
          id,
          title: b?.title,
          newReaderPagesAtDefault: pages.length
        });
      }
      return out;
    });

    const newReaderMatrixSummary = [];
    let newTotalRuns = 0;
    let newUnreachableParasTotal = 0;
    let newOverflowPagesTotal = 0;

    for (const vp of viewports) {
      await pPageNew.setViewportSize({ width: vp.width, height: vp.height });
      for (const fsPx of fontSizes) {
        console.log(`  New Reader coverage: viewport=${vp.label}, fontSize=${fsPx}px...`);
        const runRes = await pPageNew.evaluate(async ({ fsPx, vpW, vpH }) => {
          const nr = window.__lireaNewReader;
          await nr.openBook('book-free-2', 1);
          window.readerSettings.sizeSingle = fsPx;
          window.readerSettings.sizeDouble = fsPx;
          window.readerSettings.size = fsPx;
          window.readerSettings.fontSize = fsPx;
          window.applyReaderSettings();
          await nr.onSettingsUpdated();

          const activeBooks = window.libraryBooks.filter(b => !window.isBookQuarantined(b));
          const rightBody = document.getElementById('reader-page-right-body');
          let booksChecked = 0;
          let booksWithAllParasReachable = 0;
          let unreachableParas = 0;
          let totalPagesGenerated = 0;
          let domPagesMeasured = 0;
          let domOverflowCount = 0;
          const bookFailures = [];

          const isTwoPage = Boolean(nr.layoutState?.isTwoPage);
          const bounds = window.__lireaGetPageTypographyBounds(vpW, vpH, isTwoPage, fsPx, 1.65);

          for (const book of activeBooks) {
            const pages = await window.__lireaPaginateCooperative(book, bounds, null);
            booksChecked++;
            totalPagesGenerated += pages.length;

            const reachableSet = new Set();
            for (const pg of pages) {
              for (const p of (pg.paragraphs || [])) {
                reachableSet.add(`${pg.chapterIndex}:${p.index}`);
              }
            }

            let bookMissingParas = 0;
            (book.chapters || []).forEach((chap, cIdx) => {
              (chap.paragraphs || []).forEach((rawP, pIdx) => {
                const text = String(typeof rawP === 'string' ? rawP : (rawP?.caption || '')).trim();
                if (!text) return;
                if (!reachableSet.has(`${cIdx}:${pIdx}`)) {
                  bookMissingParas++;
                }
              });
            });

            if (bookMissingParas === 0) {
              booksWithAllParasReachable++;
            } else {
              unreachableParas += bookMissingParas;
              bookFailures.push({ id: book.id, missingParas: bookMissingParas });
            }

            let pagesToMeasure = [];
            if (pages.length > 0) {
              let densestP = pages[0];
              for (const cp of pages) {
                if ((cp.wordCount || 0) > (densestP.wordCount || 0)) densestP = cp;
              }
              pagesToMeasure = [densestP];
            }

            nr.currentBook = book;
            nr.computedPages = pages;
            for (const pg of pagesToMeasure) {
              nr.currentPageIndex = pg.pageNumber - 1;
              nr.renderCurrentSpread();
              domPagesMeasured++;
              if (rightBody && rightBody.clientHeight > 0 && rightBody.scrollHeight > rightBody.clientHeight + 1) {
                domOverflowCount++;
                bookFailures.push({
                  id: book.id,
                  pageNumber: pg.pageNumber,
                  scrollHeight: rightBody.scrollHeight,
                  clientHeight: rightBody.clientHeight
                });
              }
            }
          }

          return {
            booksChecked,
            booksWithAllParasReachable,
            unreachableParas,
            totalPagesGenerated,
            domPagesMeasured,
            domOverflowCount,
            bookFailures: bookFailures.slice(0, 10)
          };
        }, { fsPx, vpW: vp.width, vpH: vp.height });

        newTotalRuns += runRes.booksChecked;
        newUnreachableParasTotal += runRes.unreachableParas;
        newOverflowPagesTotal += runRes.domOverflowCount;
        newReaderMatrixSummary.push({
          viewport: vp.label,
          fontSizePx: fsPx,
          ...runRes
        });
      }
    }

    const newCoverageReport = {
      timestamp: new Date().toISOString(),
      reader: 'new (?reader=new)',
      status: (newUnreachableParasTotal === 0 && newOverflowPagesTotal === 0) ? 'PASS' : 'FAIL',
      totalBookConfigRuns: newTotalRuns,
      totalUnreachableParagraphs: newUnreachableParasTotal,
      totalOverflowingPages: newOverflowPagesTotal,
      targetBooksNewReaderPages: newReaderBeforeAfter,
      matrix: newReaderMatrixSummary
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'paginator-coverage-new.json'), JSON.stringify(newCoverageReport, null, 2));
    console.log(`Test 2B Status: ${newCoverageReport.status} (runs=${newTotalRuns}, unreachable=${newUnreachableParasTotal}, overflow=${newOverflowPagesTotal})`);
    await pPageNew.close();

    // =========================================================================
    // 3. TOC / BOOKMARKS / NOTES SCENARIO TEST (Legacy & ?reader=new)
    // =========================================================================
    console.log('Running Test 3: TOC / Bookmarks / Notes isolation & per-book scenario...');
    const runTocScenario = async (isNewReader) => {
      const page = await openLocalPage(browser, baseUrl, isNewReader ? '/?reader=new' : '/');

      const result = await page.evaluate(async (isNew) => {
        // Clear existing bookmarks/notes
        window.__lireaReaderBridge.saveBookmarks([]);
        window.__lireaReaderBridge.saveHighlights([]);

        const goToPage = async (bookId, pageNum) => {
          if (isNew) {
            if (!window.__lireaNewReader.isActive || window.__lireaNewReader.currentBook?.id !== bookId) {
              await window.__lireaNewReader.openBook(bookId, pageNum);
            } else {
              window.__lireaNewReader.goToPage(pageNum);
            }
          } else {
            if (!window.currentBook || window.currentBook.id !== bookId) {
              await window.openBookInReader(bookId, pageNum);
            } else {
              window.currentPageNumber = pageNum;
              window.renderCurrentBookView();
            }
          }
        };

        // 1. Open Book A (book-free-2)
        await goToPage('book-free-2', 1);

        // Verify TOC rendered immediately on open (especially important for ?reader=new)
        const initialTocChaptersCount = document.querySelectorAll('#toc-list .toc-item-btn').length;

        // 2. Create bookmark on page 3 and page 7 of Book A
        await goToPage('book-free-2', 3);
        document.getElementById('bookmark-page-btn').click();
        await goToPage('book-free-2', 7);
        document.getElementById('bookmark-page-btn').click();

        // Check page indicators in Book A across pages 1, 3, 4, 5, 7
        const bookAPageChecks = {};
        for (const p of [1, 3, 4, 5, 7]) {
          await goToPage('book-free-2', p);
          const ribbon = document.getElementById('gpb-page-bookmark-ribbon');
          const menuBtn = document.getElementById('gpb-menu-bookmark');
          const bmBtn = document.getElementById('bookmark-page-btn');
          bookAPageChecks[`page_${p}`] = {
            ribbonVisible: ribbon ? !ribbon.hasAttribute('hidden') : false,
            buttonActive: bmBtn ? bmBtn.classList.contains('active') : false,
            menuLabel: menuBtn ? menuBtn.textContent.trim() : ''
          };
        }

        // Check TOC tabs in Book A
        const checkTabs = () => {
          const tabResults = {};
          for (const tabName of ['chapters', 'bookmarks', 'notes']) {
            const btn = document.querySelector(`.gpb-toc-tab[data-toc-tab="${tabName}"]`);
            if (btn) btn.click();
            const chapPanel = document.getElementById('toc-list');
            const bmPanel = document.getElementById('gpb-toc-bookmarks-list');
            const notesPanel = document.getElementById('gpb-toc-notes-list');
            const isVis = (el) => Boolean(el && !el.hidden && !el.hasAttribute('hidden') && window.getComputedStyle(el).display !== 'none');
            tabResults[tabName] = {
              chaptersVisible: isVis(chapPanel),
              bookmarksVisible: isVis(bmPanel),
              notesVisible: isVis(notesPanel),
              chaptersItemCount: chapPanel ? chapPanel.querySelectorAll('.toc-item-btn').length : 0,
              bookmarksItemCount: bmPanel ? bmPanel.querySelectorAll('.toc-item-btn').length : 0,
              notesItemCount: notesPanel ? notesPanel.querySelectorAll('.toc-item-btn').length : 0,
              bookmarksText: bmPanel ? bmPanel.innerText.trim() : '',
              notesText: notesPanel ? notesPanel.innerText.trim() : ''
            };
          }
          return tabResults;
        };

        const bookATabs = checkTabs();

        // 3. Open Book B (book-free-5) and add 1 note on page 8
        await goToPage('book-free-5', 8);
        const curHl = window.__lireaReaderBridge.getHighlights();
        curHl.unshift({
          id: 'note-test-bookB',
          bookId: 'book-free-5',
          bookTitle: 'Pride and Prejudice',
          chapterIndex: 0,
          chapterTitle: 'Chapter 1',
          pageNumber: 8,
          text: 'It is a truth universally acknowledged',
          note: 'Famous opening line note in Book B',
          color: 'gold',
          createdAt: new Date().toISOString()
        });
        window.__lireaReaderBridge.saveHighlights(curHl);
        window.__lireaReaderBridge.renderTOC();

        const bookBPageChecks = {};
        for (const p of [1, 3, 7, 8]) {
          await goToPage('book-free-5', p);
          const ribbon = document.getElementById('gpb-page-bookmark-ribbon');
          const menuBtn = document.getElementById('gpb-menu-bookmark');
          bookBPageChecks[`page_${p}`] = {
            ribbonVisible: ribbon ? !ribbon.hasAttribute('hidden') : false,
            menuLabel: menuBtn ? menuBtn.textContent.trim() : ''
          };
        }

        const bookBTabs = checkTabs();

        return {
          initialTocChaptersCount,
          bookAPageChecks,
          bookATabs,
          bookBPageChecks,
          bookBTabs
        };
      }, isNewReader);

      await page.close();
      return result;
    };

    const tocLegacy = await runTocScenario(false);
    const tocNew = await runTocScenario(true);

    const validateTocResult = (r) => (
      r.initialTocChaptersCount > 0 &&
      r.bookAPageChecks.page_1.ribbonVisible === false &&
      r.bookAPageChecks.page_1.menuLabel === 'Add bookmark' &&
      r.bookAPageChecks.page_3.ribbonVisible === true &&
      r.bookAPageChecks.page_3.menuLabel === 'Remove bookmark' &&
      r.bookAPageChecks.page_4.ribbonVisible === false &&
      r.bookAPageChecks.page_4.menuLabel === 'Add bookmark' &&
      r.bookAPageChecks.page_5.ribbonVisible === false &&
      r.bookAPageChecks.page_5.menuLabel === 'Add bookmark' &&
      r.bookAPageChecks.page_7.ribbonVisible === true &&
      r.bookAPageChecks.page_7.menuLabel === 'Remove bookmark' &&
      r.bookATabs.chapters.chaptersVisible === true &&
      r.bookATabs.chapters.bookmarksVisible === false &&
      r.bookATabs.chapters.notesVisible === false &&
      r.bookATabs.bookmarks.chaptersVisible === false &&
      r.bookATabs.bookmarks.bookmarksVisible === true &&
      r.bookATabs.bookmarks.notesVisible === false &&
      r.bookATabs.bookmarks.bookmarksItemCount === 2 &&
      r.bookATabs.notes.chaptersVisible === false &&
      r.bookATabs.notes.bookmarksVisible === false &&
      r.bookATabs.notes.notesVisible === true &&
      r.bookATabs.notes.notesItemCount === 0 &&
      r.bookBPageChecks.page_3.ribbonVisible === false &&
      r.bookBPageChecks.page_7.ribbonVisible === false &&
      r.bookBTabs.bookmarks.bookmarksItemCount === 0 &&
      r.bookBTabs.notes.notesItemCount === 1
    );

    const tocReport = {
      timestamp: new Date().toISOString(),
      status: (validateTocResult(tocLegacy) && validateTocResult(tocNew)) ? 'PASS' : 'FAIL',
      legacyPassed: validateTocResult(tocLegacy),
      newReaderPassed: validateTocResult(tocNew),
      legacy: tocLegacy,
      newReader: tocNew
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'toc-bookmarks-notes.json'), JSON.stringify(tocReport, null, 2));
    console.log(`Test 3 Status: ${tocReport.status} (legacy=${tocReport.legacyPassed}, new=${tocReport.newReaderPassed})`);

    // =========================================================================
    // 4. SETTINGS MEASURED EFFECTS TEST (Legacy & ?reader=new)
    // =========================================================================
    console.log('Running Test 4: Settings Measured Effects (Zoom, Tap-to-scroll removal, Brightness, Night Light)...');
    const runSettingsTest = async (isNewReader) => {
      const page = await openLocalPage(browser, baseUrl, isNewReader ? '/?reader=new' : '/');

      const result = await page.evaluate(async (isNew) => {
        if (isNew) {
          await window.__lireaNewReader.openBook('book-free-2', 3);
        } else {
          await window.openBookInReader('book-free-2', 3);
        }

        const spread = document.getElementById('reader-book-spread');
        const modal = document.getElementById('reader-modal');
        const overlay = document.getElementById('gpb-night-light-overlay');

        // 1. Tap to scroll removed check
        const tapToScrollEl = document.getElementById('gpb-tap-scroll-toggle');
        const duplicateZoomInCount = document.querySelectorAll('#zoom-in-btn').length;
        const zoomInInsidePane = Boolean(document.querySelector('#gpb-aa-pane-zoom #zoom-in-btn'));

        // 2. Zoom test in Original Pages mode
        window.readerSettings.viewMode = 'original';
        window.readerSettings.aaActiveTab = 'primary';
        window.applyReaderSettings();
        if (isNew) await window.__lireaNewReader.onSettingsUpdated();

        const rectBeforeZoom = spread.getBoundingClientRect();
        const transformBeforeZoom = window.getComputedStyle(spread).transform;
        const labelBeforeZoom = document.getElementById('zoom-val-label')?.textContent.trim();

        document.getElementById('zoom-in-btn').click();
        document.getElementById('zoom-in-btn').click();
        if (isNew) await window.__lireaNewReader.onSettingsUpdated();

        const rectAfterZoomIn = spread.getBoundingClientRect();
        const transformAfterZoomIn = window.getComputedStyle(spread).transform;
        const labelAfterZoomIn = document.getElementById('zoom-val-label')?.textContent.trim();
        const cssVarAfterZoomIn = spread.style.getPropertyValue('--book-zoom-scale');

        // Reset zoom via clicking label
        document.getElementById('zoom-val-label').click();
        if (isNew) await window.__lireaNewReader.onSettingsUpdated();
        const labelAfterReset = document.getElementById('zoom-val-label')?.textContent.trim();

        // 3. Brightness test (60%, 100%, 115%)
        const brightnessRange = document.getElementById('lighting-brightness-range');
        const setBrightness = async (val) => {
          brightnessRange.value = String(val);
          brightnessRange.dispatchEvent(new Event('input', { bubbles: true }));
          if (isNew) await window.__lireaNewReader.onSettingsUpdated();
          return {
            sliderValue: brightnessRange.value,
            labelText: document.getElementById('lighting-brightness-val')?.textContent.trim(),
            cssVar: modal.style.getPropertyValue('--reader-brightness'),
            computedFilter: window.getComputedStyle(spread).filter
          };
        };

        const brightness60 = await setBrightness(60);
        const brightness115 = await setBrightness(115);
        const brightness100 = await setBrightness(100);

        // 4. Night Light test (Off / Auto / On + overlay z-index & pointer-events)
        const clickNlMode = async (mode) => {
          const btn = document.querySelector(`[data-night-light-mode="${mode}"]`);
          if (btn) btn.click();
          if (isNew) await window.__lireaNewReader.onSettingsUpdated();
          const comp = window.getComputedStyle(overlay);
          return {
            modeSetting: window.readerSettings.nightLight,
            modalNightLightAttr: modal.getAttribute('data-night-light'),
            modalNightLightModeAttr: modal.getAttribute('data-night-light-mode'),
            hasNightLightClass: modal.classList.contains('night-light-on'),
            overlayOpacity: comp.opacity,
            overlayZIndex: comp.zIndex,
            overlayPointerEvents: comp.pointerEvents,
            topbarZIndex: window.getComputedStyle(document.getElementById('lirea-reader-topbar')).zIndex,
            bottombarZIndex: window.getComputedStyle(document.getElementById('reader-bottom-dock')).zIndex
          };
        };

        const nlOff = await clickNlMode('off');
        const nlOn = await clickNlMode('on');
        const nlAuto = await clickNlMode('auto');
        const nlBackOff = await clickNlMode('off');

        return {
          tapToScrollRemoved: tapToScrollEl === null,
          duplicateZoomInCount,
          zoomInInsidePane,
          zoom: {
            before: { label: labelBeforeZoom, transform: transformBeforeZoom, width: Math.round(rectBeforeZoom.width) },
            after120: { label: labelAfterZoomIn, cssVar: cssVarAfterZoomIn, transform: transformAfterZoomIn, width: Math.round(rectAfterZoomIn.width) },
            afterReset: { label: labelAfterReset }
          },
          brightness: {
            at60: brightness60,
            at115: brightness115,
            at100: brightness100
          },
          nightLight: {
            off: nlOff,
            on: nlOn,
            auto: nlAuto,
            backOff: nlBackOff
          }
        };
      }, isNewReader);

      await page.close();
      return result;
    };

    const settingsLegacy = await runSettingsTest(false);
    const settingsNew = await runSettingsTest(true);

    const validateSettings = (s, isNew) => (
      s.tapToScrollRemoved === true &&
      s.duplicateZoomInCount === 1 &&
      s.zoomInInsidePane === true &&
      s.zoom.before.label === '100%' &&
      s.zoom.after120.label === '120%' &&
      s.zoom.after120.cssVar === '1.2' &&
      s.zoom.after120.width > s.zoom.before.width &&
      s.zoom.afterReset.label === '100%' &&
      s.brightness.at60.sliderValue === '60' &&
      s.brightness.at60.cssVar === '0.60' &&
      s.brightness.at60.computedFilter === 'brightness(0.6)' &&
      s.brightness.at115.sliderValue === '115' &&
      s.brightness.at115.cssVar === '1.15' &&
      s.brightness.at115.computedFilter === 'brightness(1.15)' &&
      s.nightLight.off.modalNightLightAttr === 'off' &&
      s.nightLight.off.hasNightLightClass === false &&
      s.nightLight.on.modalNightLightAttr === 'on' &&
      s.nightLight.on.hasNightLightClass === true &&
      s.nightLight.auto.modalNightLightModeAttr === 'auto' &&
      s.nightLight.backOff.modalNightLightAttr === 'off' &&
      s.nightLight.on.overlayPointerEvents === 'none' &&
      (!isNew || Number(s.nightLight.on.overlayZIndex) > Number(s.nightLight.on.topbarZIndex))
    );

    const settingsReport = {
      timestamp: new Date().toISOString(),
      status: (validateSettings(settingsLegacy, false) && validateSettings(settingsNew, true)) ? 'PASS' : 'FAIL',
      legacyPassed: validateSettings(settingsLegacy, false),
      newReaderPassed: validateSettings(settingsNew, true),
      legacy: settingsLegacy,
      newReader: settingsNew
    };
    fs.writeFileSync(path.join(RESULTS_DIR, 'settings-measured-effects.json'), JSON.stringify(settingsReport, null, 2));
    console.log(`Test 4 Status: ${settingsReport.status} (legacy=${settingsReport.legacyPassed}, new=${settingsReport.newReaderPassed})`);

  } finally {
    await browser.close();
    previewServer.httpServer.close();
  }
}

runAllVerificationTests().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
