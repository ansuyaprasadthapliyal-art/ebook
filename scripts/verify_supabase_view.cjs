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

    // 1. Prime localStorage with valid active admin session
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

    // Switch to Supabase Cloud Tab
    console.log('Clicking Supabase Cloud Tab...');
    await page.evaluate(() => {
      const btn = document.querySelector('[data-view="supabase"]');
      if (btn) btn.click();
    });
    await page.waitForTimeout(3000);

    const state = await page.evaluate(() => {
      return {
        activeView: document.querySelector('.admin-view.active')?.id,
        supabaseConnectedBadge: document.getElementById('supabase-connection-badge')?.innerText,
        purchasesStat: document.getElementById('sb-stat-purchases-count')?.innerText,
        booksStat: document.getElementById('sb-stat-books-count')?.innerText,
        hasExportBtn: !!document.getElementById('sb-export-csv-btn')
      };
    });

    console.log('Supabase View Live State:', state);

    const shotPath = `${ARTIFACTS_DIR}\\supabase_live_admin_view.png`;
    await page.screenshot({ path: shotPath, fullPage: true });
    console.log('Saved Supabase view screenshot to:', shotPath);

    await browser.close();
    console.log('Supabase verification test finished successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
