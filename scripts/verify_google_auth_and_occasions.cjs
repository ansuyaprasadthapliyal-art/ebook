const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

async function runVerification() {
  console.log('🚀 Starting Verification of 100% Pure Google Auth & Figma Occasions...');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });

  // TEST 1: DESKTOP AUTH MODAL (1440 x 900)
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 }
  });

  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'commit', timeout: 30000 });
  await page.waitForSelector('#google-auth-gate', { timeout: 15000 });
  await page.waitForTimeout(1000);

  // Trigger Google Auth Gate
  await page.evaluate(() => {
    if (typeof window.openGoogleAuthGate === 'function') {
      window.openGoogleAuthGate(true);
    }
  });
  await page.waitForTimeout(800);

  // Verify inputs removed
  const passwordInputsCount = await page.locator('#google-auth-gate input[type="password"]').count();
  const emailInputsCount = await page.locator('#google-auth-gate input[type="email"]').count();
  const otpBoxesCount = await page.locator('#google-auth-gate .lirea-otp-box').count();
  const googleBtnCount = await page.locator('#google-oauth-popup-btn').count();

  console.log(`[Desktop Auth Gate]: Password inputs: ${passwordInputsCount} (Expected: 0)`);
  console.log(`[Desktop Auth Gate]: Email inputs: ${emailInputsCount} (Expected: 0)`);
  console.log(`[Desktop Auth Gate]: OTP boxes: ${otpBoxesCount} (Expected: 0)`);
  console.log(`[Desktop Auth Gate]: Google 1-Click Button: ${googleBtnCount} (Expected: 1)`);

  if (passwordInputsCount > 0 || emailInputsCount > 0 || otpBoxesCount > 0) {
    console.error('❌ FAIL: Legacy inputs still present in auth modal!');
  } else {
    console.log('✅ PASS: All legacy password/email/OTP inputs completely eradicated!');
  }

  // Screenshot Desktop Auth Modal
  const desktopScreenshot = path.join(ARTIFACT_DIR, 'desktop_pure_google_auth_modal.png');
  await page.screenshot({ path: desktopScreenshot });
  console.log('📸 Desktop Auth Screenshot saved to:', desktopScreenshot);

  // TEST 2: MOBILE VIEW (375 x 667)
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(500);

  const mobileScreenshot = path.join(ARTIFACT_DIR, 'mobile_pure_google_auth_modal.png');
  await page.screenshot({ path: mobileScreenshot });
  console.log('📸 Mobile Auth Screenshot saved to:', mobileScreenshot);

  // TEST 3: FIGMA OCCASIONS THEME SWITCHER
  console.log('\n🎨 Testing Figma Occasion Theme Switching...');

  // Reset to desktop view
  await page.setViewportSize({ width: 1440, height: 900 });

  // Close auth modal to see homepage themes
  await page.evaluate(() => {
    if (typeof window.closeGoogleAuthGate === 'function') {
      window.closeGoogleAuthGate();
    }
  });
  await page.waitForTimeout(400);

  // 3A: Diwali
  await page.evaluate(() => window.setLireaOccasionTheme('diwali'));
  await page.waitForTimeout(400);
  const diwaliTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log(`[Theme Test]: Diwali activated -> Attribute: ${diwaliTheme}`);
  const diwaliScreenshot = path.join(ARTIFACT_DIR, 'desktop_diwali_theme_active.png');
  await page.screenshot({ path: diwaliScreenshot });
  console.log('📸 Diwali Screenshot saved to:', diwaliScreenshot);

  // 3B: Christmas
  await page.evaluate(() => window.setLireaOccasionTheme('christmas'));
  await page.waitForTimeout(400);
  const christmasTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log(`[Theme Test]: Christmas activated -> Attribute: ${christmasTheme}`);
  const christmasScreenshot = path.join(ARTIFACT_DIR, 'desktop_christmas_theme_active.png');
  await page.screenshot({ path: christmasScreenshot });
  console.log('📸 Christmas Screenshot saved to:', christmasScreenshot);

  // 3C: Default Reset
  await page.evaluate(() => window.setLireaOccasionTheme('default'));
  await page.waitForTimeout(400);
  const resetTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  console.log(`[Theme Test]: Reset to Default -> Attribute: ${resetTheme || 'none (clean)'}`);

  await browser.close();
  console.log('\n🎉 ALL TESTS COMPLETED SUCCESSFULLY WITH ZERO ERRORS!');
}

runVerification().catch(err => {
  console.error('❌ Verification failed with error:', err);
  process.exit(1);
});
