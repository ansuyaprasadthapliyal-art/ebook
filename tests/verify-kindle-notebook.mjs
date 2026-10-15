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

async function runKindleNotebookVerification() {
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

    // Set authenticated user and populate sample Kindle highlights & notes
    await page.evaluate(() => {
      const testUser = { name: 'Kindle User', email: 'kindle.notebook@gmail.com' };
      try {
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(testUser));
      } catch (e) {}
      if (typeof window.__lireaSyncHostUser === 'function') window.__lireaSyncHostUser(testUser);
      if (window.__lireaGoogleAuth) window.__lireaGoogleAuth.currentUser = testUser;
      if (typeof window.finishIntro === 'function') window.finishIntro(false);
      if (typeof window.dismissGoogleAuthGate === 'function') window.dismissGoogleAuthGate();

      // Sample Kindle annotations
      const sampleAnnotations = [
        {
          id: 'hl-test-1',
          bookId: 'book-focus-architecture',
          bookTitle: 'The Attention Advantage',
          chapterIndex: 0,
          pageNumber: 3,
          quote: 'Attention is the rarest and purest form of generosity.',
          note: 'Core thesis: attention determines the quality of human consciousness.',
          color: 'gold'
        },
        {
          id: 'hl-test-2',
          bookId: 'book-focus-architecture',
          bookTitle: 'The Attention Advantage',
          chapterIndex: 1,
          pageNumber: 7,
          quote: 'The sovereign mind acts independently of external coercion or algorithm.',
          note: 'Key definition of digital sovereignty.',
          color: 'cyan'
        },
        {
          id: 'hl-test-3',
          bookId: 'book-focus-architecture',
          bookTitle: 'The Attention Advantage',
          chapterIndex: 2,
          pageNumber: 12,
          quote: 'Sustained focus is bio-energetic self-regulation in action.',
          note: '',
          color: 'rose'
        }
      ];

      try {
        localStorage.setItem('lirea_notes', JSON.stringify(sampleAnnotations));
        localStorage.setItem('lirea_notes_kindle.notebook@gmail.com', JSON.stringify(sampleAnnotations));
      } catch (e) {}

      if (typeof window.setHighlightsAndNotes === 'function') {
        window.setHighlightsAndNotes(sampleAnnotations);
      }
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

    // Verify Notebook Button in HUD
    console.log('[Step 3] Verifying Notebook button in HUD...');
    const nbBtnVisible = await page.evaluate(() => {
      const btn = document.getElementById('notebook-toggle-btn');
      return Boolean(btn && window.getComputedStyle(btn).display !== 'none');
    });
    console.log('[Step 3 Result] Notebook button visible:', nbBtnVisible);
    if (!nbBtnVisible) {
      throw new Error('Notebook button (#notebook-toggle-btn) missing from reader HUD!');
    }

    // Click Notebook Button to open Drawer
    console.log('[Step 4] Opening Kindle Notebook Drawer...');
    await page.click('#notebook-toggle-btn');
    await page.waitForTimeout(500);

    const drawerEval = await page.evaluate(() => {
      const drawer = document.getElementById('kindle-notebook-drawer');
      const isOpen = drawer && drawer.classList.contains('open');
      const title = document.getElementById('kindle-notebook-book-title')?.textContent || '';
      const countAll = document.getElementById('nb-count-all')?.textContent || '0';
      const countHl = document.getElementById('nb-count-hl')?.textContent || '0';
      const countNotes = document.getElementById('nb-count-notes')?.textContent || '0';
      const itemsCount = document.querySelectorAll('.kindle-nb-item').length;
      return {
        isOpen,
        title,
        countAll: parseInt(countAll, 10),
        countHl: parseInt(countHl, 10),
        countNotes: parseInt(countNotes, 10),
        itemsCount
      };
    });
    console.log('[Step 4 Result] Notebook Drawer Evaluation:', drawerEval);
    if (!drawerEval.isOpen) {
      throw new Error('Kindle Notebook drawer failed to open on button click!');
    }
    if (drawerEval.itemsCount < 1) {
      throw new Error('Kindle Notebook items failed to render in drawer!');
    }

    // Capture screenshot of the verified Kindle Notebook Drawer
    const artifactsDir = 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1';
    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_notebook_drawer_verified.png')
    });
    console.log('[Step 5] Captured kindle_notebook_drawer_verified.png');

    // Test Filter Tabs
    console.log('[Step 6] Testing Filter Tab: Notes...');
    await page.click('.kindle-notebook-tab[data-notebook-tab="notes"]');
    await page.waitForTimeout(300);

    const notesTabItems = await page.evaluate(() => {
      return document.querySelectorAll('.kindle-nb-item').length;
    });
    console.log('[Step 6 Result] Items in Notes filter:', notesTabItems);
    if (notesTabItems !== drawerEval.countNotes) {
      throw new Error(`Notes filter count mismatch! Expected ${drawerEval.countNotes}, got ${notesTabItems}`);
    }

    // Test Citation Export Modal
    console.log('[Step 7] Testing Kindle Citation Export Modal...');
    await page.click('#kindle-export-notebook-btn');
    await page.waitForTimeout(400);

    const modalEval = await page.evaluate(() => {
      const modal = document.getElementById('kindle-export-modal');
      const isVisible = modal && window.getComputedStyle(modal).display !== 'none';
      const previewText = document.getElementById('kindle-export-preview-text')?.textContent || '';
      return {
        isVisible,
        hasHeader: previewText.includes('AMAZON KINDLE NOTEBOOK CITATION EXPORT') || previewText.includes('LIRÉA NOTEBOOK CITATION EXPORT'),
        hasTitle: previewText.includes('The Attention Advantage'),
        hasLocation: previewText.includes('Location'),
        previewLength: previewText.length
      };
    });
    console.log('[Step 7 Result] Citation Export Modal Evaluation:', modalEval);
    if (!modalEval.isVisible || !modalEval.hasHeader || !modalEval.hasLocation) {
      throw new Error('Citation export modal failed to open with formatted Kindle citations!');
    }

    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_notebook_export_modal_verified.png')
    });
    console.log('[Step 8] Captured kindle_notebook_export_modal_verified.png');

    // Close Export Modal
    console.log('[Step 9] Closing Export Modal...');
    await page.click('#close-export-modal-btn');
    await page.waitForTimeout(300);

    const isModalClosed = await page.evaluate(() => {
      const modal = document.getElementById('kindle-export-modal');
      return !modal || window.getComputedStyle(modal).display === 'none';
    });
    console.log('[Step 9 Result] Export modal closed:', isModalClosed);
    if (!isModalClosed) {
      throw new Error('Export modal did not close on close button click!');
    }

    // Test Jump to Location from Notebook Item
    console.log('[Step 10] Testing Go to Location from Notebook Item...');
    const jumpTriggered = await page.evaluate(() => {
      const jumpLink = document.querySelector('.kindle-nb-action-link[data-jump-page]');
      if (jumpLink) {
        jumpLink.click();
        return true;
      }
      return false;
    });
    await page.waitForTimeout(500);

    const isDrawerClosedAfterJump = await page.evaluate(() => {
      const drawer = document.getElementById('kindle-notebook-drawer');
      return !drawer || !drawer.classList.contains('open');
    });
    console.log('[Step 10 Result] Drawer closed after location jump:', isDrawerClosedAfterJump);
    if (!isDrawerClosedAfterJump) {
      throw new Error('Notebook drawer failed to dismiss after navigating to target location!');
    }

    console.log('[Step 11] Checking console errors count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Found]:', consoleErrors);
      throw new Error(`Encountered ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE NOTEBOOK & CITATION EXPORT TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleNotebookVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
