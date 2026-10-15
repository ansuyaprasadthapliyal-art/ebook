import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve('dist');

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4'
};

function createStaticServer() {
  return http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(distDir, reqPath.replace(/^\//, ''));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.writeHead(200, {
        'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
    }
  });
}

async function runKindleDevicesVerification() {
  const server = createStaticServer();
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`[Test] Server listening at ${baseUrl}`);

  let browser;
  for (const ch of ['msedge', 'chrome', undefined]) {
    try {
      browser = await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
      break;
    } catch (e) {}
  }
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('razorpay') && !text.includes('favicon')) {
        consoleErrors.push(text);
      }
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  try {
    console.log('[Step 1] Navigating to Kindle Storefront...');
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Skip intro if present
    await page.evaluate(() => {
      if (typeof window.finishIntro === 'function') {
        window.finishIntro(true);
      }
      if (typeof window.dismissGoogleAuthGate === 'function') {
        window.dismissGoogleAuthGate();
      }
    });
    await page.waitForTimeout(500);

    // Step 2: Verify Topbar Deliver to Pill
    console.log('[Step 2] Checking Amazon Topbar "Deliver to" Pill...');
    const deliverPill = await page.$('#amazon-deliver-pill');
    if (!deliverPill) throw new Error('#amazon-deliver-pill element not found!');

    const targetLabelText = await page.evaluate(() => {
      const el = document.getElementById('amazon-deliver-target-label');
      return el ? el.textContent.trim() : '';
    });
    console.log('[Step 2 Result] Initial Topbar Deliver Target:', targetLabelText);
    if (!targetLabelText.includes('Kindle Cloud Reader') && !targetLabelText.includes('Liréa Cloud Reader')) {
      throw new Error(`Expected Kindle Cloud Reader or Liréa Cloud Reader in deliver pill, got: ${targetLabelText}`);
    }

    // Step 3: Open Modal by clicking Deliver Pill
    console.log('[Step 3] Clicking Deliver Pill to open Kindle Devices Modal...');
    await page.evaluate(() => {
      const pill = document.getElementById('amazon-deliver-pill');
      if (pill) pill.click();
    });
    await page.waitForTimeout(400);

    const isModalOpen = await page.evaluate(() => {
      const modal = document.getElementById('kindle-devices-modal');
      return modal && modal.classList.contains('open') && window.getComputedStyle(modal).display === 'flex';
    });
    console.log('[Step 3 Result] Modal is open & display is flex:', isModalOpen);
    if (!isModalOpen) throw new Error('Kindle Devices Modal failed to open on pill click!');

    // Step 4: Verify Dialog Header & Status Strip
    console.log('[Step 4] Checking dialog title & Whispersync status strip...');
    const dialogDetails = await page.evaluate(() => {
      const title = document.querySelector('.kindle-devices-title')?.textContent.trim();
      const statusText = document.querySelector('.kindle-devices-status-text strong')?.textContent.trim();
      const defaultBannerName = document.getElementById('kindle-modal-default-device-name')?.textContent.trim();
      const deviceCards = document.querySelectorAll('.kindle-device-card');
      return {
        title,
        statusText,
        defaultBannerName,
        deviceCount: deviceCards.length
      };
    });
    console.log('[Step 4 Result] Dialog Details:', dialogDetails);
    if (!dialogDetails.title.includes('Manage Your Content and Devices')) {
      throw new Error(`Unexpected title: ${dialogDetails.title}`);
    }
    if (dialogDetails.deviceCount < 4) {
      throw new Error(`Expected at least 4 default devices, found: ${dialogDetails.deviceCount}`);
    }

    // Take screenshot of Devices Modal
    const artifactPath = path.resolve(
      process.env.USERPROFILE,
      '.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/kindle_devices_modal_verified.png'
    );
    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log(`[Screenshot Saved] -> ${artifactPath}`);

    // Step 5: Switch Default Delivery Target to Paperwhite
    console.log('[Step 5] Clicking "Set as Default Delivery" on Alex\'s Kindle Paperwhite...');
    const switched = await page.evaluate(() => {
      const pwBtn = document.querySelector('.kindle-device-card[data-device-id="dev_paperwhite_11"] [data-set-default]');
      if (!pwBtn) return false;
      pwBtn.click();
      return true;
    });
    if (!switched) throw new Error('Could not find Set as Default button for Paperwhite!');
    await page.waitForTimeout(400);

    // Verify Paperwhite is now marked as default
    const pwDefaultState = await page.evaluate(() => {
      const pwCard = document.querySelector('.kindle-device-card[data-device-id="dev_paperwhite_11"]');
      const isCardDefault = pwCard && pwCard.classList.contains('is-default');
      const defaultBadge = pwCard ? pwCard.querySelector('.kindle-badge-default') : null;
      const modalBannerName = document.getElementById('kindle-modal-default-device-name')?.textContent.trim();
      const topbarPillLabel = document.getElementById('amazon-deliver-target-label')?.textContent.trim();
      return {
        isCardDefault,
        hasDefaultBadge: Boolean(defaultBadge),
        modalBannerName,
        topbarPillLabel
      };
    });
    console.log('[Step 5 Result] Paperwhite default state:', pwDefaultState);
    if (!pwDefaultState.isCardDefault || !pwDefaultState.hasDefaultBadge) {
      throw new Error('Paperwhite card did not update to default state!');
    }
    if (!pwDefaultState.topbarPillLabel.includes("Paperwhite")) {
      throw new Error(`Topbar pill label not updated to Paperwhite: ${pwDefaultState.topbarPillLabel}`);
    }

    // Step 6: Test Whispersync Sync Pulse
    console.log('[Step 6] Testing Whispersync sync pulse on device...');
    await page.evaluate(() => {
      const syncBtn = document.querySelector('.kindle-device-card[data-device-id="dev_paperwhite_11"] [data-sync-device]');
      if (syncBtn) syncBtn.click();
    });
    await page.waitForTimeout(800);

    const syncResult = await page.evaluate(() => {
      const pwCard = document.querySelector('.kindle-device-card[data-device-id="dev_paperwhite_11"]');
      const lastSyncEl = pwCard ? pwCard.querySelector('.kindle-last-sync-time') : null;
      return lastSyncEl ? lastSyncEl.textContent.trim() : '';
    });
    console.log('[Step 6 Result] Paperwhite last sync time:', syncResult);
    if (!syncResult.includes('Just now')) {
      throw new Error(`Expected "Just now" for last synced time, got: ${syncResult}`);
    }

    // Step 7: Test Registering a New Device
    console.log('[Step 7] Testing "+ Register New Device" form...');
    await page.click('#kindle-open-add-device-btn');
    await page.waitForTimeout(300);

    const drawerVisible = await page.evaluate(() => {
      const d = document.getElementById('kindle-add-device-drawer');
      return d && d.style.display !== 'none';
    });
    console.log('[Step 7 Result] Add device drawer visible:', drawerVisible);
    if (!drawerVisible) throw new Error('Add device drawer did not show on open button click!');

    await page.fill('#kindle-new-device-name', "Traveler's Kindle Scribe");
    await page.selectOption('#kindle-new-device-type', 'scribe');
    await page.fill('#kindle-new-device-email-prefix', 'traveler_scribe');
    await page.click('#kindle-submit-new-device-btn');
    await page.waitForTimeout(400);

    const newDeviceState = await page.evaluate(() => {
      const count = document.querySelectorAll('.kindle-device-card').length;
      const countBadge = document.getElementById('kindle-devices-count')?.textContent.trim();
      const allText = document.getElementById('kindle-devices-cards-container')?.textContent || '';
      return {
        count,
        countBadge,
        hasScribe: allText.includes("Traveler's Kindle Scribe"),
        hasEmail: allText.includes('traveler_scribe@lirea.com') || allText.includes('traveler_scribe@kindle.com')
      };
    });
    console.log('[Step 7 Result] New Device State:', newDeviceState);
    if (!newDeviceState.hasScribe || !newDeviceState.hasEmail) {
      throw new Error('New Scribe device not rendered in devices list!');
    }
    if (newDeviceState.count !== 5) {
      throw new Error(`Expected 5 devices after registration, found: ${newDeviceState.count}`);
    }

    // Step 8: Test Closing Dialog & Re-opening via Subnav
    console.log('[Step 8] Testing Dialog Close via ✕ button...');
    await page.click('#kindle-devices-close-btn');
    await page.waitForTimeout(300);

    const isClosed = await page.evaluate(() => {
      const modal = document.getElementById('kindle-devices-modal');
      return !modal || !modal.classList.contains('open') || modal.style.display === 'none';
    });
    console.log('[Step 8 Result] Modal closed:', isClosed);
    if (!isClosed) throw new Error('Modal failed to close on ✕ button click!');

    // Re-open via subnav tab
    console.log('[Step 9] Re-opening via Amazon Subnav "Manage Devices" button...');
    await page.evaluate(() => {
      const btn = document.getElementById('amazon-subnav-devices-btn');
      if (btn) btn.click();
    });
    await page.waitForTimeout(300);

    const reopened = await page.evaluate(() => {
      const modal = document.getElementById('kindle-devices-modal');
      return modal && modal.classList.contains('open');
    });
    console.log('[Step 9 Result] Modal re-opened via Subnav:', reopened);
    if (!reopened) throw new Error('Failed to re-open modal via #amazon-subnav-devices-btn!');

    // Close via Escape key
    console.log('[Step 10] Testing closing modal via Escape hotkey...');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    const closedViaEsc = await page.evaluate(() => {
      const modal = document.getElementById('kindle-devices-modal');
      return !modal || !modal.classList.contains('open');
    });
    console.log('[Step 10 Result] Modal closed via Escape key:', closedViaEsc);
    if (!closedViaEsc) throw new Error('Modal failed to close on Escape key!');

    // Step 11: Verify 0 console errors
    console.log('[Step 11] Checking console error count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Encountered]:', consoleErrors);
      throw new Error(`Found ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE MULTI-DEVICE WHISPERSYNC TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleDevicesVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
