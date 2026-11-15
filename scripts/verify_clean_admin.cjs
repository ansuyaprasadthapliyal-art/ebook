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

    // 1. Prime localStorage with valid active admin session to bypass auth gate
    await page.goto('http://127.0.0.1:5173/profile.html', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.evaluate(() => {
      const session = {
        authenticated: true,
        role: 'SUPER_ADMIN',
        identifier: 'Master Administrator',
        expiresAt: Date.now() + 86400000
      };
      localStorage.setItem('lirea_admin_session_v1', JSON.stringify(session));
    });

    console.log('Session injected, navigating to admin.html...');
    await page.goto('http://127.0.0.1:5173/admin.html', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);

    const state = await page.evaluate(() => {
      return {
        title: document.title,
        hasLiveOrdersTable: !!document.getElementById('admin-live-orders-tbody'),
        hasQuickPriceManager: document.body.innerText.includes('Quick Book Pricing'),
        hasDynamicClock: !!document.getElementById('admin-live-timestamp'),
        viewsCount: document.querySelectorAll('.admin-view').length
      };
    });

    console.log('Admin Live State:', state);

    const shotPath = `${ARTIFACTS_DIR}\\clean_admin_dashboard_desktop.png`;
    await page.screenshot({ path: shotPath, fullPage: true });
    console.log('Saved admin desktop screenshot to:', shotPath);

    await browser.close();
    console.log('Admin test completed successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
