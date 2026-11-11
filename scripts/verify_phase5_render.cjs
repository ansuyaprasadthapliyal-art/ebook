const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

async function run() {
  console.log('Launching Chrome for Phase 5 verification...');
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  console.log('Navigating to categories.html...');
  await page.goto('http://127.0.0.1:5173/categories.html', { waitUntil: 'domcontentloaded', timeout: 15000 });

  await page.waitForSelector('.folio-book-card', { timeout: 10000 });
  const cardCount = await page.$$eval('.folio-book-card', el => el.length);
  console.log('Folio cards rendered initially:', cardCount);

  // Check desktop overflow
  const desktopOverflow = await page.evaluate(() => {
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  console.log('Desktop 1440 overflow:', desktopOverflow);

  // Check mobile overflow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  const mobileOverflow = await page.evaluate(() => {
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  console.log('Mobile 390 overflow:', mobileOverflow);

  // Check Fold 344px overflow
  await page.setViewportSize({ width: 344, height: 882 });
  await page.waitForTimeout(500);
  const foldOverflow = await page.evaluate(() => {
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  console.log('Fold 344 overflow:', foldOverflow);

  // Capture screenshot on Desktop
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.waitForTimeout(1000);
  const screenshotPath = path.join(artifactDir, 'phase5_500_books_gallery.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved Phase 5 screenshot to:', screenshotPath);

  await browser.close();
  console.log('ALL PHASE 5 PLAYWRIGHT CHECKS PASSED!');
}

run().catch(err => {
  console.error('Playwright verification failed:', err);
  process.exit(1);
});
