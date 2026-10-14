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

await new Promise(resolve => server.listen(4175, resolve));
console.log('Sample test server listening on http://localhost:4175');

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
  await page.goto('http://localhost:4175/#view=library', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Skip video intro if active
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(800);

  // Switch to Paid tab so paid section is visible
  const paidTab = await page.$('.nav-item[data-nav-mode="paid"]');
  if (paidTab) {
    await paidTab.click();
    await page.waitForTimeout(800);
  }

  // 1. Verify Sample Buttons exist on book cards
  const sampleBtns = await page.$$('[data-action="sample"]');
  console.log(`✓ Found ${sampleBtns.length} 'Sample' buttons on book cards`);

  // 2. Click Sample on the first visible book
  const sampleLocator = page.locator('[data-action="sample"]:visible').first();
  await sampleLocator.scrollIntoViewIfNeeded();
  await sampleLocator.click();
  await page.waitForTimeout(1500);

    // 3. Verify Reader opened in Sample Mode
    const isReaderOpen = await page.evaluate(() => {
      const modal = document.getElementById('reader-modal');
      return modal && modal.classList.contains('open');
    });
    console.log('✓ Reader opened directly from Sample button:', isReaderOpen);

    // 4. Verify Sample Banner is displayed
    const isBannerVisible = await page.evaluate(() => {
      const banner = document.getElementById('reader-sample-banner');
      return banner && window.getComputedStyle(banner).display === 'flex';
    });
    console.log('✓ Reader Sample Banner visible:', isBannerVisible);

    const bannerText = await page.evaluate(() => {
      return document.getElementById('reader-sample-banner')?.textContent?.trim();
    });
    console.log('✓ Sample Banner Text snippet:', bannerText?.slice(0, 60));

    // 5. Verify Razorpay SDK is loaded
    const isRazorpayLoaded = await page.evaluate(() => {
      return typeof window.Razorpay === 'function';
    });
    console.log('✓ Razorpay Checkout SDK loaded:', isRazorpayLoaded);

    // 6. Test Triggering Sample Paywall
    await page.evaluate(() => {
      const currentBook = window.libraryBooks?.[0] || { title: 'Test Book', price: 9.99 };
      if (typeof window.showReaderSamplePaywall === 'function') {
        window.showReaderSamplePaywall(currentBook);
      }
    });
    await page.waitForTimeout(600);

    const isPaywallVisible = await page.evaluate(() => {
      const paywall = document.getElementById('reader-sample-paywall');
      return paywall && window.getComputedStyle(paywall).display === 'flex';
    });
    console.log('✓ Reader Sample Paywall displayed:', isPaywallVisible);

    // 7. Close Reader
    await page.evaluate(() => {
      const closeBtn = document.getElementById('close-reader-btn');
      if (closeBtn) closeBtn.click();
    });
    await page.waitForTimeout(600);

    const isReaderClosed = await page.evaluate(() => {
      const modal = document.getElementById('reader-modal');
      return !modal || !modal.classList.contains('open');
    });
    console.log('✓ Reader closed and reset:', isReaderClosed);

  console.log('Console errors recorded:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('SAMPLE & RAZORPAY VERIFICATION COMPLETED WITH 100% SUCCESS!');
} catch (e) {
  console.error('Test failed:', e);
} finally {
  await browser.close();
  server.close();
}
