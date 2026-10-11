const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const screenshotDir = path.resolve('scratch/screenshots');
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  // 1. LEGACY READER (NO FLAG): Open Aa popover
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      localStorage.removeItem('lirea_reader_engine');
      if (window.finishIntro) window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.style.display = 'none';
      const main = document.getElementById('main-site');
      if (main) main.classList.add('active');
    });
    await page.waitForTimeout(400);
    await page.evaluate(async () => { await window.openBookInReader('book-free-1'); });
    await page.waitForTimeout(500);

    // Open Aa panel
    await page.evaluate(() => { document.getElementById('settings-toggle-btn')?.click(); });
    await page.waitForTimeout(400);

    const legacyAa = await page.evaluate(() => {
      const scrollBtn = document.querySelector('.gpb-layout-seg-btn[data-spread-mode="scroll"]');
      const comp = scrollBtn ? window.getComputedStyle(scrollBtn) : null;
      const modal = document.getElementById('reader-modal');
      return {
        isNewEngine: modal?.classList.contains('new-reader-engine'),
        scrollBtnDisplay: comp ? comp.display : 'none',
        scrollBtnVisible: comp ? comp.display !== 'none' : false
      };
    });
    console.log('Legacy Aa Panel State:', legacyAa);
    await page.screenshot({ path: path.join(screenshotDir, 'aa-panel-legacy-no-flag.png') });
    await page.close();
  }

  // 2. MODULAR READER (?reader=new): Open Aa popover
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://127.0.0.1:4173/?reader=new', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      if (window.finishIntro) window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.style.display = 'none';
      const main = document.getElementById('main-site');
      if (main) main.classList.add('active');
    });
    await page.waitForTimeout(400);
    await page.evaluate(async () => { await window.openBookInReader('book-free-1'); });
    await page.waitForTimeout(500);

    // Open Aa panel
    await page.evaluate(() => { document.getElementById('settings-toggle-btn')?.click(); });
    await page.waitForTimeout(400);

    const newAa = await page.evaluate(() => {
      const scrollBtn = document.querySelector('.gpb-layout-seg-btn[data-spread-mode="scroll"]');
      const comp = scrollBtn ? window.getComputedStyle(scrollBtn) : null;
      const modal = document.getElementById('reader-modal');
      return {
        isNewEngine: modal?.classList.contains('new-reader-engine'),
        scrollBtnDisplay: comp ? comp.display : 'none',
        scrollBtnVisible: comp ? comp.display !== 'none' : false
      };
    });
    console.log('New Reader Aa Panel State:', newAa);
    await page.screenshot({ path: path.join(screenshotDir, 'aa-panel-new-reader.png') });
    await page.close();
  }

  await browser.close();
})();
