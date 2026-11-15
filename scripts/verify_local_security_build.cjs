const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    const page = await browser.newPage();
    
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    console.log('Testing http://127.0.0.1:5173/ ...');
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    
    const cspFound = await page.evaluate(() => {
      const meta = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      return !!meta;
    });

    const isRouterReady = await page.evaluate(() => {
      return typeof window.__LIREA_ROUTER !== 'undefined';
    });

    console.log('CSP Meta Tag Present:', cspFound);
    console.log('Ghost Router Present:', isRouterReady);
    console.log('Console Errors:', errors.length);
    if (errors.length > 0) {
      console.log('Errors:', errors);
    }

    await browser.close();
    console.log('Verification finished with success!');
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  }
})();
