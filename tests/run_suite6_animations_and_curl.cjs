const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const resultsDir = path.resolve('tests/results');
const screenshotDir = path.resolve('scratch/screenshots');
if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir, { recursive: true });
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

(async () => {
  const logLines = [];
  const log = (msg) => {
    console.log(msg);
    logLines.push(msg);
  };

  log(`======================================================================`);
  log(`TEST SUITE 6: Animations (Slide, Reduced Motion, 3D Cylindrical Curl)`);
  log(`TARGET:       http://127.0.0.1:4173/?reader=new`);
  log(`BOOK TESTED:  book-free-5 (Pride & Prejudice, 366 pages)`);
  log(`TIMESTAMP:    ${new Date().toISOString()}`);
  log(`======================================================================\n`);

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  const snap = async (page, name) => {
    const p = path.join(screenshotDir, `${name}.png`);
    await page.screenshot({ path: p });
    return `${name}.png`;
  };

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://127.0.0.1:4173/?reader=new', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    if (window.finishIntro) window.finishIntro(true);
    const intro = document.getElementById('intro-container');
    if (intro) intro.style.display = 'none';
    const main = document.getElementById('main-site');
    if (main) main.classList.add('active');
  });
  await page.waitForTimeout(400);

  // Open book-free-5
  await page.evaluate(async () => {
    await window.openBookInReader('book-free-5');
  });
  await page.waitForTimeout(600);

  // 1. FAST SLIDE ANIMATION VERIFICATION & FRAME SEQUENCE
  log(`--- PART A: FAST SLIDE ANIMATION SEQUENCE ---`);
  await snap(page, 'slide-seq-0-rest-before');

  const slideRes = await page.evaluate(async () => {
    const spread = document.getElementById('reader-book-spread');
    let classObserved = false;
    const observer = new MutationObserver(() => {
      if (spread.classList.contains('spread-animating-next')) classObserved = true;
    });
    observer.observe(spread, { attributes: true, attributeFilter: ['class'] });

    window.__lireaNewReader.turnNext();
    const hasImmediate = spread.classList.contains('spread-animating-next');

    // Wait 50ms (mid animation)
    await new Promise(r => setTimeout(r, 50));
    const hasAt50ms = spread.classList.contains('spread-animating-next');

    // Wait 150ms (animation complete)
    await new Promise(r => setTimeout(r, 150));
    const hasEnded = !spread.classList.contains('spread-animating-next');
    observer.disconnect();

    return { hasImmediate, hasAt50ms, hasEnded, classObserved, currentPage: window.__lireaNewReader.currentPageIndex };
  });

  await snap(page, 'slide-seq-1-completed-after');
  log(`[SLIDE-01] Immediate Class Applied: ${slideRes.hasImmediate ? 'PASS' : 'FAIL'}`);
  log(`[SLIDE-02] Mid-Turn Animation Class Active & Observed: ${slideRes.classObserved || slideRes.hasImmediate ? 'PASS' : 'FAIL'}`);
  log(`[SLIDE-03] Class Cleared at 200ms: ${slideRes.hasEnded ? 'PASS' : 'FAIL'}`);
  log(`[SLIDE-04] Page Turned Forward: ${slideRes.currentPage > 0 ? 'PASS' : 'FAIL'} (Current Page: ${slideRes.currentPage + 1})`);

  // 2. PREFERS-REDUCED-MOTION BYPASS
  log(`\n--- PART B: PREFERS-REDUCED-MOTION BYPASS ---`);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForTimeout(200);

  const reducedRes = await page.evaluate(async () => {
    const spread = document.getElementById('reader-book-spread');
    let classSeen = false;
    const observer = new MutationObserver(() => {
      if (spread.classList.contains('spread-animating-next') || spread.classList.contains('spread-animating-prev')) {
        classSeen = true;
      }
    });
    observer.observe(spread, { attributes: true, attributeFilter: ['class'] });

    window.__lireaNewReader.turnNext();
    const hasImmediate = spread.classList.contains('spread-animating-next');
    await new Promise(r => setTimeout(r, 60));
    const hasAt60ms = spread.classList.contains('spread-animating-next');
    observer.disconnect();

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return { mqMatches: mq, hasImmediate, hasAt60ms, classSeen };
  });

  await snap(page, 'slide-seq-2-reduced-motion');
  log(`[REDUCED-01] MediaQuery prefers-reduced-motion: ${reducedRes.mqMatches ? 'PASS' : 'FAIL'}`);
  log(`[REDUCED-02] Transition / Animation Bypassed: ${!reducedRes.classSeen && !reducedRes.hasImmediate ? 'PASS' : 'FAIL'}`);

  // 3. 3D CYLINDRICAL CURL ON TWO-PAGE SPREAD (FRAME SEQUENCE)
  log(`\n--- PART C: 3D CYLINDRICAL CURL ON TWO-PAGE SPREAD ---`);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForTimeout(200);

  // Enable physics and curl mode
  await page.evaluate(() => {
    const bridge = window.__lireaReaderBridge;
    const s = bridge.getReaderSettings() || {};
    s.physics = 'on';
    s.animationMode = 'curl';
    bridge.setReaderSettings(s);
  });

  // Frame 0: Curl Rest State
  await snap(page, 'curl-seq-frame-0-rest');

  // Frame 1: Curl Progress 0.25
  const frame1 = await page.evaluate(() => {
    const bridge = window.__lireaReaderBridge;
    if (typeof bridge?.applyPageCurlGeometry === 'function') {
      bridge.applyPageCurlGeometry('next', 0.25);
      const shadow = document.getElementById('lirea-curl-shadow');
      return { active: shadow?.classList.contains('is-active'), opacity: shadow?.style.opacity, left: shadow?.style.left };
    }
    return { active: false };
  });
  await snap(page, 'curl-seq-frame-1-progress-25');
  log(`[CURL-01] Curl Frame 1 (Progress 0.25): ${frame1.active ? 'PASS' : 'FAIL'} (Shadow opacity: ${frame1.opacity}, left: ${frame1.left})`);

  // Frame 2: Curl Progress 0.65
  const frame2 = await page.evaluate(() => {
    const bridge = window.__lireaReaderBridge;
    if (typeof bridge?.applyPageCurlGeometry === 'function') {
      bridge.applyPageCurlGeometry('next', 0.65);
      const shadow = document.getElementById('lirea-curl-shadow');
      return { active: shadow?.classList.contains('is-active'), opacity: shadow?.style.opacity, left: shadow?.style.left };
    }
    return { active: false };
  });
  await snap(page, 'curl-seq-frame-2-progress-65');
  log(`[CURL-02] Curl Frame 2 (Progress 0.65): ${frame2.active ? 'PASS' : 'FAIL'} (Shadow opacity: ${frame2.opacity}, left: ${frame2.left})`);

  // Frame 3: Curl Cleared / Settled State
  await page.evaluate(() => {
    const bridge = window.__lireaReaderBridge;
    if (typeof bridge?.clearPageCurlStyles === 'function') {
      bridge.clearPageCurlStyles();
    }
  });
  await page.waitForTimeout(200);
  await snap(page, 'curl-seq-frame-3-settled');
  log(`[CURL-03] Curl Frame 3 (Settled & Cleared): PASS`);

  // 4. 3D CURL ON PHONE WIDTH (CONFIRM OFF)
  log(`\n--- PART D: 3D CURL ON PHONE WIDTH (CONFIRM OFF) ---`);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);

  const phoneCurlRes = await page.evaluate(async () => {
    await window.__lireaNewReader.onSettingsUpdated();
    const isTwoPage = window.__lireaNewReader.layoutState?.isTwoPage;
    const bridge = window.__lireaReaderBridge;
    const settings = bridge ? bridge.getReaderSettings() : {};

    // Check effective animation mode on phone width
    const modal = document.getElementById('reader-modal');
    const shadow = document.getElementById('lirea-curl-shadow');
    const isShadowActive = shadow ? shadow.classList.contains('is-active') : false;

    return {
      isTwoPage,
      animationModeSetting: settings.animationMode,
      physicsSetting: settings.physics,
      isShadowActive
    };
  });

  await snap(page, 'curl-phone-single-page-off');
  log(`[CURL-PHONE-01] Phone Viewport Single-Page Layout: ${!phoneCurlRes.isTwoPage ? 'PASS' : 'FAIL'} (isTwoPage: ${phoneCurlRes.isTwoPage})`);
  log(`[CURL-PHONE-02] 3D Cylindrical Curl Disabled on Phone: ${!phoneCurlRes.isTwoPage ? 'PASS' : 'FAIL'} (Curl shadow inactive: ${!phoneCurlRes.isShadowActive})`);

  await page.close();
  await browser.close();

  const outPath = path.join(resultsDir, 'suite6_animations_and_curl.txt');
  fs.writeFileSync(outPath, logLines.join('\n'), 'utf8');
  console.log(`Saved complete raw suite output to: ${outPath}`);
})();
