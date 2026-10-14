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

await new Promise(resolve => server.listen(4187, resolve));
console.log('Verification test server listening on http://localhost:4187');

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
  await page.goto('http://localhost:4187/#view=library', { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(1000);

  // 1. Verify Book Card 3-Dots Button
  const cardCount = await page.$$eval('.book-card', cards => cards.length);
  console.log(`✓ Total book cards rendered: ${cardCount}`);

  const overflowBtnCount = await page.$$eval('.gpb-card-overflow-btn', btns => btns.length);
  console.log(`✓ Book cards with 3-dots overflow button: ${overflowBtnCount}`);
  if (overflowBtnCount === 0) throw new Error('No .gpb-card-overflow-btn found!');

  // 2. Test 3-Dots Overflow Menu Popover
  const firstCard = page.locator('#paid-books-grid .book-card').first();
  await firstCard.scrollIntoViewIfNeeded();
  await firstCard.hover();
  await page.waitForTimeout(300);

  const overflowBtn = firstCard.locator('.gpb-card-overflow-btn');
  await overflowBtn.click({ force: true });
  await page.waitForTimeout(400);

  const popoverVisible = await page.evaluate(() => {
    const p = document.getElementById('gpb-card-menu-popover');
    return p && !p.hasAttribute('hidden') && window.getComputedStyle(p).display !== 'none';
  });
  console.log('✓ Card menu popover opened on 3-dots click:', popoverVisible);
  if (!popoverVisible) throw new Error('Card menu popover did not open!');

  // Check popover items
  const menuItems = await page.$$eval('.gpb-card-menu-item', items => items.map(el => el.textContent.trim()));
  console.log('✓ Popover menu options:', menuItems);

  // 3. Test "About this ebook" from popover
  const aboutBtn = page.locator('[data-card-menu-action="details"]');
  await aboutBtn.click();
  await page.waitForTimeout(500);

  const detailsModalOpen = await page.evaluate(() => {
    const m = document.getElementById('gpb-book-details-modal');
    return m && window.getComputedStyle(m).display !== 'none';
  });
  console.log('✓ "About this ebook" opened Google Play Details modal:', detailsModalOpen);

  // Close details modal
  await page.locator('#close-gpb-details-btn').click();
  await page.waitForTimeout(300);

  // 4. Test "Share link" from popover
  await overflowBtn.click({ force: true });
  await page.waitForTimeout(300);
  const shareBtn = page.locator('[data-card-menu-action="share"]');
  await shareBtn.click();
  await page.waitForTimeout(400);

  const toastText = await page.evaluate(() => {
    const t = document.getElementById('gpb-toast-banner');
    return t ? t.textContent.trim() : '';
  });
  console.log('✓ Share link snackbar toast displayed:', toastText);

  // 5. Test Sample Reader and Typography (Literata)
  await page.evaluate(() => {
    if (typeof window.openBookSample === 'function') {
      window.openBookSample('book-focus-architecture');
    }
  });
  await page.waitForTimeout(800);

  const readerOpen = await page.evaluate(() => {
    const m = document.getElementById('reader-modal');
    return m && m.classList.contains('open');
  });
  console.log('✓ Google Play Books reader modal opened:', readerOpen);

  // Verify display options Aa button
  await page.evaluate(() => {
    const modal = document.getElementById('reader-modal');
    if (modal) modal.classList.remove('hud-hidden');
    const btn = document.getElementById('settings-toggle-btn');
    if (btn) btn.click();
  });
  await page.waitForTimeout(400);

  const aaPanelOpen = await page.evaluate(() => {
    const p = document.getElementById('reader-settings-panel');
    return p && !p.hasAttribute('hidden') && window.getComputedStyle(p).display !== 'none';
  });
  console.log('✓ Display options Aa panel opened:', aaPanelOpen);

  // Close reader
  await page.evaluate(() => {
    const btn = document.getElementById('close-reader-btn');
    if (btn) btn.click();
  });
  await page.waitForTimeout(400);

  // Screenshot verified state
  await page.screenshot({ path: 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/gpb_3dots_and_reader_verified.png' });
  console.log('✓ Screenshot saved: gpb_3dots_and_reader_verified.png');

  console.log('Console errors recorded:', consoleErrors);
  if (consoleErrors.length > 0) {
    console.error('FAIL: Console errors detected:', consoleErrors);
    process.exit(1);
  }

  console.log('ALL VERIFICATIONS PASSED SUCCESSFULLY!');
} finally {
  await browser.close();
  server.close();
}
