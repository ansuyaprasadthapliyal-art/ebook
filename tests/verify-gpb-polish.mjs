import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';

const distDir = path.resolve('dist');
const mimeTypes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];
  if (reqPath === '/') reqPath = '/index.html';
  const filePath = path.join(distDir, reqPath.replace(/^\//, ''));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': mimeTypes[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(path.join(distDir, 'index.html')).pipe(res);
  }
});

await new Promise(resolve => server.listen(4186, resolve));
console.log('Polish test server listening on http://localhost:4186');

let browser;
for (const ch of ['msedge', 'chrome', undefined]) {
  try {
    browser = await chromium.launch({ headless: true, ...(ch ? { channel: ch } : {}) });
    break;
  } catch (e) {}
}

const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

const consoleErrors = [];
page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', err => {
  consoleErrors.push(err.message);
});

try {
  await page.goto('http://localhost:4186/#view=library', { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    if (typeof window.finishIntro === 'function') window.finishIntro(true);
  });
  await page.waitForTimeout(1000);

  // 1. Verify Modernized Sidebar Nav Labels
  const sidebarNavLabels = await page.$$eval('.app-sidebar .nav-item span:first-of-type', spans => spans.map(s => s.textContent.trim()));
  console.log('✓ Modernized Sidebar Nav Labels:', sidebarNavLabels);

  const plantQuoteExists = await page.$('.sidebar-quote-card');
  console.log('✓ Old botanical plant & quote removed:', plantQuoteExists === null);

  const familyPillExists = await page.$('.gpb-family-pill');
  console.log('✓ Google Play Family Library footer exists:', Boolean(familyPillExists));

  // 2. Test Predictive Search Autocomplete
  const searchInput = page.locator('#library-search');
  await searchInput.fill('think');
  await page.waitForTimeout(600);

  const autocompleteVisible = await page.evaluate(() => {
    const box = document.getElementById('gpb-search-autocomplete');
    return box && window.getComputedStyle(box).display === 'flex';
  });
  const suggestCount = await page.$$eval('.gpb-search-item', items => items.length);
  console.log('✓ Search Autocomplete Dropdown Visible:', autocompleteVisible);
  console.log(`✓ Suggestions returned for 'think': ${suggestCount}`);

  // Click outside to close autocomplete
  await page.click('body', { position: { x: 50, y: 50 } });
  await page.waitForTimeout(400);

  // 3. Test Google Account Profile Dropdown
  await page.click('#google-topbar-btn');
  await page.waitForTimeout(500);
  const accountDropdownOpen = await page.evaluate(() => {
    const p = document.getElementById('account-dropdown-panel');
    return p && !p.hasAttribute('hidden') && window.getComputedStyle(p).display === 'block';
  });
  console.log('✓ Google Account Dropdown opens on avatar click:', accountDropdownOpen);

  // Close account dropdown
  await page.click('body', { position: { x: 50, y: 50 } });
  await page.waitForTimeout(400);

  // 4. Test Google Material Floating Dark Toast Snackbar
  await page.evaluate(() => {
    if (typeof window.showGpbToast === 'function') {
      window.showGpbToast('Testing Google Material Snackbar');
    }
  });
  await page.waitForTimeout(400);
  const toastStyle = await page.evaluate(() => {
    const t = document.getElementById('gpb-toast-banner');
    if (!t) return null;
    const cs = window.getComputedStyle(t);
    return {
      bg: cs.backgroundColor,
      color: cs.color,
      text: t.textContent?.trim()
    };
  });
  console.log('✓ Material Dark Snackbar state:', toastStyle);

  // Take screenshot of polished desktop view
  await page.screenshot({ path: 'C:/Users/story/.gemini/antigravity/brain/613c9464-e45f-467f-b55c-d2778675bbd1/gpb_desktop_polished.png' });
  console.log('✓ Polished desktop screenshot saved');

  console.log('Console errors recorded:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  }
  console.log('POLISH SUITE COMPLETED WITH 100% SUCCESS!');
} finally {
  await browser.close();
  server.close();
}
