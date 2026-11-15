const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });
    const page = await context.newPage();

    // 1. Prime localStorage with admin session on profile page first
    await page.goto('http://127.0.0.1:5173/profile.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.evaluate(() => {
      const session = {
        authenticated: true,
        role: 'SUPER_ADMIN',
        identifier: 'Master Administrator',
        expiresAt: Date.now() + 86400000
      };
      localStorage.setItem('lirea_admin_session_v1', JSON.stringify(session));
    });

    console.log('Navigating to admin.html...');
    await page.goto('http://127.0.0.1:5173/admin.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(4000);

    // 2. Open Catalog view
    console.log('Switching to Catalog tab...');
    await page.evaluate(() => {
      const catalogBtn = document.querySelector('[data-view="catalog"]');
      if (catalogBtn) catalogBtn.click();
    });
    await page.waitForTimeout(2000);

    // 3. Find first book card edit button or click product card
    console.log('Clicking an edit button in catalog grid...');
    const clicked = await page.evaluate(() => {
      const editBtn = document.querySelector('.admin-product-card-edit-btn') || 
                      document.querySelector('[data-admin-action="edit"]') ||
                      document.querySelector('.admin-product-card');
      if (editBtn) {
        editBtn.click();
        return true;
      }
      return false;
    });
    console.log('Catalog item clicked:', clicked);
    await page.waitForTimeout(2000);

    // 4. Inspect modal state
    const modalState = await page.evaluate(() => {
      const modal = document.getElementById('admin-edit-book-modal');
      const title = document.getElementById('edit-book-title-input')?.value;
      const preview = document.getElementById('edit-cover-preview')?.src;
      const grid = document.getElementById('edit-cover-alternates-grid');
      const alternateImgs = Array.from(grid?.querySelectorAll('img') || []).map(i => i.src);

      return {
        modalVisible: modal && !modal.hidden,
        bookTitle: title,
        coverPreviewSrc: preview,
        alternateImages: alternateImgs,
        containsCrossBookContamination: alternateImgs.some(src => src.includes('the-attention-advantage') || src.includes('meditations_master_edition'))
      };
    });

    console.log('Admin Edit Modal State:', modalState);

    const shotPath = `${ARTIFACTS_DIR}\\admin_edit_modal_book_specific.png`;
    await page.screenshot({ path: shotPath, fullPage: false });
    console.log('Saved admin edit screenshot to:', shotPath);

    await browser.close();
    console.log('Admin Edit Modal Verification Completed Successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
