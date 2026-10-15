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

async function runKindleInsightsVerification() {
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
    console.log('[Step 1] Loading application and testing Storefront Subnav Reading Insights tab...');
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Set authenticated user and bypass intro
    await page.evaluate(() => {
      const testUser = { name: 'Kindle User', email: 'kindle.streak@gmail.com' };
      try {
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(testUser));
      } catch (e) {}
      if (typeof window.__lireaSyncHostUser === 'function') window.__lireaSyncHostUser(testUser);
      if (window.__lireaGoogleAuth) window.__lireaGoogleAuth.currentUser = testUser;
      if (typeof window.finishIntro === 'function') window.finishIntro(false);
      if (typeof window.dismissGoogleAuthGate === 'function') window.dismissGoogleAuthGate();
    });
    await page.waitForTimeout(600);

    // Verify Storefront Subnav Insights Tab
    const subnavTabVisible = await page.evaluate(() => {
      const tab = document.getElementById('amazon-subnav-insights-btn');
      return Boolean(tab && window.getComputedStyle(tab).display !== 'none');
    });
    console.log('[Step 1 Result] Storefront Subnav Reading Insights Tab visible:', subnavTabVisible);
    if (!subnavTabVisible) {
      throw new Error('Reading Insights tab missing in Amazon storefront subnav!');
    }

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

    // Verify Kindle HUD Insights Button & Streak Badge
    console.log('[Step 3] Verifying Kindle HUD Insights trigger & streak badge...');
    const hudBadgeData = await page.evaluate(() => {
      const btn = document.getElementById('kindle-insights-btn');
      const badge = document.getElementById('kindle-hud-streak-badge');
      return {
        hasBtn: Boolean(btn),
        badgeText: badge ? badge.textContent.trim() : '',
        btnVisible: btn ? window.getComputedStyle(btn).display !== 'none' : false
      };
    });
    console.log('[Step 3 Result] HUD Badge Data:', hudBadgeData);
    if (!hudBadgeData.hasBtn || !hudBadgeData.badgeText) {
      throw new Error('Kindle HUD Insights button or streak badge is missing!');
    }

    // Click Kindle Insights Button to open Drawer
    console.log('[Step 4] Opening Kindle Reading Insights Drawer...');
    await page.click('#kindle-insights-btn');
    await page.waitForTimeout(500);

    const drawerEvaluation = await page.evaluate(() => {
      const drawer = document.getElementById('kindle-insights-drawer');
      const isOpen = drawer && drawer.classList.contains('open');
      const streakNum = document.getElementById('kindle-streak-primary-num')?.textContent || '';
      const longest = document.getElementById('kindle-stat-longest')?.textContent || '';
      const weeks = document.getElementById('kindle-stat-weeks')?.textContent || '';
      const goalRatio = document.getElementById('kindle-goal-ratio-text')?.textContent || '';
      const progressWidth = document.getElementById('kindle-goal-progress-bar')?.style.width || '';
      const weekCols = document.querySelectorAll('.kindle-week-day-col').length;
      const wsStatus = document.getElementById('kindle-ws-status-text')?.textContent || '';
      const bookTitle = document.getElementById('kindle-ws-book-title')?.textContent || '';
      return {
        isOpen,
        streakNum,
        longest,
        weeks,
        goalRatio,
        progressWidth,
        weekCols,
        wsStatus,
        bookTitle
      };
    });
    console.log('[Step 4 Result] Drawer Evaluation:', drawerEvaluation);
    if (!drawerEvaluation.isOpen) {
      throw new Error('Kindle Reading Insights drawer failed to open on button click!');
    }
    if (!drawerEvaluation.streakNum || drawerEvaluation.weekCols !== 7) {
      throw new Error(`Drawer contents incomplete: streak=${drawerEvaluation.streakNum}, weekCols=${drawerEvaluation.weekCols}`);
    }

    // Capture screenshot of the verified Kindle Insights Drawer
    const artifactsDir = 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1';
    await page.screenshot({
      path: path.join(artifactsDir, 'kindle_insights_drawer_verified.png')
    });
    console.log('[Step 5] Captured kindle_insights_drawer_verified.png');

    // Test Whispersync "Sync Now" button
    console.log('[Step 6] Testing Whispersync Sync Now button...');
    await page.click('#kindle-ws-sync-now-btn');
    await page.waitForTimeout(400);

    const syncStatusText = await page.evaluate(() => {
      return document.getElementById('kindle-ws-status-text')?.textContent || '';
    });
    console.log('[Step 6 Result] Whispersync status after sync:', syncStatusText);
    if (!syncStatusText.includes('Synced')) {
      throw new Error('Whispersync status failed to update after Sync Now click!');
    }

    // Test Close Button
    console.log('[Step 7] Testing Drawer Close Button...');
    await page.click('#close-insights-btn');
    await page.waitForTimeout(400);

    const isClosed = await page.evaluate(() => {
      const drawer = document.getElementById('kindle-insights-drawer');
      return !drawer || !drawer.classList.contains('open');
    });
    console.log('[Step 7 Result] Insights drawer closed:', isClosed);
    if (!isClosed) {
      throw new Error('Kindle Reading Insights drawer did not close on close button click!');
    }

    console.log('[Step 8] Checking console errors count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Found]:', consoleErrors);
      throw new Error(`Encountered ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE WHISPERSYNC & READING INSIGHTS TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleInsightsVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
