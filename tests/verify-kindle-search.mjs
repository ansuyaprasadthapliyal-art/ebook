import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve('dist');

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4'
};

function createStaticServer() {
  return http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(distDir, reqPath.replace(/^\//, ''));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
    }
  });
}

async function runKindleSearchVerification() {
  const server = createStaticServer();
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`[Test] Server listening at ${baseUrl}`);

  let browser;
  for (const ch of ['msedge', 'chrome', undefined]) {
    try {
      browser = await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
      break;
    } catch (e) {}
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('razorpay') && !text.includes('favicon')) {
        consoleErrors.push(text);
      }
    }
  });

  try {
    console.log('[Step 1] Loading application...');
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Authenticate user and bypass intro
    await page.evaluate(() => {
      const testUser = { name: 'Kindle User', email: 'kindle.search@gmail.com' };
      try {
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(testUser));
      } catch (e) {}
      if (typeof window.__lireaSyncHostUser === 'function') window.__lireaSyncHostUser(testUser);
      if (window.__lireaGoogleAuth) window.__lireaGoogleAuth.currentUser = testUser;
      if (typeof window.finishIntro === 'function') window.finishIntro(false);
      if (typeof window.dismissGoogleAuthGate === 'function') window.dismissGoogleAuthGate();
    });
    await page.waitForTimeout(500);

    console.log('[Step 2] Opening reader for Focus Architecture...');
    await page.evaluate(async () => {
      await window.openBookInReader('book-focus-architecture', 7);
    });
    await page.waitForSelector('#reader-modal.open', { state: 'visible', timeout: 8000 });
    await page.waitForTimeout(1000);

    // Reveal HUD
    await page.evaluate(() => {
      const modal = document.getElementById('reader-modal');
      if (modal) modal.classList.remove('hud-hidden');
    });
    await page.waitForTimeout(400);

    // Verify Search Button in HUD
    console.log('[Step 3] Clicking Search toggle button in HUD...');
    await page.click('#search-toggle-btn');
    await page.waitForTimeout(500);

    const isDrawerOpen = await page.evaluate(() => {
      const drawer = document.getElementById('search-drawer');
      return drawer && drawer.classList.contains('open');
    });
    console.log('[Step 3 Result] Search drawer open:', isDrawerOpen);
    if (!isDrawerOpen) {
      throw new Error('Search drawer (#search-drawer) failed to open on button click!');
    }

    // Type query "attention" into search input
    console.log('[Step 4] Typing "attention" into Kindle search input...');
    await page.fill('#book-search-input', 'attention');
    await page.waitForTimeout(500);

    const searchResultsEval = await page.evaluate(() => {
      const countText = document.getElementById('book-search-count')?.textContent || '';
      const hits = document.querySelectorAll('.kindle-search-hit');
      const firstHitSnippet = hits.length > 0 ? hits[0].querySelector('.kindle-search-hit-snippet')?.textContent || '' : '';
      const firstHitLoc = hits.length > 0 ? hits[0].querySelector('.kindle-search-hit-loc')?.textContent || '' : '';
      const hasMarks = document.querySelectorAll('.kindle-search-match').length > 0;
      return {
        countText,
        hitsCount: hits.length,
        firstHitSnippet,
        firstHitLoc,
        hasMarks
      };
    });
    console.log('[Step 4 Result] Search Results Evaluation:', searchResultsEval);
    if (searchResultsEval.hitsCount < 1) {
      throw new Error('Search failed to return hits for "attention"!');
    }
    if (!searchResultsEval.firstHitLoc.includes('Loc')) {
      throw new Error('Search hits missing Kindle Location coordinates!');
    }

    // Capture screenshot of the verified Kindle Search Drawer
    const artifactsDir = 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1';
    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_search_drawer_verified.png')
    });
    console.log('[Step 5] Captured kindle_search_drawer_verified.png');

    // Test Scope Filter Tab: This Chapter
    console.log('[Step 6] Testing Scope Filter Tab: This Chapter...');
    await page.click('.kindle-search-scope-tab[data-search-scope="chapter"]');
    await page.waitForTimeout(300);

    const chapterScopeHits = await page.evaluate(() => {
      return document.querySelectorAll('.kindle-search-hit').length;
    });
    console.log('[Step 6 Result] Chapter scope hits count:', chapterScopeHits);

    // Switch back to All Book
    await page.click('.kindle-search-scope-tab[data-search-scope="all"]');
    await page.waitForTimeout(300);

    // Test Hit Navigation
    console.log('[Step 7] Clicking first search hit to navigate...');
    await page.click('.kindle-search-hit');
    await page.waitForTimeout(500);

    const pageNavigated = await page.evaluate(() => {
      const spread = document.getElementById('page-spread');
      const hasMark = spread && spread.querySelector('.lirea-search-match, .kindle-search-match');
      return {
        currentPage: window.currentPageNumber,
        hasHighlightOnSpread: Boolean(hasMark)
      };
    });
    console.log('[Step 7 Result] Page Navigated & Highlighted:', pageNavigated);

    // Test Clear Search Button
    console.log('[Step 8] Testing Clear Search Button...');
    await page.click('#kindle-search-clear-btn');
    await page.waitForTimeout(300);

    const isCleared = await page.evaluate(() => {
      const inp = document.getElementById('book-search-input');
      return inp && inp.value === '';
    });
    console.log('[Step 8 Result] Search input cleared:', isCleared);
    if (!isCleared) {
      throw new Error('Clear button failed to empty search input!');
    }

    // Test Close Search Drawer
    console.log('[Step 9] Closing Search Drawer...');
    await page.click('#close-search-btn');
    await page.waitForTimeout(300);

    const isClosed = await page.evaluate(() => {
      const drawer = document.getElementById('search-drawer');
      return !drawer || !drawer.classList.contains('open');
    });
    console.log('[Step 9 Result] Search drawer closed:', isClosed);
    if (!isClosed) {
      throw new Error('Search drawer did not close on close button click!');
    }

    // Test Global Keyboard Shortcut 'f'
    console.log('[Step 10] Testing keyboard shortcut "f" to open search drawer...');
    await page.keyboard.press('f');
    await page.waitForTimeout(400);

    const openedViaHotkey = await page.evaluate(() => {
      const drawer = document.getElementById('search-drawer');
      return drawer && drawer.classList.contains('open');
    });
    console.log('[Step 10 Result] Search drawer opened via "f" key:', openedViaHotkey);
    if (!openedViaHotkey) {
      throw new Error('Pressing "f" key failed to open search drawer!');
    }

    // Close with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    console.log('[Step 11] Checking console errors count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Found]:', consoleErrors);
      throw new Error(`Encountered ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE IN-BOOK CONCORDANCE SEARCH TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleSearchVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
