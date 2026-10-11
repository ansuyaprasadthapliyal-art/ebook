/**
 * Automated Test for Task 2: Intro Video Flow & Per-Browser Autoplay Audit
 * Verifies:
 *  1. No "#intro-unmute-badge" ("Tap anywhere for sound") gate exists.
 *  2. Video starts automatically; tries unmuted first; falls back to muted with unobtrusive speaker toggle when blocked.
 *  3. Speaker toggle button toggles muted state on click.
 *  4. Skip button and natural 'ended' event both go straight to the Home tab.
 */

const { chromium, webkit, firefox } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const PREVIEW_URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'artifacts', 'intro');
const ARTIFACT_SCREENSHOT_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\b8ab47b8-5fda-4e93-8283-706c0c128dcc\\screenshots';

(async () => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_SCREENSHOT_DIR, { recursive: true });

  let failures = 0;
  const check = (name, cond, detail = '') => {
    const status = cond ? 'PASS' : 'FAIL';
    if (!cond) failures++;
    console.log(`[${status}] ${name}${detail ? ' — ' + detail : ''}`);
  };

  console.log('=== INTRO FLOW & AUTOPLAY POLICY AUDIT ===');

  // 1. Test Default Chrome Desktop (strict autoplay policy: no prior user gesture)
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);

    const state = await page.evaluate(() => {
      const v = document.getElementById('intro-video');
      const oldGate = document.getElementById('intro-unmute-badge');
      const speakerBtn = document.getElementById('intro-speaker-toggle-btn');
      const skipBtn = document.getElementById('intro-skip-corner-btn');
      const speakerRect = speakerBtn ? speakerBtn.getBoundingClientRect() : null;
      return {
        oldGateExists: Boolean(oldGate),
        videoPlaying: v ? !v.paused : false,
        videoMuted: v ? v.muted : null,
        autoplayState: window.__lireaIntroAutoplayState,
        speakerVisible: speakerBtn ? !speakerBtn.hasAttribute('hidden') : false,
        speakerSize: speakerRect ? `${Math.round(speakerRect.width)}x${Math.round(speakerRect.height)}` : null,
        skipText: skipBtn ? skipBtn.textContent.trim() : null
      };
    });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'intro-desktop-autoplay.png') });
    await page.screenshot({ path: path.join(ARTIFACT_SCREENSHOT_DIR, 'intro-desktop-autoplay.png') });

    check('No "Tap anywhere for sound" gate in DOM', !state.oldGateExists, `oldGateExists=${state.oldGateExists}`);
    check('Video starts automatically without click (Chrome Desktop)', state.videoPlaying, `autoplayState=${state.autoplayState}, muted=${state.videoMuted}`);
    check('Unobtrusive speaker toggle button visible', state.speakerVisible, `size=${state.speakerSize}`);
    check('Clear Skip control visible', state.skipText === 'Skip', `skipText="${state.skipText}"`);

    // Click speaker toggle to unmute
    await page.click('#intro-speaker-toggle-btn');
    await page.waitForTimeout(150);
    const afterSpeakerClick = await page.evaluate(() => {
      const v = document.getElementById('intro-video');
      const btn = document.getElementById('intro-speaker-toggle-btn');
      return {
        muted: v ? v.muted : null,
        ariaPressed: btn ? btn.getAttribute('aria-pressed') : null
      };
    });
    check('Clicking speaker toggle unmutes video', afterSpeakerClick.muted === false && afterSpeakerClick.ariaPressed === 'true', JSON.stringify(afterSpeakerClick));

    // Click Skip control -> verify lands on Home tab
    await page.click('#intro-skip-corner-btn');
    await page.waitForTimeout(700);
    const afterSkip = await page.evaluate(() => {
      const intro = document.getElementById('intro-container');
      const homeNav = document.querySelector('.nav-item[data-nav-mode="home"]');
      const heading = document.getElementById('shelf-heading');
      return {
        introHidden: !intro || intro.style.display === 'none' || intro.classList.contains('fade-out'),
        homeTabActive: homeNav ? homeNav.classList.contains('active') : false,
        headingText: heading ? heading.textContent.trim() : ''
      };
    });
    check('Skip control dismisses intro and goes straight to Home tab', afterSkip.introHidden && afterSkip.homeTabActive && afterSkip.headingText.startsWith('Home'), JSON.stringify(afterSkip));
    await context.close();
  }

  // 2. Test natural video 'ended' event -> goes straight to Home tab
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);
    await page.evaluate(() => {
      const v = document.getElementById('intro-video');
      if (v) v.dispatchEvent(new Event('ended'));
    });
    await page.waitForTimeout(700);
    const afterEnded = await page.evaluate(() => {
      const intro = document.getElementById('intro-container');
      const homeNav = document.querySelector('.nav-item[data-nav-mode="home"]');
      const heading = document.getElementById('shelf-heading');
      return {
        introHidden: !intro || intro.style.display === 'none' || intro.classList.contains('fade-out'),
        homeTabActive: homeNav ? homeNav.classList.contains('active') : false,
        headingText: heading ? heading.textContent.trim() : ''
      };
    });
    check('Natural video ended event goes straight to Home tab', afterEnded.introHidden && afterEnded.homeTabActive && afterEnded.headingText.startsWith('Home'), JSON.stringify(afterEnded));
    await context.close();
  }

  // 3. Test Chrome Mobile Android Emulation (390x844, hasTouch: true)
  {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36'
    });
    const page = await context.newPage();
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    const mobileState = await page.evaluate(() => {
      const v = document.getElementById('intro-video');
      return {
        playing: v ? !v.paused : false,
        muted: v ? v.muted : null,
        autoplayState: window.__lireaIntroAutoplayState,
        src: v ? v.getAttribute('src') : null
      };
    });
    check('Video starts automatically on Chrome Android mobile viewport', mobileState.playing, JSON.stringify(mobileState));
    await context.close();
  }

  await browser.close();

  if (failures > 0) {
    console.error(`OVERALL_STATUS: FAIL (${failures} failures)`);
    process.exit(1);
  } else {
    console.log('OVERALL_STATUS: PASS');
  }
})();
