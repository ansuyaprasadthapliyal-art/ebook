const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // Test on small mobile viewport: iPhone SE / 360x740 (Android small)
    const context = await browser.newContext({
      viewport: { width: 360, height: 740 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();

    console.log('Navigating to http://127.0.0.1:5173/book.html?id=the-attention-advantage on 360px viewport...');
    await page.goto('http://127.0.0.1:5173/book.html?id=the-attention-advantage', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const metrics = await page.evaluate(() => {
      const ctaRow = document.querySelector('.pdp-cta-row');
      const buyBtn = document.getElementById('pdp-btn-buy');
      const sampleBtn = document.getElementById('pdp-btn-sample-main');
      const cartBtn = document.getElementById('pdp-btn-add-cart');
      const offlineBtn = document.getElementById('pdp-btn-download-offline');
      const coverActions = document.querySelector('.pdp-cover-actions');
      const receiptLink = document.querySelector('.pdp-receipt-link');

      return {
        bodyScrollWidth: document.body.scrollWidth,
        bodyClientWidth: document.body.clientWidth,
        isOverflowing: document.body.scrollWidth > document.body.clientWidth,
        ctaRowWidth: ctaRow?.clientWidth,
        ctaRowScrollWidth: ctaRow?.scrollWidth,
        buyBtnRect: buyBtn?.getBoundingClientRect(),
        sampleBtnRect: sampleBtn?.getBoundingClientRect(),
        cartBtnRect: cartBtn?.getBoundingClientRect(),
        offlineBtnRect: offlineBtn?.getBoundingClientRect(),
        coverActionsVisible: !!coverActions && window.getComputedStyle(coverActions).display !== 'none',
        receiptLinkText: receiptLink?.innerText
      };
    });

    console.log('Mobile Diagnostics (360px):', metrics);

    const shotPath = `${ARTIFACTS_DIR}\\mobile_pdp_current_breakdown.png`;
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log('Saved screenshot to:', shotPath);

    await browser.close();
  } catch (err) {
    console.error('Error:', err);
  }
})();
