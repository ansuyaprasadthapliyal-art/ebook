const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // Test on small 360px mobile screen
    const context = await browser.newContext({
      viewport: { width: 360, height: 740 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();

    console.log('Testing homepage cards on 360px viewport...');
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const data = await page.evaluate(() => {
      const cards = document.querySelectorAll('.lirea-ecom-card');
      const results = [];
      cards.forEach((c, idx) => {
        if (idx < 3) {
          const btnRow = c.querySelector('.lirea-ecom-btn-row');
          const buyBtn = c.querySelector('.lirea-ecom-btn-bag');
          const previewBtn = c.querySelector('.lirea-ecom-btn-preview');
          results.push({
            cardWidth: c.clientWidth,
            rowWidth: btnRow?.clientWidth,
            rowScrollWidth: btnRow?.scrollWidth,
            buyBtnWidth: buyBtn?.clientWidth,
            previewBtnWidth: previewBtn?.clientWidth
          });
        }
      });
      return {
        bodyScrollWidth: document.body.scrollWidth,
        cardsCount: cards.length,
        sampleCards: results
      };
    });

    console.log('Homepage Mobile Card State:', data);

    const shotPath = `${ARTIFACTS_DIR}\\mobile_homepage_card_overflow.png`;
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log('Saved screenshot to:', shotPath);

    await browser.close();
  } catch (err) {
    console.error('Error:', err);
  }
})();
