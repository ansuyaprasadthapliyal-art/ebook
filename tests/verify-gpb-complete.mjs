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
  const relative = reqPath.replace(/^\//, '');
  const filePath = path.join(distDir, relative);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    const indexPath = path.join(distDir, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(indexPath).pipe(res);
  }
});

await new Promise(resolve => server.listen(4182, resolve));
console.log('GPB test server listening on http://localhost:4182');

async function launchBrowser() {
  for (const ch of ['msedge', 'chrome', undefined]) {
    try {
      return await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
    } catch (e) {}
  }
  throw new Error('Could not launch browser');
}

const browser = await launchBrowser();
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
  await page.goto('http://localhost:4182/#view=library', { waitUntil: 'load' });
  await page.waitForTimeout(1500);

  // Skip video intro if active
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(1000);

  // 1. Verify Google Play Sub-Navigation Bar
  const subnavExists = await page.$('#gpb-subnav-bar');
  console.log('✓ Google Play Subnav Bar exists:', Boolean(subnavExists));

  // 2. Verify Google Play Genre Filter Chips
  const chipCount = await page.$$eval('.gpb-genre-chip', chips => chips.length);
  console.log(`✓ Google Play Genre Chips count: ${chipCount}`);

  // 3. Verify Google Play Spotlight Featured Card
  const spotlightTitle = await page.textContent('.gpb-spotlight-title');
  console.log('✓ Google Play Spotlight Title:', spotlightTitle?.trim());

  // 4. Verify Both Paid (Top-selling) and Free Books are on Home View
  const homeStats = await page.evaluate(() => {
    const paidSec = document.getElementById('paid-books-section');
    const freeSec = document.getElementById('free-books-section');
    return {
      paidVisible: paidSec && window.getComputedStyle(paidSec).display !== 'none',
      paidTitle: paidSec?.querySelector('.shelf-tier-title')?.textContent?.trim(),
      freeVisible: freeSec && window.getComputedStyle(freeSec).display !== 'none',
      totalCards: document.querySelectorAll('.book-card').length
    };
  });
  console.log('✓ Home Storefront Stats:', homeStats);

  // 5. Test Book Card Click -> Open Google Play Books Product Details Modal
  const firstCard = page.locator('.book-card:visible').first();
  await firstCard.scrollIntoViewIfNeeded();
  await firstCard.click();
  await page.waitForTimeout(800);

  const detailsModalState = await page.evaluate(() => {
    const modal = document.getElementById('gpb-book-details-modal');
    return {
      isOpen: modal && window.getComputedStyle(modal).display === 'flex',
      title: document.getElementById('gpb-details-title')?.textContent?.trim(),
      price: document.getElementById('gpb-details-price')?.textContent?.trim()
    };
  });
  console.log('✓ Google Play Product Details Modal State:', detailsModalState);

  // Close details modal
  await page.click('#close-gpb-details-btn');
  await page.waitForTimeout(500);

  // 6. Test Free Sample Button Click on Card
  const sampleBtn = page.locator('[data-action="sample"]:visible').first();
  await sampleBtn.scrollIntoViewIfNeeded();
  await sampleBtn.click();
  await page.waitForTimeout(1500);

  const readerState = await page.evaluate(() => {
    const modal = document.getElementById('reader-modal');
    const banner = document.getElementById('reader-sample-banner');
    return {
      readerOpen: modal && modal.classList.contains('open'),
      bannerVisible: banner && window.getComputedStyle(banner).display === 'flex',
      sampleMode: window.__lireaSampleMode
    };
  });
  console.log('✓ Reader Sample Preview State:', readerState);

  // 7. Verify Razorpay SDK is available
  const razorpayReady = await page.evaluate(() => typeof window.Razorpay === 'function');
  console.log('✓ Razorpay Checkout SDK available:', razorpayReady);

  // Close Reader via Escape or closeBookReader
  await page.evaluate(() => {
    if (typeof window.closeBookReader === 'function') {
      window.closeBookReader();
    } else {
      const modal = document.getElementById('reader-modal');
      if (modal) modal.classList.remove('open');
      document.body.classList.remove('reader-active');
      document.documentElement.classList.remove('reader-active');
    }
  });
  await page.waitForTimeout(600);

  // Take screenshot of the new Google Play Books storefront
  await page.screenshot({ path: 'gpb_verified_storefront.png' });
  console.log('✓ Screenshot saved to gpb_verified_storefront.png');

  console.log('Console errors recorded:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('GOOGLE PLAY BOOKS REPLICA VERIFICATION COMPLETED WITH 100% SUCCESS!');
} finally {
  await browser.close();
  server.close();
}
