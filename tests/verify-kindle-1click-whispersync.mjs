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

async function runKindle1ClickWhispersyncVerification() {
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

    // Skip intro & auth gate
    await page.evaluate(() => {
      const testUser = { name: 'Alex Reader', email: 'alex.reader@gmail.com' };
      try {
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(testUser));
      } catch (e) {}
      if (typeof window.__lireaSyncHostUser === 'function') {
        window.__lireaSyncHostUser(testUser);
      }
      if (window.__lireaGoogleAuth) {
        window.__lireaGoogleAuth.currentUser = testUser;
      }
      if (typeof window.finishIntro === 'function') {
        window.finishIntro(true);
      }
      if (typeof window.dismissGoogleAuthGate === 'function') {
        window.dismissGoogleAuthGate();
      }
    });
    await page.waitForTimeout(500);

    // Step 2: Designate Alex's Kindle Paperwhite as the default target
    console.log('[Step 2] Setting default delivery target to Alex\'s Kindle Paperwhite...');
    await page.evaluate(() => {
      if (typeof window.setDefaultKindleDevice === 'function') {
        window.setDefaultKindleDevice('dev_paperwhite_11');
      }
    });
    await page.waitForTimeout(400);

    const deliverPillText = await page.evaluate(() => {
      return document.getElementById('amazon-deliver-target-label')?.textContent.trim();
    });
    console.log('[Step 2 Result] Topbar Deliver Target:', deliverPillText);
    if (!deliverPillText.includes("Alex's Kindle Paperwhite")) {
      throw new Error(`Deliver pill target not updated, got: ${deliverPillText}`);
    }

    // Step 3: Switch to Kindle Bestsellers (Paid Books)
    console.log('[Step 3] Switching to Kindle Bestsellers tab...');
    await page.click('.amazon-subnav-tab[data-nav-mode="paid"]');
    await page.waitForTimeout(600);

    // Step 4: Find first 1-Click Buy button and inspect
    console.log('[Step 4] Checking "Buy now with 1-Click" buttons on book cards...');
    const buyBtns = await page.$$('.kindle-buy-1click-btn');
    console.log(`[Step 4 Result] Found ${buyBtns.length} 1-Click buy buttons.`);
    if (buyBtns.length === 0) throw new Error('No 1-Click buy buttons found on paid book cards!');

    // Step 5: Click 1-Click Buy on the first book
    console.log('[Step 5] Clicking "Buy now with 1-Click" on first book card...');
    const firstBookTitle = await page.evaluate(() => {
      const card = document.querySelector('.kindle-book-card:has(.kindle-buy-1click-btn)');
      return card ? card.querySelector('.book-title')?.textContent.trim() : '';
    });
    console.log('[Step 5 Target Book]:', firstBookTitle);

    const clickDiagnostics = await page.evaluate(() => {
      const btn = document.querySelector('.kindle-buy-1click-btn');
      if (!btn) return { error: 'btn not found' };
      const card = btn.closest('.book-card');
      const bookId = card?.getAttribute('data-book-id');
      const book = (window.libraryBooks || []).find(b => b.id === bookId);
      btn.click();
      const modal = document.getElementById('purchase-book-modal');
      return {
        bookId,
        hasBook: Boolean(book),
        hasOpenPurchaseModal: typeof window.openPurchaseModal,
        modalOpenAfterClick: modal ? modal.classList.contains('open') : false,
        modalClasses: modal ? Array.from(modal.classList) : []
      };
    });
    console.log('[Step 5 Click Diagnostics]:', clickDiagnostics);
    await page.waitForTimeout(600);

    // Step 6: Verify Purchase Modal & Whispersync Destination
    console.log('[Step 6] Inspecting Purchase Modal with Whispersync delivery destination...');
    const purchaseModalState = await page.evaluate(() => {
      const modal = document.getElementById('purchase-book-modal');
      const wsTarget = document.getElementById('purchase-ws-target-name')?.textContent.trim();
      const confirmBtnText = document.getElementById('confirm-purchase-btn')?.textContent.trim();
      return {
        isOpen: modal && modal.classList.contains('open'),
        wsTarget,
        confirmBtnText
      };
    });
    console.log('[Step 6 Result] Purchase Modal State:', purchaseModalState);
    if (!purchaseModalState.isOpen) throw new Error('Purchase modal did not open on 1-Click buy!');
    if (!purchaseModalState.wsTarget.includes("Alex's Kindle Paperwhite")) {
      throw new Error(`Expected Alex's Kindle Paperwhite in purchase modal, got: ${purchaseModalState.wsTarget}`);
    }

    // Step 7: Confirm 1-Click Purchase & Whispersync Push
    console.log('[Step 7] Confirming 1-Click purchase...');
    await page.click('#confirm-purchase-btn');
    await page.waitForTimeout(800);

    // Step 8: Verify Amazon 1-Click Order Confirmation & Whispersync Push Dialog
    console.log('[Step 8] Checking Kindle 1-Click Order Confirmation & Push Dialog...');
    const orderModalState = await page.evaluate(() => {
      const modal = document.getElementById('kindle-order-confirmed-modal');
      const title = document.getElementById('kindle-order-book-title')?.textContent.trim();
      const device = document.getElementById('kindle-order-device-name')?.textContent.trim();
      const statusText = document.querySelector('.kindle-order-push-status')?.textContent.trim();
      const headerTitle = document.querySelector('.kindle-order-title')?.textContent.trim();
      return {
        isOpen: modal && modal.classList.contains('open') && window.getComputedStyle(modal).display === 'flex',
        title,
        device,
        statusText,
        headerTitle
      };
    });
    console.log('[Step 8 Result] Order Confirmation Modal State:', orderModalState);
    if (!orderModalState.isOpen) throw new Error('Order confirmation modal failed to open!');
    if (!orderModalState.headerTitle.includes('Thank you! Your Kindle eBook has been purchased.')) {
      throw new Error(`Unexpected order modal header title: ${orderModalState.headerTitle}`);
    }
    if (!orderModalState.device.includes("Alex's Kindle Paperwhite")) {
      throw new Error(`Expected Alex's Kindle Paperwhite as wireless push target, got: ${orderModalState.device}`);
    }
    if (!orderModalState.statusText.includes('Wireless download sent to device')) {
      throw new Error(`Expected wireless download sent status, got: ${orderModalState.statusText}`);
    }

    // Save visual evidence screenshot of Order Confirmation Dialog
    const artifactPath = path.resolve(
      process.env.USERPROFILE,
      '.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/kindle_1click_order_confirmed_verified.png'
    );
    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log(`[Screenshot Saved] -> ${artifactPath}`);

    // Step 9: Click "Manage Content & Devices" from Order Modal
    console.log('[Step 9] Clicking "Manage Content & Devices" button in Order Modal...');
    await page.click('#kindle-order-manage-btn');
    await page.waitForTimeout(500);

    const devicesModalOpen = await page.evaluate(() => {
      const orderModal = document.getElementById('kindle-order-confirmed-modal');
      const devModal = document.getElementById('kindle-devices-modal');
      const pwCard = document.querySelector('.kindle-device-card[data-device-id="dev_paperwhite_11"]');
      const lastSync = pwCard ? pwCard.querySelector('.kindle-last-sync-time')?.textContent.trim() : '';
      return {
        orderModalClosed: !orderModal || !orderModal.classList.contains('open'),
        devModalOpen: devModal && devModal.classList.contains('open'),
        lastSync
      };
    });
    console.log('[Step 9 Result] Devices Modal Transition State:', devicesModalOpen);
    if (!devicesModalOpen.orderModalClosed || !devicesModalOpen.devModalOpen) {
      throw new Error('Failed to transition from order confirmation to devices modal!');
    }
    if (!devicesModalOpen.lastSync.includes('Just now')) {
      throw new Error(`Expected Paperwhite to show "Just now" after 1-Click push, got: ${devicesModalOpen.lastSync}`);
    }

    // Close Devices modal with Escape
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Step 10: Test direct dispatchKindleWhispersyncDelivery execution
    console.log('[Step 10] Testing dispatchKindleWhispersyncDelivery direct hook...');
    await page.evaluate(() => {
      if (typeof window.dispatchKindleWhispersyncDelivery === 'function') {
        window.dispatchKindleWhispersyncDelivery(['book-focus-architecture']);
      }
    });
    await page.waitForTimeout(500);

    const secondOrderOpen = await page.evaluate(() => {
      const modal = document.getElementById('kindle-order-confirmed-modal');
      return modal && modal.classList.contains('open');
    });
    console.log('[Step 10 Result] Direct hook opened order modal:', secondOrderOpen);
    if (!secondOrderOpen) throw new Error('dispatchKindleWhispersyncDelivery failed to trigger modal!');

    // Close via close button (✕)
    await page.click('#kindle-order-close-btn');
    await page.waitForTimeout(300);

    // Step 11: Verify 0 console errors
    console.log('[Step 11] Checking console error count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Encountered]:', consoleErrors);
      throw new Error(`Found ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE 1-CLICK PURCHASE & WHISPERSYNC PUSH TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindle1ClickWhispersyncVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
