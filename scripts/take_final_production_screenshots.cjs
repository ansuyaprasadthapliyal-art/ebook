const { chromium } = require('playwright-core');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

async function main() {
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  // 1. Screenshot Homepage Top Categories section
  console.log('Navigating to live https://lireabooks.me...');
  await page.goto('https://lireabooks.me?t=' + Date.now(), { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Scroll to Categories section
  await page.evaluate(() => {
    const el = document.querySelector('.lirea-ecom-categories-row');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await page.waitForTimeout(1000);

  const homeCatPath = path.join(ARTIFACTS_DIR, 'live_production_homepage_categories.png');
  await page.screenshot({ path: homeCatPath, fullPage: false });
  console.log(`Saved Homepage Categories screenshot to ${homeCatPath}`);

  // 2. Screenshot Categories page
  console.log('\nNavigating to live https://lireabooks.me/categories.html...');
  await page.goto('https://lireabooks.me/categories.html?t=' + Date.now(), { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForSelector('.folio-book-card', { timeout: 15000 });
  await page.waitForTimeout(2000);

  const categoriesPath = path.join(ARTIFACTS_DIR, 'live_production_categories_grand_folio.png');
  await page.screenshot({ path: categoriesPath, fullPage: false });
  console.log(`Saved Grand Folio screenshot to ${categoriesPath}`);

  await browser.close();
  console.log('\nAll production verification screenshots captured successfully!');
}

main().catch(err => {
  console.error('Screenshot error:', err);
  process.exit(1);
});
