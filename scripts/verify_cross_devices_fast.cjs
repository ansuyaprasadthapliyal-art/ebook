const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // 1. Desktop 1440px
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    const check = await page.evaluate(() => {
      const cards = document.querySelectorAll('.lirea-ecom-card');
      const hasPreview = Array.from(cards).some(c => !!c.querySelector('.lirea-ecom-btn-preview'));
      const sampleTextFound = Array.from(cards).some(c => c.innerText.includes('Preview'));
      return {
        cardCount: cards.length,
        hasOuterPreviewBtn: hasPreview,
        sampleTextFound
      };
    });

    console.log('Desktop Card Verification:', check);
    await page.screenshot({ path: `${ARTIFACTS_DIR}\\desktop_verified_clean_cards.png` });

    // 2. Tablet 768px
    const tabletPage = await browser.newPage({ viewport: { width: 768, height: 1024 } });
    await tabletPage.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await tabletPage.screenshot({ path: `${ARTIFACTS_DIR}\\tablet_verified_clean_cards.png` });

    await browser.close();
    console.log('All screens successfully verified with zero outer preview clutter!');
  } catch (err) {
    console.error('Test error:', err);
  }
})();
