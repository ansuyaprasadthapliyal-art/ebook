import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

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

async function runRedesignVerification() {
  const server = createStaticServer();
  await new Promise(resolve => server.listen(0, resolve));
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`Test server listening on ${baseUrl}`);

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

  try {
    console.log('1. Loading application...');
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    // Bypass intro and dismiss auth gate
    await page.evaluate(() => {
      const testUser = { name: 'Admin Reader', email: 'admin.reader@gmail.com' };
      try {
        localStorage.setItem('lirea_google_user_v1', JSON.stringify(testUser));
      } catch (e) {}
      if (typeof window.__lireaSyncHostUser === 'function') {
        window.__lireaSyncHostUser(testUser);
      }
      if (window.__lireaGoogleAuth) {
        window.__lireaGoogleAuth.currentUser = testUser;
      }
      if (typeof window.finishIntro === 'function') window.finishIntro(false);
      if (typeof window.dismissGoogleAuthGate === 'function') window.dismissGoogleAuthGate();
    });
    await page.waitForTimeout(1000);

    // 1. Verify Top Navigation Bar with Centered Logo & Links
    console.log('2. Verifying Top Navigation Bar & Centered Logo...');
    const topnavCheck = await page.evaluate(() => {
      const topbar = document.querySelector('.topbar.lirea-redesigned-topbar');
      const centeredLogo = document.getElementById('topbar-centered-brand');
      const homeBtn = document.getElementById('topnav-home-btn');
      const shopBtn = document.getElementById('topnav-shop-btn');
      const adminBtn = document.getElementById('topnav-admin-btn');
      const myAccountBtn = document.getElementById('google-topbar-btn');

      const logoRect = centeredLogo ? centeredLogo.getBoundingClientRect() : null;
      const topbarRect = topbar ? topbar.getBoundingClientRect() : null;
      const isCentered = Boolean(
        logoRect &&
        topbarRect &&
        Math.abs((logoRect.left + logoRect.width / 2) - (topbarRect.left + topbarRect.width / 2)) < 150
      );

      return {
        hasTopbar: Boolean(topbar),
        hasCenteredLogo: Boolean(centeredLogo),
        isCentered,
        hasHomeLink: Boolean(homeBtn),
        hasShopLink: Boolean(shopBtn),
        hasAdminLink: Boolean(adminBtn),
        hasMyAccountLink: Boolean(myAccountBtn),
        homeText: homeBtn ? homeBtn.textContent.trim() : '',
        shopText: shopBtn ? shopBtn.textContent.trim() : '',
        adminText: adminBtn ? adminBtn.textContent.trim() : '',
        myAccountText: myAccountBtn ? myAccountBtn.textContent.trim() : ''
      };
    });
    console.log('Topnav Verification Result:', topnavCheck);

    // 2. Verify Hero Banner Carousel (4 slides)
    console.log('3. Verifying 4-Slide Hero Banner Carousel...');
    const heroCheck = await page.evaluate(() => {
      const section = document.getElementById('lirea-hero-carousel-section');
      const track = document.getElementById('lirea-hero-carousel-track');
      const slides = Array.from(document.querySelectorAll('.hero-carousel-slide'));
      const dots = Array.from(document.querySelectorAll('.hero-dot'));
      const prevBtn = document.getElementById('hero-carousel-prev-btn');
      const nextBtn = document.getElementById('hero-carousel-next-btn');

      return {
        hasSection: Boolean(section),
        hasTrack: Boolean(track),
        slideCount: slides.length,
        dotCount: dots.length,
        hasPrevBtn: Boolean(prevBtn),
        hasNextBtn: Boolean(nextBtn),
        titles: slides.map(s => {
          const h2 = s.querySelector('.hero-slide-title');
          return h2 ? h2.textContent.trim() : '';
        })
      };
    });
    console.log('Hero Carousel Verification Result:', heroCheck);

    // Test carousel next arrow click
    await page.click('#hero-carousel-next-btn');
    await page.waitForTimeout(400);

    // 3. Verify Books in Rows of Four on Desktop
    console.log('4. Verifying Books Arranged in Rows of Four (4 Columns)...');
    const gridCheck = await page.evaluate(() => {
      const grid = document.getElementById('paid-books-grid') || document.querySelector('.bookshelf-grid');
      const style = grid ? window.getComputedStyle(grid) : null;
      const columns = style ? style.gridTemplateColumns.split(' ') : [];
      return {
        hasGrid: Boolean(grid),
        columnCount: columns.length,
        gridTemplateColumns: style ? style.gridTemplateColumns : ''
      };
    });
    console.log('4-Column Bookshelf Grid Check:', gridCheck);

    // 4. Verify Admin Dashboard & Table
    console.log('5. Verifying Admin Dashboard & Table...');
    await page.click('#topnav-admin-btn');
    await page.waitForTimeout(600);

    const adminCheck = await page.evaluate(() => {
      const adminSection = document.getElementById('admin-dashboard-section');
      const isVisible = adminSection && window.getComputedStyle(adminSection).display !== 'none';
      const rows = document.querySelectorAll('#admin-table-tbody tr');
      const firstRow = rows[0];
      const titleInput = firstRow ? firstRow.querySelector('.admin-title-input') : null;
      const priceInput = firstRow ? firstRow.querySelector('.admin-price-input') : null;
      const saveBtn = firstRow ? firstRow.querySelector('[data-admin-action="save"]') : null;

      return {
        isAdminVisible: isVisible,
        rowCount: rows.length,
        hasTitleInput: Boolean(titleInput),
        firstBookTitle: titleInput ? titleInput.value : '',
        firstBookPrice: priceInput ? priceInput.value : '',
        hasSaveBtn: Boolean(saveBtn)
      };
    });
    console.log('Admin Dashboard Verification Result:', adminCheck);

    // 5. Test Live Title & Price Editing in Admin Table
    console.log('6. Testing Live Title & Price Edit & Save...');
    const editResult = await page.evaluate(() => {
      const firstRow = document.querySelector('#admin-table-tbody tr');
      if (!firstRow) return { success: false, reason: 'No rows' };

      const bookId = firstRow.getAttribute('data-book-id');
      const titleInput = firstRow.querySelector('.admin-title-input');
      const priceInput = firstRow.querySelector('.admin-price-input');
      const saveBtn = firstRow.querySelector('[data-admin-action="save"]');

      titleInput.value = 'Think and Grow Rich (Master Collector 2026 Edition)';
      priceInput.value = '$14.99';
      saveBtn.click();

      // Check localStorage persistence
      const overridesRaw = localStorage.getItem('lirea_book_overrides_v1');
      const overrides = overridesRaw ? JSON.parse(overridesRaw) : {};
      const saved = overrides[bookId];

      return {
        success: Boolean(saved && saved.title.includes('2026 Edition') && saved.price === '$14.99'),
        savedTitle: saved ? saved.title : '',
        savedPrice: saved ? saved.price : ''
      };
    });
    console.log('Edit & Save Result:', editResult);

    // 6. Return to Home Storefront and verify updated book
    console.log('7. Returning to Home and verifying updated title...');
    await page.click('#admin-return-store-btn');
    await page.waitForTimeout(600);

    const storefrontUpdatedCheck = await page.evaluate(() => {
      const card = document.querySelector('.book-card[data-book-id="book-paid-1"]');
      const titleEl = card ? card.querySelector('.book-title, .cover-center-title, h3, h4') : null;
      return {
        cardFound: Boolean(card),
        cardTitle: titleEl ? titleEl.textContent : ''
      };
    });
    console.log('Storefront Updated Book Check:', storefrontUpdatedCheck);

    // Take screenshot of redesigned homepage
    const artifactDir = path.resolve('C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1');
    const homepageScreenshot = path.join(artifactDir, 'lirea_homepage_redesign_verified.png');
    await page.screenshot({ path: homepageScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${homepageScreenshot}`);

    // Take screenshot of admin dashboard
    await page.click('#topnav-admin-btn');
    await page.waitForTimeout(500);
    const adminScreenshot = path.join(artifactDir, 'lirea_admin_dashboard_verified.png');
    await page.screenshot({ path: adminScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${adminScreenshot}`);

    console.log('Total Console Errors:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.log('Console Errors:', consoleErrors);
    }

    const allPassed =
      topnavCheck.hasTopbar &&
      topnavCheck.hasCenteredLogo &&
      topnavCheck.hasHomeLink &&
      topnavCheck.hasShopLink &&
      topnavCheck.hasAdminLink &&
      heroCheck.slideCount === 4 &&
      heroCheck.dotCount === 4 &&
      gridCheck.columnCount === 4 &&
      adminCheck.isAdminVisible &&
      adminCheck.rowCount > 0 &&
      editResult.success &&
      consoleErrors.length === 0;

    console.log('\n======================================');
    console.log('VERDICT:', allPassed ? 'PASS' : 'FAIL');
    console.log('======================================');

    await browser.close();
    server.close();
    process.exit(allPassed ? 0 : 1);
  } catch (err) {
    console.error('Test execution failed:', err);
    if (browser) await browser.close();
    server.close();
    process.exit(1);
  }
}

runRedesignVerification();
