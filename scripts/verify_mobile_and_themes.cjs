const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // Test on small 360px mobile screen (e.g. Galaxy S / iPhone SE)
    const context = await browser.newContext({
      viewport: { width: 360, height: 740 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();

    // 1. Verify Homepage Deal Cards (Clean 100% full-width View Edition button)
    console.log('Testing homepage on 360px viewport...');
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const homeCardState = await page.evaluate(() => {
      const card = document.querySelector('.lirea-ecom-card');
      const btnBag = card?.querySelector('.lirea-ecom-btn-bag');
      const previewBtn = card?.querySelector('.lirea-ecom-btn-preview');
      return {
        cardWidth: card?.clientWidth,
        btnWidth: btnBag?.clientWidth,
        btnText: btnBag?.innerText?.trim(),
        hasOuterPreview: !!previewBtn,
        bodyScrollWidth: document.body.scrollWidth,
        bodyClientWidth: document.body.clientWidth
      };
    });

    console.log('Homepage Card Test (360px):', homeCardState);
    const homeShot = `${ARTIFACTS_DIR}\\mobile_homepage_clean_buttons.png`;
    await page.screenshot({ path: homeShot });
    console.log('Saved homepage screenshot to:', homeShot);

    // 2. Verify Book Details Page & Thermal Receipt Gating
    console.log('Testing book.html on 360px viewport...');
    await page.goto('http://127.0.0.1:5173/book.html?id=the-attention-advantage', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const pdpState = await page.evaluate(() => {
      const buyBtn = document.getElementById('pdp-btn-buy');
      const sampleBtn = document.getElementById('pdp-btn-sample-main');
      const receiptBtnLabel = document.getElementById('pdp-receipt-btn-label')?.innerText;
      const receiptStatusText = document.getElementById('pdp-receipt-status-text')?.innerText;
      return {
        buyBtnWidth: buyBtn?.clientWidth,
        sampleBtnWidth: sampleBtn?.clientWidth,
        receiptBtnLabel,
        receiptStatusText,
        bodyScrollWidth: document.body.scrollWidth,
        bodyClientWidth: document.body.clientWidth
      };
    });

    console.log('PDP Mobile Test (360px):', pdpState);
    const pdpShot = `${ARTIFACTS_DIR}\\mobile_pdp_stacked_receipt_locked.png`;
    await page.screenshot({ path: pdpShot });
    console.log('Saved PDP screenshot to:', pdpShot);

    // 3. Test Theme Switching via JavaScript Console (e.g. Diwali Festival)
    console.log('Activating Diwali Theme...');
    await page.evaluate(() => {
      window.setLireaOccasionTheme('diwali');
    });
    await page.waitForTimeout(1000);

    const themeState = await page.evaluate(() => {
      const activeAttr = document.documentElement.getAttribute('data-theme');
      const computedPrimary = window.getComputedStyle(document.querySelector('.pdp-btn-primary')).backgroundColor;
      return {
        activeAttr,
        computedPrimary
      };
    });
    console.log('Theme State after switch:', themeState);

    const diwaliShot = `${ARTIFACTS_DIR}\\mobile_pdp_diwali_theme.png`;
    await page.screenshot({ path: diwaliShot });
    console.log('Saved Diwali theme screenshot to:', diwaliShot);

    await browser.close();
    console.log('All verification tests completed successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
