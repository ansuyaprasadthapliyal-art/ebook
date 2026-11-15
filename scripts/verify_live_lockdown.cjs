const { chromium } = require('playwright-core');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

async function verify() {
  console.log('Testing live production lockdown at https://lireabooks.me ...');
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();

  // Block heavy media
  await page.route('**/*.{mp4,webm}', route => route.abort());

  await page.goto('https://lireabooks.me/?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Check DOM state
  const state = await page.evaluate(() => {
    const isLockedOut = document.documentElement.classList.contains('lirea-locked-out');
    const mainSite = document.getElementById('main-site');
    const authGate = document.getElementById('google-auth-gate');
    const closeBtn = document.getElementById('lirea-auth-close-btn');

    const mainSiteDisplay = mainSite ? window.getComputedStyle(mainSite).display : null;
    const authGateDisplay = authGate ? window.getComputedStyle(authGate).display : null;
    const closeBtnDisplay = closeBtn ? window.getComputedStyle(closeBtn).display : null;

    return {
      isLockedOut,
      mainSiteDisplay,
      authGateDisplay,
      closeBtnDisplay
    };
  });

  console.log('Live Production Lockdown State:', JSON.stringify(state, null, 2));

  const screenshotPath = path.join(artifactDir, 'live_production_mandatory_lockdown.png');
  await page.screenshot({ path: screenshotPath, fullPage: false });
  console.log('Saved screenshot to:', screenshotPath);

  await browser.close();
}

verify().catch(e => {
  console.error('Verification error:', e);
  process.exit(1);
});
