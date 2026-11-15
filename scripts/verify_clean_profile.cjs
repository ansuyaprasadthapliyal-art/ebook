const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    // Test iPhone 15 mobile viewport
    const context = await browser.newContext({
      viewport: { width: 393, height: 852 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();

    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    console.log('Navigating to http://127.0.0.1:5173/profile.html ...');
    await page.goto('http://127.0.0.1:5173/profile.html', { waitUntil: 'networkidle', timeout: 30000 });

    const state = await page.evaluate(() => {
      return {
        title: document.title,
        heading: document.getElementById('profile-welcome-title')?.textContent,
        userName: document.getElementById('profile-card-user-name')?.textContent,
        tabCount: document.querySelectorAll('.profile-p-tab').length,
        bookCards: document.querySelectorAll('.profile-book-item').length,
        hasWhispersync: document.body.innerText.includes('Cloud Whispersync Active'),
        hasLogout: !!document.getElementById('profile-quick-logout-btn')
      };
    });

    console.log('Profile Live State:', state);
    console.log('Console Errors:', errors.length);
    if (errors.length > 0) console.log('Errors:', errors);

    const shotPath = `${ARTIFACTS_DIR}\\clean_profile_dashboard_mobile.png`;
    await page.screenshot({ path: shotPath, fullPage: true });
    console.log('Saved screenshot to:', shotPath);

    // Test Desktop view
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });
    const desktopPage = await desktopContext.newPage();
    await desktopPage.goto('http://127.0.0.1:5173/profile.html', { waitUntil: 'networkidle', timeout: 30000 });
    const desktopShotPath = `${ARTIFACTS_DIR}\\clean_profile_dashboard_desktop.png`;
    await desktopPage.screenshot({ path: desktopShotPath, fullPage: true });
    console.log('Saved desktop screenshot to:', desktopShotPath);

    await browser.close();
    console.log('Verification finished successfully!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
