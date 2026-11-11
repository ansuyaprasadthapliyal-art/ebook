const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function test() {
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

  console.log('Navigating to http://127.0.0.1:5173/ ...');
  const t0 = Date.now();
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  const domLoadedTime = Date.now() - t0;
  console.log(`DOM Content Loaded in: ${domLoadedTime}ms`);

  await page.waitForTimeout(2000);
  console.log(`Console Errors count: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors.slice(0, 5));
  }

  // Check Ghost Router presence
  const routerState = await page.evaluate(() => {
    return {
      hasRouter: Boolean(window.__LIREA_ROUTER),
      hasOpenReader: typeof window.openBookInReader === 'function',
      hasAddToCart: typeof window.addToCart === 'function',
      dealCardsCount: document.querySelectorAll('.lirea-ecom-card').length,
      heroExists: Boolean(document.querySelector('.lirea-ecom-hero'))
    };
  });
  console.log('Router and Viewport State:', routerState);

  // Test clicking "Start Reading Free" button on Hero
  console.log('\nTesting click on Hero "Start Reading Free" button...');
  await page.evaluate(() => {
    const heroBtn = document.querySelector('.lirea-ecom-hero-btn-primary');
    if (heroBtn) heroBtn.click();
  });
  await page.waitForTimeout(1500);

  const readerState = await page.evaluate(() => {
    const modal = document.getElementById('reader-modal');
    return {
      readerActive: document.body.classList.contains('reader-active') || document.documentElement.classList.contains('reader-active'),
      modalVisible: modal ? modal.classList.contains('active') || modal.style.display !== 'none' : false
    };
  });
  console.log('Reader launch result after click:', readerState);

  await browser.close();
  console.log('\nAudit test finished successfully!');
}

test().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
