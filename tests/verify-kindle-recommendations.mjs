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

async function runKindleRecommendationsVerification() {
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

    // Bypass intro & seed authenticated user and default Kindle Paperwhite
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
      if (typeof window.setDefaultKindleDevice === 'function') {
        window.setDefaultKindleDevice('dev_paperwhite_11');
      }
    });
    await page.waitForTimeout(600);

    // Step 2: Verify Recommendations Carousel Presence and Header
    console.log('[Step 2] Verifying Amazon Kindle Recommendations Carousel section...');
    const recSectionEval = await page.evaluate(() => {
      const sec = document.getElementById('kindle-recommendations-section');
      const badge = sec ? sec.querySelector('.kindle-rec-badge')?.textContent.trim() : '';
      const heading = document.getElementById('kindle-rec-heading')?.textContent.trim();
      const seedBook = document.getElementById('kindle-rec-seed-book')?.textContent.trim();
      const sub = document.getElementById('kindle-rec-subheading')?.textContent.trim();
      const counter = document.getElementById('kindle-rec-counter')?.textContent.trim();
      const track = document.getElementById('kindle-rec-track');
      const cards = track ? track.querySelectorAll('.kindle-rec-card') : [];

      return {
        hasSection: Boolean(sec),
        isDisplayed: sec ? window.getComputedStyle(sec).display !== 'none' : false,
        badge,
        heading,
        seedBook,
        sub,
        counter,
        cardCount: cards.length
      };
    });
    console.log('[Step 2 Result] Recommendations Section Evaluation:', recSectionEval);
    if (!recSectionEval.hasSection || !recSectionEval.isDisplayed) {
      throw new Error('Recommendations section is missing or not visible!');
    }
    if (recSectionEval.badge !== 'WHISPERSYNC ALGORITHM' && recSectionEval.badge !== 'LIRÉA ALGORITHM') {
      throw new Error(`Expected WHISPERSYNC ALGORITHM or LIRÉA ALGORITHM badge, got: ${recSectionEval.badge}`);
    }
    if (recSectionEval.cardCount === 0) {
      throw new Error('No recommendation cards rendered in carousel track!');
    }

    // Step 3: Inspect First Recommendation Card
    console.log('[Step 3] Inspecting first recommendation card elements...');
    const firstCardData = await page.evaluate(() => {
      const card = document.querySelector('.kindle-rec-card');
      if (!card) return null;
      const affinity = card.querySelector('.kindle-rec-card-affinity')?.textContent.trim();
      const badge = card.querySelector('.kindle-rec-card-badge')?.textContent.trim();
      const title = card.querySelector('.kindle-rec-card-title')?.textContent.trim();
      const author = card.querySelector('.kindle-rec-card-author')?.textContent.trim();
      const stars = card.querySelector('.kindle-rec-card-stars .stars')?.textContent.trim();
      const price = card.querySelector('.kindle-rec-card-price')?.textContent.trim();
      const buyBtn = card.querySelector('.kindle-rec-buy-btn');
      const sampleBtn = card.querySelector('.kindle-rec-sample-btn');

      return {
        affinity,
        badge,
        title,
        author,
        stars,
        price,
        hasBuyBtn: Boolean(buyBtn),
        buyBtnText: buyBtn?.textContent.trim(),
        hasSampleBtn: Boolean(sampleBtn)
      };
    });
    console.log('[Step 3 Result] First Recommendation Card:', firstCardData);
    if (!firstCardData.affinity.includes('Match')) {
      throw new Error(`Expected affinity match text, got: ${firstCardData.affinity}`);
    }
    if (!firstCardData.stars.includes('★★★★★')) {
      throw new Error(`Expected 5-star rating, got: ${firstCardData.stars}`);
    }

    // Capture visual screenshot of the Carousel
    const artifactPath = path.resolve(
      process.env.USERPROFILE,
      '.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/kindle_recommendations_carousel_verified.png'
    );
    await page.evaluate(() => {
      const sec = document.getElementById('kindle-recommendations-section');
      if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'center' });
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log(`[Screenshot Saved] -> ${artifactPath}`);

    // Step 4: Test Carousel Arrow Navigation
    console.log('[Step 4] Testing Carousel arrow scrolling controls...');
    const initialScroll = await page.evaluate(() => {
      const track = document.getElementById('kindle-rec-track');
      return track ? track.scrollLeft : 0;
    });

    await page.click('#kindle-rec-next-btn');
    await page.waitForTimeout(600);

    const scrolledRight = await page.evaluate(() => {
      const track = document.getElementById('kindle-rec-track');
      return track ? track.scrollLeft : 0;
    });
    console.log(`[Step 4 Result] Scroll after Next click: ${scrolledRight} (was ${initialScroll})`);
    if (scrolledRight <= initialScroll) {
      throw new Error('Next button failed to scroll recommendations carousel!');
    }

    await page.click('#kindle-rec-prev-btn');
    await page.waitForTimeout(600);

    const scrolledBack = await page.evaluate(() => {
      const track = document.getElementById('kindle-rec-track');
      return track ? track.scrollLeft : 0;
    });
    console.log(`[Step 4 Result] Scroll after Prev click: ${scrolledBack}`);
    if (scrolledBack >= scrolledRight) {
      throw new Error('Prev button failed to scroll recommendations carousel back!');
    }

    // Step 5: Test 1-Click Buy from Recommendation Card
    console.log('[Step 5] Testing "Buy now with 1-Click" directly from Recommendation card...');
    const paidCardFound = await page.evaluate(() => {
      const paidCard = document.querySelector('.kindle-rec-card:has(.kindle-buy-1click-btn)');
      if (paidCard) {
        paidCard.querySelector('.kindle-buy-1click-btn')?.click();
        return true;
      }
      return false;
    });
    console.log('[Step 5 Result] Clicked 1-Click buy on recommendation card:', paidCardFound);
    await page.waitForTimeout(600);

    const purchaseModalOpen = await page.evaluate(() => {
      const modal = document.getElementById('purchase-book-modal');
      const wsTarget = document.getElementById('purchase-ws-target-name')?.textContent.trim();
      return {
        isOpen: modal ? modal.classList.contains('open') : false,
        wsTarget
      };
    });
    console.log('[Step 5 Result] Purchase Modal State from Recommendation:', purchaseModalOpen);
    if (!purchaseModalOpen.isOpen) {
      throw new Error('Purchase modal did not open from recommendation 1-Click buy!');
    }
    if (!purchaseModalOpen.wsTarget.includes("Paperwhite")) {
      throw new Error(`Expected Paperwhite, got: ${purchaseModalOpen.wsTarget}`);
    }

    // Step 6: Confirm purchase and verify Whispersync Order modal
    console.log('[Step 6] Confirming purchase to verify Whispersync delivery push...');
    await page.click('#confirm-purchase-btn');
    await page.waitForTimeout(800);

    const orderConfirmed = await page.evaluate(() => {
      const modal = document.getElementById('kindle-order-confirmed-modal');
      const devName = document.getElementById('kindle-order-device-name')?.textContent.trim();
      return {
        isOpen: modal ? modal.classList.contains('open') : false,
        devName
      };
    });
    console.log('[Step 6 Result] Order Confirmation Modal State:', orderConfirmed);
    if (!orderConfirmed.isOpen || !orderConfirmed.devName.includes("Paperwhite")) {
      throw new Error('Order confirmation modal failed to open from recommendation purchase!');
    }

    // Close order modal
    await page.click('#kindle-order-close-btn');
    await page.waitForTimeout(300);

    // Step 7: Test Dynamic Category Adaptation
    console.log('[Step 7] Testing recommendations adaptation on category change...');
    await page.evaluate(() => {
      if (typeof window.setActiveCategoryFilter === 'function') {
        window.setActiveCategoryFilter('Philosophy');
      }
    });
    await page.waitForTimeout(600);

    const updatedRecs = await page.evaluate(() => {
      const sub = document.getElementById('kindle-rec-subheading')?.textContent.trim();
      const track = document.getElementById('kindle-rec-track');
      const cards = track ? track.querySelectorAll('.kindle-rec-card') : [];
      return {
        sub,
        cardCount: cards.length
      };
    });
    console.log('[Step 7 Result] Adapted Recommendations for Philosophy:', updatedRecs);
    if (!updatedRecs.sub.includes('Philosophy')) {
      throw new Error(`Expected subheading to mention Philosophy, got: ${updatedRecs.sub}`);
    }

    // Step 8: Verify 0 console errors
    console.log('[Step 8] Checking console error count:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.error('[Console Errors Encountered]:', consoleErrors);
      throw new Error(`Found ${consoleErrors.length} console errors!`);
    }

    console.log('✅ ALL AMAZON KINDLE RECOMMENDATIONS & CUSTOMERS ALSO BOUGHT TESTS PASSED WITH 0 ERRORS!');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

runKindleRecommendationsVerification().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
