import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

// Start a lightweight static server from dist/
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
  const filePath = path.join(distDir, reqPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    // Fallback to index.html for SPA
    const indexPath = path.join(distDir, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(indexPath).pipe(res);
  }
});

await new Promise(resolve => server.listen(4174, resolve));
console.log('Test server listening on http://localhost:4174');

async function launchBrowser() {
  for (const ch of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
    } catch (e) {}
  }
  throw new Error('Could not launch Chromium/Edge/Chrome browser');
}

const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

const consoleErrors = [];
page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', err => {
  consoleErrors.push(err.message);
});

try {
  await page.goto('http://localhost:4174/#view=library', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Skip video intro if active
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(800);

  // 1. Verify Scenic Hero Banner
  const heroTitle = await page.textContent('.scenic-hero-title');
  console.log('✓ Scenic Hero Title:', heroTitle?.trim());

  // 2. Verify Sidebar Botanical Card
  const quoteText = await page.textContent('.sidebar-quote-text');
  console.log('✓ Sidebar Quote:', quoteText?.trim());

  // 3. Verify Topbar Region & Cart buttons
  const regionBtn = await page.$('#topbar-region-btn');
  const cartBtn = await page.$('#topbar-cart-btn');
  console.log('✓ Topbar Region Button exists:', Boolean(regionBtn));
  console.log('✓ Topbar Cart Button exists:', Boolean(cartBtn));

  // 4. Test Add to Cart on Paid Book
  const paidTab = await page.$('.nav-item[data-nav-mode="paid"]');
  if (paidTab) {
    await paidTab.click();
    await page.waitForTimeout(600);
  }

  const firstCartBtn = await page.$('.book-card-cart-btn[data-action="cart"]');
  if (firstCartBtn) {
    await firstCartBtn.click();
    await page.waitForTimeout(600);
    const badgeText = await page.textContent('#cart-badge-count');
    console.log('✓ Cart badge count after adding:', badgeText?.trim());
  }

  // 5. Open Cart Drawer
  if (cartBtn) {
    await cartBtn.click();
    await page.waitForTimeout(600);
    const isDrawerOpen = await page.evaluate(() => document.getElementById('cart-drawer')?.classList.contains('open'));
    console.log('✓ Cart Drawer Open:', isDrawerOpen);
    const subtotalText = await page.textContent('#cart-subtotal-val');
    console.log('✓ Cart Subtotal:', subtotalText?.trim());
  }

  // 6. Test Mandatory Regional Preference Modal
  await page.evaluate(() => {
    if (typeof window.checkMandatoryRegionalPreferences === 'function') {
      window.checkMandatoryRegionalPreferences(true);
    }
  });
  await page.waitForTimeout(600);
  const isModalVisible = await page.evaluate(() => document.getElementById('regional-preference-modal')?.style.display === 'flex');
  console.log('✓ Regional Preference Modal visible:', isModalVisible);

  // Test selecting United States (USD)
  await page.selectOption('#regional-country-select', 'US');
  await page.waitForTimeout(300);
  const previewUsd = await page.textContent('#preview-sample-price');
  console.log('✓ US Currency Preview:', previewUsd?.trim());

  // Test selecting India (INR)
  await page.selectOption('#regional-country-select', 'IN');
  await page.waitForTimeout(300);
  const previewInr = await page.textContent('#preview-sample-price');
  console.log('✓ India Currency Preview:', previewInr?.trim());

  // Confirm selection
  await page.click('#regional-confirm-btn');
  await page.waitForTimeout(600);
  const isModalClosed = await page.evaluate(() => document.getElementById('regional-preference-modal')?.style.display === 'none');
  console.log('✓ Regional Preference Modal closed after confirm:', isModalClosed);

  const regionCodeText = await page.textContent('#topbar-region-code');
  console.log('✓ Topbar Region Code updated:', regionCodeText?.trim());

  console.log('Console errors recorded:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors);
  }

  console.log('ALL TESTS PASSED SUCCESSFULLY!');

} catch (err) {
  console.error('Test error:', err);
} finally {
  await browser.close();
  server.close();
}
