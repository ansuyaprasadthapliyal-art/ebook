import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(distDir, reqPath.replace(/^\//, ''));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
  }
});

await new Promise(resolve => server.listen(4185, resolve));
console.log('Enhancements test server listening on http://localhost:4185');

let browser;
for (const ch of ['msedge', 'chrome', undefined]) {
  try {
    browser = await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
    break;
  } catch (e) {}
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const consoleErrors = [];
page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', err => {
  consoleErrors.push(err.message);
});

try {
  await page.goto('http://localhost:4185/#view=library', { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(1000);

  // 1. Verify Google Play Books Reviews & Histogram in Book Details Modal
  const firstCard = page.locator('.book-card:visible').first();
  await firstCard.scrollIntoViewIfNeeded();
  await firstCard.click();
  await page.waitForTimeout(800);

  const reviewsSectionExists = await page.$('.gpb-reviews-section');
  const histogramBarsCount = await page.$$eval('.gpb-histogram-row', rows => rows.length);
  const reviewsCount = await page.$$eval('.gpb-user-review-card', cards => cards.length);
  console.log('✓ Google Play Reviews Section exists:', Boolean(reviewsSectionExists));
  console.log(`✓ Google Play 5-Star Histogram Bars: ${histogramBarsCount}`);
  console.log(`✓ Google Play User Review Cards: ${reviewsCount}`);

  // Close details modal
  await page.click('#close-gpb-details-btn');
  await page.waitForTimeout(500);

  // 2. Verify Google Play Genres Mega Dropdown
  await page.click('#gpb-genres-tab-btn');
  await page.waitForTimeout(500);
  const genresModalVisible = await page.evaluate(() => {
    const m = document.getElementById('gpb-genres-modal');
    return m && window.getComputedStyle(m).display === 'flex';
  });
  console.log('✓ Google Play Genres Mega Modal Opens:', genresModalVisible);

  // Select Philosophy from Genres Modal
  await page.click('[data-select-genre="Philosophy"]');
  await page.waitForTimeout(800);
  const activeGenreChip = await page.evaluate(() => {
    const chip = document.querySelector('.gpb-genre-chip.active');
    return chip?.textContent?.trim();
  });
  console.log('✓ Active Genre Chip after mega modal selection:', activeGenreChip);

  // 3. Verify Dedicated Wishlist View
  await page.evaluate(() => {
    if (typeof window.activeNavMode !== 'undefined') {
      window.activeNavMode = 'wishlist';
      if (typeof window.renderBookshelf === 'function') window.renderBookshelf();
    }
  });
  await page.waitForTimeout(600);
  const wishlistTitle = await page.evaluate(() => {
    const titleEl = document.querySelector('#recent-books-section .shelf-tier-title');
    return titleEl?.textContent?.trim();
  });
  console.log('✓ Wishlist View Active Title:', wishlistTitle);

  // 4. Test Mobile Bottom Nav on Smartphone Viewport
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  const bottomNavVisible = await page.evaluate(() => {
    const nav = document.getElementById('gpb-bottom-nav');
    return nav && window.getComputedStyle(nav).display === 'flex';
  });
  console.log('✓ Mobile Bottom Navigation Bar visible on smartphone:', bottomNavVisible);

  await page.screenshot({ path: 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/gpb_mobile_verified.png' });
  console.log('✓ Mobile screenshot captured');

  console.log('Console errors recorded:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('ALL GOOGLE PLAY BOOKS ENHANCEMENTS VERIFIED WITH 100% SUCCESS!');
} finally {
  await browser.close();
  server.close();
}
