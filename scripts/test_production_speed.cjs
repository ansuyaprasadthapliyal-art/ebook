const express = require('express');
const path = require('path');
const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function run() {
  console.log('Starting local production preview server on port 4173...');
  const app = express();
  app.use(express.static(path.resolve(__dirname, '../dist')));
  app.use(express.static(path.resolve(__dirname, '../public')));
  
  const server = await new Promise(resolve => {
    const s = app.listen(4173, '127.0.0.1', () => resolve(s));
  });
  console.log('Server listening on http://127.0.0.1:4173');

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const testUrls = [
    { url: 'http://127.0.0.1:4173/', name: 'Home Page (index.html)' },
    { url: 'http://127.0.0.1:4173/categories.html', name: 'Categories Folio Catalog (categories.html)' }
  ];

  for (const item of testUrls) {
    console.log(`\n--------------------------------------------------`);
    console.log(`TESTING PRODUCTION PERFORMANCE: ${item.name}`);
    console.log(`--------------------------------------------------`);

    const page = await browser.newPage();
    let reloads = 0;
    let errors = [];

    page.on('framenavigated', frame => {
      if (frame === page.mainFrame()) reloads++;
    });

    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    page.on('pageerror', err => {
      errors.push(err.message);
    });

    const t0 = Date.now();
    await page.goto(item.url, { waitUntil: 'load', timeout: 10000 });
    const loadTime = Date.now() - t0;

    // Wait 3 seconds to verify no unexpected reloads
    await page.waitForTimeout(3000);

    const metrics = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const paint = performance.getEntriesByType('paint');
      const fcp = paint.find(p => p.name === 'first-contentful-paint');
      return {
        domContentLoaded: Math.round(nav ? nav.domContentLoadedEventEnd : 0),
        loadEvent: Math.round(nav ? nav.loadEventEnd : 0),
        firstContentfulPaint: fcp ? Math.round(fcp.startTime) + 'ms' : 'N/A'
      };
    });

    console.log(`Load Event in: ${loadTime}ms`);
    console.log(`Total Frame Navigations (1 = pristine, no refresh loops): ${reloads}`);
    console.log(`Timing Metrics:`, metrics);
    console.log(`Errors caught: ${errors.length}`);
    if (errors.length > 0) console.log('Errors:', errors);
    else console.log('✅ 0 CONSOLE ERRORS');

    if (reloads === 1) {
      console.log('✅ 0 UNWANTED RELOADS');
    } else {
      console.log('❌ Multiple reloads:', reloads);
    }

    await page.close();
  }

  await browser.close();
  server.close();
  console.log('\n==================================================');
  console.log('PRODUCTION PERFORMANCE TEST COMPLETE');
  console.log('==================================================');
}

run().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
