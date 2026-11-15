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
    viewport: { width: 393, height: 852 } // Mobile viewport (iPhone 15)
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  console.log('Navigating to live https://lireabooks.me ...');
  const t0 = Date.now();
  await page.goto('https://lireabooks.me?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 30000 });
  const domLoadedTime = Date.now() - t0;
  console.log(`Live DOM Content Loaded in: ${domLoadedTime}ms`);

  await page.waitForTimeout(2000);
  console.log(`Live Console Errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }

  const liveState = await page.evaluate(() => {
    return {
      hasGhostRouter: Boolean(window.__LIREA_ROUTER),
      hasOpenReader: typeof window.openBookInReader === 'function',
      hasAddToCart: typeof window.addToCart === 'function',
      dealCards: document.querySelectorAll('.lirea-ecom-card').length,
      categoriesRow: Boolean(document.querySelector('.lirea-ecom-categories-row')),
      overflowX: document.documentElement.scrollWidth - window.innerWidth
    };
  });
  console.log('Live Production State:', liveState);

  // Take live mobile screenshot
  const screenshotPath = path.join(ARTIFACTS_DIR, 'live_fast_opening_iphone15.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log(`Saved screenshot to ${screenshotPath}`);

  // Test click on Hero "Start Reading Free"
  console.log('\nTesting click on Hero "Start Reading Free" button on live site...');
  await page.evaluate(() => {
    const btn = document.querySelector('.lirea-ecom-hero-btn-primary');
    if (btn) btn.click();
  });
  await page.waitForTimeout(2000);

  const readerState = await page.evaluate(() => {
    const modal = document.getElementById('reader-modal');
    return {
      readerActive: document.body.classList.contains('reader-active') || document.documentElement.classList.contains('reader-active'),
      modalVisible: modal ? modal.classList.contains('active') || modal.style.display !== 'none' : false
    };
  });
  console.log('Live Reader launch state:', readerState);

  const readerScreenshotPath = path.join(ARTIFACTS_DIR, 'live_reader_after_hero_click.png');
  await page.screenshot({ path: readerScreenshotPath, fullPage: false });
  console.log(`Saved reader screenshot to ${readerScreenshotPath}`);

  await browser.close();
  console.log('\nLive speed verification completed successfully!');
}

main().catch(err => {
  console.error('Verification error:', err);
  process.exit(1);
});
