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

async function runKindleSelectionCardVerification() {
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

    // Bypass intro and authenticate user
    await page.evaluate(() => {
      const testUser = { name: 'Kindle User', email: 'kindle.user@gmail.com' };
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

    console.log('[Step 3] Triggering selection on word in reader content...');
    const triggered = await page.evaluate(() => {
      const readerEl = document.getElementById('reader-content') || document.getElementById('page-spread');
      const textNodes = [];
      function collectText(node) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 3) {
          textNodes.push(node);
        } else {
          for (const child of node.childNodes) collectText(child);
        }
      }
      if (readerEl) collectText(readerEl);

      console.log(`Found ${textNodes.length} candidate text nodes in reader.`);
      let targetNode = textNodes.find(n => n.textContent.toLowerCase().includes('attention')) || textNodes[0];

      if (targetNode) {
        const text = targetNode.textContent;
        const start = Math.max(0, text.search(/[a-zA-Z]{3,}/));
        const end = Math.min(text.length, start + 9);

        const range = document.createRange();
        range.setStart(targetNode, start);
        range.setEnd(targetNode, end);

        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);

        document.dispatchEvent(new Event('selectionchange'));

        const rect = range.getBoundingClientRect();
        return { success: true, text: sel.toString(), rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height } };
      }
      return { success: false, nodeCount: textNodes.length };
    });

    console.log('[Step 3 Result]', triggered);
    await page.waitForTimeout(600);

    // Verify selection card is visible
    const cardVisible = await page.evaluate(() => {
      const card = document.getElementById('selection-toolbar');
      return card && window.getComputedStyle(card).display !== 'none';
    });
    console.log('[Step 4] Selection card visible:', cardVisible);
    if (!cardVisible) {
      throw new Error('Kindle selection card is not visible after selection!');
    }

    // Verify Dictionary tab content
    const dictData = await page.evaluate(() => {
      const word = document.getElementById('kindle-dict-word')?.textContent || '';
      const def = document.getElementById('kindle-dict-def')?.textContent || '';
      const phonetic = document.getElementById('kindle-dict-phonetic')?.textContent || '';
      return { word, def, phonetic };
    });
    console.log('[Step 5] Dictionary content:', dictData);
    if (!dictData.def) {
      throw new Error('Dictionary definition missing in Kindle selection card!');
    }

    // Capture Dictionary view screenshot
    const artifactsDir = 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1';
    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_selection_card_dictionary_verified.png')
    });
    console.log('[Step 6] Captured dictionary view screenshot.');

    // Switch to Wikipedia Tab
    console.log('[Step 7] Switching to Wikipedia tab...');
    await page.click('.kindle-card-tab[data-kindle-tab="wikipedia"]');
    await page.waitForTimeout(300);

    const wikiVisible = await page.evaluate(() => {
      const panel = document.querySelector('.kindle-tab-panel[data-kindle-panel="wikipedia"]');
      return panel && window.getComputedStyle(panel).display !== 'none';
    });
    console.log('[Step 8] Wikipedia panel visible:', wikiVisible);
    if (!wikiVisible) {
      throw new Error('Wikipedia tab panel failed to become visible on tab click!');
    }

    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_selection_card_wikipedia_verified.png')
    });

    // Switch to Translate Tab
    console.log('[Step 9] Switching to Translate tab...');
    await page.click('.kindle-card-tab[data-kindle-tab="translate"]');
    await page.waitForTimeout(300);

    const transVisible = await page.evaluate(() => {
      const panel = document.querySelector('.kindle-tab-panel[data-kindle-panel="translate"]');
      return panel && window.getComputedStyle(panel).display !== 'none';
    });
    console.log('[Step 10] Translate panel visible:', transVisible);
    if (!transVisible) {
      throw new Error('Translate tab panel failed to become visible on tab click!');
    }

    // Test Close Button
    console.log('[Step 11] Clicking close button...');
    await page.click('#kindle-card-close-btn');
    await page.waitForTimeout(400);

    const isClosed = await page.evaluate(() => {
      const card = document.getElementById('selection-toolbar');
      return !card || window.getComputedStyle(card).display === 'none';
    });
    console.log('[Step 12] Selection card closed via close button:', isClosed);
    if (!isClosed) {
      throw new Error('Kindle selection card did not close when close button was clicked!');
    }

    // Re-select text to test highlight swatch
    console.log('[Step 13] Re-selecting text to test Kindle Highlight Swatch...');
    await page.evaluate(() => {
      const readerEl = document.getElementById('reader-content') || document.getElementById('page-spread');
      const textNodes = [];
      function collectText(node) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 3) {
          textNodes.push(node);
        } else {
          for (const child of node.childNodes) collectText(child);
        }
      }
      if (readerEl) collectText(readerEl);
      let targetNode = textNodes.find(n => n.textContent.toLowerCase().includes('attention')) || textNodes[0];
      if (targetNode) {
        const text = targetNode.textContent;
        const start = Math.max(0, text.search(/[a-zA-Z]{3,}/));
        const end = Math.min(text.length, start + 9);
        const range = document.createRange();
        range.setStart(targetNode, start);
        range.setEnd(targetNode, end);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        document.dispatchEvent(new Event('selectionchange'));
      }
    });
    await page.waitForTimeout(600);

    // Test Yellow Highlight Swatch click
    console.log('[Step 14] Clicking Kindle Yellow highlight swatch...');
    await page.click('.kindle-hl-swatches .kindle-hl-yellow');
    await page.waitForTimeout(400);

    const isClosedAfterHl = await page.evaluate(() => {
      const card = document.getElementById('selection-toolbar');
      return !card || window.getComputedStyle(card).display === 'none';
    });
    console.log('[Step 15] Selection card closed automatically after highlight:', isClosedAfterHl);
    if (!isClosedAfterHl) {
      throw new Error('Kindle selection card did not dismiss after applying highlight!');
    }

    console.log('[Step 14] Console errors count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Found]:', consoleErrors);
      throw new Error(`Browser encountered ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE IN-BOOK SELECTION CARD TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleSelectionCardVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
