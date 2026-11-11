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

  console.log('Navigating to live https://lireabooks.me/categories.html...');
  await page.goto('https://lireabooks.me/categories.html', { waitUntil: 'networkidle', timeout: 30000 });

  // Wait for folio book cards to render
  await page.waitForSelector('.folio-book-card', { timeout: 15000 });
  const bookCount = await page.$$eval('.folio-book-card', els => els.length);
  console.log(`Live Categories rendered books count: ${bookCount}`);

  const activeCategory = await page.evaluate(() => {
    const active = document.querySelector('.sanctuary-pill.active, .category-filter.active, .filter-chip.active');
    return active ? active.textContent.trim() : 'None';
  });
  console.log(`Active category filter: ${activeCategory}`);

  const categoriesScreenshotPath = path.join(ARTIFACTS_DIR, 'live_production_categories_desktop.png');
  await page.screenshot({ path: categoriesScreenshotPath, fullPage: false });
  console.log(`Saved Categories screenshot to ${categoriesScreenshotPath}`);

  // Test Attention Advantage PDP on live site
  console.log('\nNavigating to live https://lireabooks.me/book.html?id=book-focus-architecture...');
  await page.goto('https://lireabooks.me/book.html?id=book-focus-architecture', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const priceDetails = await page.evaluate(() => {
    const priceEl = document.querySelector('.pdp-price, .buybox-price, [data-book-price], #bookPrice, .current-price');
    const allPrices = Array.from(document.querySelectorAll('*')).filter(el => {
      return el.children.length === 0 && (el.textContent.includes('₹') || el.textContent.includes('33'));
    }).map(el => el.textContent.trim());

    return {
      priceElText: priceEl ? priceEl.textContent.trim() : null,
      priceMentions: allPrices.slice(0, 10)
    };
  });
  console.log('Live PDP price details:', priceDetails);

  const pdpScreenshotPath = path.join(ARTIFACTS_DIR, 'live_production_attention_advantage_pdp.png');
  await page.screenshot({ path: pdpScreenshotPath, fullPage: false });
  console.log(`Saved PDP screenshot to ${pdpScreenshotPath}`);

  // Also check mobile viewport for Categories
  console.log('\nTesting mobile viewport (iPhone 15, 393x852) on live Categories...');
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('https://lireabooks.me/categories.html', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(1500);

  const mobileOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - window.innerWidth;
  });
  console.log(`Mobile horizontal overflow: ${mobileOverflow}px`);

  const mobileScreenshotPath = path.join(ARTIFACTS_DIR, 'live_production_categories_iphone15.png');
  await page.screenshot({ path: mobileScreenshotPath, fullPage: false });
  console.log(`Saved Mobile Categories screenshot to ${mobileScreenshotPath}`);

  await browser.close();
  console.log('\nAll live production audits completed successfully!');
}

main().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
