const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // 1. Test Desktop (1440x900)
    const desktopPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    console.log('Testing Desktop 1440px...');
    await desktopPage.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await desktopPage.waitForTimeout(2000);

    const desktopState = await desktopPage.evaluate(() => {
      const cards = document.querySelectorAll('.lirea-ecom-card');
      const hasAnyPreview = Array.from(cards).some(c => !!c.querySelector('.lirea-ecom-btn-preview'));
      return {
        cardCount: cards.length,
        hasOuterPreviewOnDesktop: hasAnyPreview
      };
    });
    console.log('Desktop Card State:', desktopState);
    const desktopShot = `${ARTIFACTS_DIR}\\all_devices_desktop_cards.png`;
    await desktopPage.screenshot({ path: desktopShot });
    console.log('Saved desktop screenshot to:', desktopShot);

    // 2. Test Tablet (iPad 768x1024)
    const tabletPage = await browser.newPage({ viewport: { width: 768, height: 1024 } });
    console.log('Testing Tablet 768px...');
    await tabletPage.goto('http://127.0.0.1:5173/book.html?id=the-attention-advantage', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await tabletPage.waitForTimeout(2000);

    const tabletState = await tabletPage.evaluate(() => {
      const receiptBtnLabel = document.getElementById('pdp-receipt-btn-label')?.innerText;
      return {
        receiptBtnLabel,
        hasSampleInside: !!document.getElementById('pdp-btn-sample-main'),
        bodyScrollWidth: document.body.scrollWidth,
        bodyClientWidth: document.body.clientWidth
      };
    });
    console.log('Tablet PDP State:', tabletState);
    const tabletShot = `${ARTIFACTS_DIR}\\all_devices_tablet_pdp.png`;
    await tabletPage.screenshot({ path: tabletShot });
    console.log('Saved tablet screenshot to:', tabletShot);

    await browser.close();
    console.log('Cross-device verification finished successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
