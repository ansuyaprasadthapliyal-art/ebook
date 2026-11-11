const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testPage(url, label) {
  console.log(`\n========================================`);
  console.log(`BENCHMARKING: ${label} (${url})`);
  console.log(`========================================`);

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });
  const page = await browser.newPage();

  page.on('framenavigated', frame => {
    if (frame === page.mainFrame()) {
      console.log('FRAME NAVIGATED:', frame.url());
    }
  });

  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('BROWSER ERROR:', msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('PAGE ERROR:', err.message);
  });

  console.log('Navigating...');
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 10000 });
  console.log(`DOMContentLoaded in: ${Date.now() - t0}ms`);

  await page.waitForTimeout(2000);
  console.log(`Waited 2s, current URL:`, page.url());

  const timings = await page.evaluate(() => {
    const paint = performance.getEntriesByType('paint');
    const fcp = paint.find(p => p.name === 'first-contentful-paint');
    return {
      fcp: fcp ? Math.round(fcp.startTime) + 'ms' : 'N/A'
    };
  });
  console.log('Paint timing:', timings);

  await browser.close();
  console.log('DONE!');
}

async function run() {
  await testPage('http://127.0.0.1:5173/', 'Home Page');
  await testPage('http://127.0.0.1:5173/categories.html', 'Categories Folio Catalog');
}

run().catch(err => {
  console.error('Test error:', err.message);
  process.exit(1);
});
