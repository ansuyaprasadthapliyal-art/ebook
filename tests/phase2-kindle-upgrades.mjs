import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const BASE_URL = process.env.TEST_URL || 'http://localhost:4173';
const RESULTS_DIR = path.resolve('tests/results');
if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR, { recursive: true });

const lines = [];
function log(msg) {
  console.log(msg);
  lines.push(msg);
}

function record(id, name, pass, detail) {
  const status = pass ? 'PASS' : 'FAIL';
  log(`[${status}] ${id}. ${name} — ${detail}`);
  return pass;
}

async function launchBrowser() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (e) {}
  }
  return await chromium.launch({ headless: true });
}

(async () => {
  log(`=== PHASE 2 KINDLE / PLAY BOOKS ECOSYSTEM UPGRADES VERIFICATION ===`);
  log(`Target: ${BASE_URL}/?reader=new`);
  log(`Timestamp: ${new Date().toISOString()}\n`);

  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let allPassed = true;

  try {
    await page.goto(`${BASE_URL}/?reader=new`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => {
      if (typeof window.finishIntro === 'function') window.finishIntro();
    });
    await page.waitForTimeout(400);

    // Open a full-length book (book-free-5, 366 pages)
    await page.evaluate(async () => {
      await window.openBookInReader('book-free-5', 1);
    });
    await page.waitForTimeout(900);

    // 1. Whispersync Offline Queue, LWW Progress & CRDT Highlights
    const syncCheck = await page.evaluate(async () => {
      const ws = window.__lireaWhispersync;
      if (!ws) return { ok: false, reason: 'window.__lireaWhispersync missing' };

      // Trigger a page turn to enqueue a reading_progress mutation
      window.__lireaNewReader.turnNext();
      await new Promise(r => setTimeout(r, 150));

      const pendingItems = await ws.getQueueItems('pending');

      // Test LWW conflict resolution for reading_progress
      const localProg = { bookId: 'book-free-5', pageNumber: 12, timestampUtc: 1700000005000, deviceId: 'dev_A' };
      const remoteProg = { bookId: 'book-free-5', pageNumber: 28, timestampUtc: 1700000019000, deviceId: 'dev_B' };
      const lwwWinner = window.resolveProgressConflictLWW(localProg, remoteProg);

      // Test CRDT highlight merging across two offline devices + tombstone deletion
      const devAHighlights = [
        { id: 'hl-1', bookId: 'book-free-5', chapterIndex: 0, quote: 'Offline highlight from plane on Device A', color: 'gold', updatedAtUtc: 1700000010000 },
        { id: 'hl-del', bookId: 'book-free-5', chapterIndex: 1, quote: 'Highlight to be deleted on Device B', color: 'rose', updatedAtUtc: 1700000001000 }
      ];
      const devBHighlights = [
        { id: 'hl-2', bookId: 'book-free-5', chapterIndex: 2, quote: 'Offline highlight from tablet on Device B', color: 'cyan', updatedAtUtc: 1700000012000 },
        { id: 'hl-del', bookId: 'book-free-5', chapterIndex: 1, quote: 'Highlight to be deleted on Device B', color: 'rose', updatedAtUtc: 1700000001000, deletedAtUtc: 1700000020000 }
      ];
      const crdt = window.mergeHighlightsCRDT(devAHighlights, devBHighlights);
      const drainRes = await ws.drainQueue({ readingProgress: { 'book-free-5': remoteProg }, highlights: devBHighlights });

      return {
        ok: pendingItems.length >= 1 &&
            lwwWinner.pageNumber === 28 &&
            lwwWinner.resolution === 'remote_wins_lww' &&
            crdt.merged.length === 2 &&
            crdt.tombstones.length === 1 &&
            drainRes.drainedCount >= 1,
        pendingCount: pendingItems.length,
        lwwWinnerPage: lwwWinner.pageNumber,
        lwwResolution: lwwWinner.resolution,
        crdtMergedCount: crdt.merged.length,
        crdtTombstones: crdt.tombstones.length,
        drainedCount: drainRes.drainedCount
      };
    });
    allPassed = record(
      1,
      'Whispersync Offline Queue + LWW & CRDT Conflict Resolution',
      syncCheck.ok,
      JSON.stringify(syncCheck)
    ) && allPassed;

    // 2. Bookerly Typography & Widow/Orphan Control
    const typoCheck = await page.evaluate(() => {
      const htmlLang = document.documentElement.getAttribute('lang');
      const pEl = document.querySelector('#reader-page-right-body p');
      const cs = pEl ? window.getComputedStyle(pEl) : null;
      const textAlign = cs ? cs.textAlign : '';
      const hyphens = cs ? (cs.hyphens || cs.webkitHyphens) : '';

      const balanceFn = window.__lireaBalanceWidowsOrphans;
      // 5-line paragraph (~260 chars at 50 chars/line) with 4 lines available on page -> would leave 1 widow line if not balanced
      const samplePara = 'Typography is the craft of endowing human language with a durable visual form and preventing awkward single line widows at the top of a new page by pulling one extra line over from the bottom of the preceding sheet.';
      const widowSplit = balanceFn(samplePara, 45, 4);
      const orphanDefer = balanceFn(samplePara, 45, 1);

      return {
        ok: htmlLang === 'en' &&
            textAlign === 'justify' &&
            hyphens === 'auto' &&
            widowSplit.action === 'split' &&
            widowSplit.widowOrphanBalanced === true &&
            widowSplit.nextLines >= 2 &&
            orphanDefer.action === 'defer_to_next_page',
        htmlLang,
        textAlign,
        hyphens,
        widowSplit: {
          action: widowSplit.action,
          currentLines: widowSplit.currentLines,
          nextLines: widowSplit.nextLines,
          balanced: widowSplit.widowOrphanBalanced
        },
        orphanDeferAction: orphanDefer.action
      };
    });
    allPassed = record(
      2,
      'Bookerly Typography (justify, hyphens: auto) & Mathematical Widow/Orphan Control',
      typoCheck.ok,
      JSON.stringify(typoCheck)
    ) && allPassed;

    // 3. Kindle Native PWA Integration (manifest.json file_handlers + share_target + sw.js hooks)
    const pwaCheck = await page.evaluate(async () => {
      const manifestResp = await fetch('/manifest.json');
      const manifest = await manifestResp.json();
      const swResp = await fetch('/sw.js');
      const swText = await swResp.text();

      const hasFileHandlers = Array.isArray(manifest.file_handlers) &&
        manifest.file_handlers.length > 0 &&
        Boolean(manifest.file_handlers[0].accept?.['application/epub+zip']) &&
        Boolean(manifest.file_handlers[0].accept?.['application/pdf']);

      const hasShareTarget = Boolean(
        manifest.share_target &&
        manifest.share_target.action === '/import' &&
        manifest.share_target.method === 'POST'
      );

      const swHasSyncAndShare = swText.includes("addEventListener('sync'") &&
        swText.includes('lirea-whispersync-queue') &&
        swText.includes("url.pathname === '/import'");

      return {
        ok: hasFileHandlers && hasShareTarget && swHasSyncAndShare && Boolean(window.__lireaPWAIntegration),
        hasFileHandlers,
        hasShareTarget,
        swHasSyncAndShare,
        clientIntegrationLoaded: Boolean(window.__lireaPWAIntegration)
      };
    });
    allPassed = record(
      3,
      'Kindle Native PWA File Handling API & Web Share Target (/import + sw.js)',
      pwaCheck.ok,
      JSON.stringify(pwaCheck)
    ) && allPassed;

    // 4. X-Ray Smart Context & Local Named Entity Recognition (NER)
    const xrayCheck = await page.evaluate(() => {
      const xray = window.__lireaXRay;
      const xrayBtn = document.getElementById('xray-sel-btn');
      const book = window.__lireaNewReader?.currentBook;
      if (!xray || !xrayBtn || !book) return { ok: false, reason: 'X-Ray module or button missing' };

      const entityIndex = xray.getOrBuildEntityIndex(book);
      const firstEntity = entityIndex.values().next().value;
      if (!firstEntity) return { ok: false, reason: 'No entities indexed' };

      const inspected = xray.inspectSelection(firstEntity.name);
      const popover = document.getElementById('term-inspector-popover');
      const titleText = document.getElementById('term-inspector-title')?.textContent || '';
      const badgeText = document.getElementById('term-inspector-type')?.textContent || '';
      const bodyText = document.getElementById('term-inspector-body')?.textContent || '';

      return {
        ok: entityIndex.size > 10 &&
            Boolean(inspected) &&
            popover?.style.display === 'block' &&
            titleText === firstEntity.name &&
            badgeText.includes('X-Ray') &&
            bodyText.length > 10,
        indexedEntitiesCount: entityIndex.size,
        entityName: firstEntity.name,
        mentionCount: firstEntity.count,
        firstMentionChapter: firstEntity.firstMention.chapterTitle,
        snippetPreview: bodyText.slice(0, 80)
      };
    });
    allPassed = record(
      4,
      'X-Ray Local Named Entity Recognition & First-Mention Inspector',
      xrayCheck.ok,
      JSON.stringify(xrayCheck)
    ) && allPassed;

    // 5. Predictive Reading Analytics (5-Page Rolling WPM & "Time Left in Chapter")
    const wpmCheck = await page.evaluate(() => {
      const tracking = window.__lireaTracking;
      if (!tracking) return { ok: false, reason: 'Tracking missing' };

      // Simulate reading 5 pages at ~300 WPM (250 words in 50,000 ms = 300 WPM)
      [48000, 50000, 52000, 49000, 51000].forEach(ms => {
        tracking.recordPageWpmSample(250, ms);
      });

      const rollingWpm = tracking.getRollingWpm();
      const storedWpm = Number(localStorage.getItem('lirea_rolling_wpm_v1'));

      window.__lireaNewReader.updateProgressMetrics();
      const bottomPillText = document.getElementById('reader-time-left-pill')?.textContent || '';
      const hudCaptionText = document.getElementById('gpb-hud-chapter-pages-left')?.textContent || '';

      return {
        ok: rollingWpm >= 290 && rollingWpm <= 310 &&
            storedWpm === rollingWpm &&
            bottomPillText.includes('left in chapter') &&
            hudCaptionText.includes('left in chapter'),
        rollingWpm,
        storedWpm,
        samplesCount: tracking.getWpmSamples().length,
        bottomPillText,
        hudCaptionText
      };
    });
    allPassed = record(
      5,
      'Predictive Reading Analytics (5-Page Rolling WPM & "#reader-time-left-pill")',
      wpmCheck.ok,
      JSON.stringify(wpmCheck)
    ) && allPassed;

    // 6. Global Full-Text Search Across the Library (Web Worker + IndexedDB Inverted Index)
    const searchCheck = await page.evaluate(async () => {
      const libSearch = window.__lireaLibrarySearch;
      if (!libSearch) return { ok: false, reason: 'window.__lireaLibrarySearch missing' };

      const book = window.__lireaNewReader?.currentBook;
      await libSearch.indexBooks([book]);

      // Close reader and test global search input in storefront
      window.__lireaNewReader.close();
      const hits = await libSearch.search('attention', 5);
      const fallbackHits = hits.length > 0 ? hits : await libSearch.search('chapter', 5);

      const searchInput = document.getElementById('library-search');
      if (searchInput && fallbackHits.length > 0) {
        libSearch.renderSearchDropdownResults('chapter', fallbackHits);
      }
      const panel = document.getElementById('library-fulltext-hits-panel');

      return {
        ok: libSearch.memoryIndex.size > 50 &&
            fallbackHits.length > 0 &&
            Boolean(fallbackHits[0].bookId) &&
            typeof fallbackHits[0].chapterIndex === 'number' &&
            panel?.style.display === 'block',
        indexedVocabularySize: libSearch.memoryIndex.size,
        hitCount: fallbackHits.length,
        sampleHit: fallbackHits[0]
          ? { bookId: fallbackHits[0].bookId, chapterIndex: fallbackHits[0].chapterIndex, title: fallbackHits[0].title }
          : null
      };
    });
    allPassed = record(
      6,
      'Global Full-Text Search Across Library (Web Worker + IndexedDB Inverted Index)',
      searchCheck.ok,
      JSON.stringify(searchCheck)
    ) && allPassed;

  } catch (err) {
    allPassed = false;
    log(`[FAIL] Unexpected runtime error: ${err.message}`);
  } finally {
    await browser.close();
  }

  log(`\nOVERALL PHASE 2 VERIFICATION: ${allPassed ? '6/6 PASS' : 'FAILED'}`);
  const outFile = path.join(RESULTS_DIR, 'suite10-phase2-kindle-upgrades.txt');
  fs.writeFileSync(outFile, lines.join('\n') + '\n', 'utf8');
  process.exit(allPassed ? 0 : 1);
})();
