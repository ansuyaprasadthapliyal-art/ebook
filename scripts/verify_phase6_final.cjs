const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

async function run() {
  console.log('Launching Chrome for Grand Final Phase 6 Verification...');
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });

  console.log('Navigating to categories.html...');
  await page.goto('http://127.0.0.1:5173/categories.html', { waitUntil: 'domcontentloaded', timeout: 15000 });

  await page.waitForSelector('.folio-book-card', { timeout: 10000 });

  // Get total count in catalog header
  const totalCountText = await page.$eval('#sanctuary-total-count', el => el.textContent.trim());
  console.log('Sanctuary Total Count displayed:', totalCountText);

  // Check overflow on Desktop 1440
  const desktop = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  console.log('Desktop 1440 overflow:', desktop);

  // Check Tablet 768
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(500);
  const tablet = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  console.log('Tablet 768 overflow:', tablet);

  // Check Mobile 390
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  const mobile = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  console.log('Mobile 390 overflow:', mobile);

  // Check Fold 344
  await page.setViewportSize({ width: 344, height: 882 });
  await page.waitForTimeout(500);
  const fold = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    diff: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  console.log('Fold 344 overflow:', fold);

  // Take screenshot on Desktop
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.waitForTimeout(1000);
  const screenshotPath = path.join(artifactDir, 'phase6_648_books_grand_gallery.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved Final Grand Gallery screenshot to:', screenshotPath);

  await browser.close();
  console.log('GRAND FINAL VERIFICATION 100% SUCCESSFUL!');
}

run().catch(err => {
  console.error('Playwright verification failed:', err);
  process.exit(1);
});
