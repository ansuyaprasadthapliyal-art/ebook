const { chromium } = require('playwright-core');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1';

(async () => {
  console.log('🚀 Running Pure Google Auth & Figma Occasion Verification...');
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 }
  });

  // Navigate once
  console.log('Navigating to http://127.0.0.1:5173/ ...');
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForTimeout(1000);

  // Trigger Google Auth Gate
  console.log('Opening Google Auth Gate...');
  await page.evaluate(() => {
    if (typeof window.openGoogleAuthGate === 'function') {
      window.openGoogleAuthGate(true);
    }
  });
  await page.waitForTimeout(800);

  // Audit modal contents
  const results = await page.evaluate(() => {
    const modal = document.getElementById('google-auth-gate');
    if (!modal) return { error: 'Modal not found' };

    const emailInputs = modal.querySelectorAll('input[type="email"]');
    const passwordInputs = modal.querySelectorAll('input[type="password"]');
    const otpBoxes = modal.querySelectorAll('.lirea-otp-box');
    const submitBtn = modal.querySelector('#lirea-auth-submit-btn, .lirea-btn-submit');
    const toggleBtn = modal.querySelector('#lirea-auth-toggle-mode-btn');
    const googleBtn = modal.querySelector('#google-oauth-popup-btn');
    const modalText = modal.innerText || '';

    return {
      isOpen: modal.classList.contains('open') || window.getComputedStyle(modal).display !== 'none',
      emailInputsCount: emailInputs.length,
      passwordInputsCount: passwordInputs.length,
      otpBoxesCount: otpBoxes.length,
      submitBtnExists: !!submitBtn && window.getComputedStyle(submitBtn).display !== 'none',
      toggleBtnExists: !!toggleBtn && window.getComputedStyle(toggleBtn).display !== 'none',
      hasGoogleBtn: !!googleBtn && window.getComputedStyle(googleBtn).display !== 'none',
      googleBtnText: googleBtn ? googleBtn.innerText.trim() : '',
      title: document.getElementById('lirea-auth-title')?.innerText || '',
      subtitle: document.getElementById('lirea-auth-subtitle')?.innerText || '',
      hasOldSignInText: modalText.includes('Sign in to access your library') || modalText.includes("Don't have an account?"),
    };
  });

  console.log('📊 Verification Audit Results:', results);

  // Take Desktop Screenshot
  const desktopShot = `${ARTIFACTS_DIR}\\desktop_pure_google_auth_modal.png`;
  await page.screenshot({ path: desktopShot });
  console.log('📸 Desktop Auth Screenshot saved to:', desktopShot);

  // Resize to Mobile (375x667)
  console.log('Resizing to Mobile viewport (375x667)...');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(600);

  // Take Mobile Screenshot
  const mobileShot = `${ARTIFACTS_DIR}\\mobile_pure_google_auth_modal.png`;
  await page.screenshot({ path: mobileShot });
  console.log('📸 Mobile Auth Screenshot saved to:', mobileShot);

  // Close modal and test Diwali Theme
  console.log('Closing modal and activating Diwali Theme...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => {
    if (typeof window.closeGoogleAuthGate === 'function') window.closeGoogleAuthGate();
    if (typeof window.setLireaOccasionTheme === 'function') window.setLireaOccasionTheme('diwali');
  });
  await page.waitForTimeout(600);

  const diwaliShot = `${ARTIFACTS_DIR}\\desktop_diwali_theme_active.png`;
  await page.screenshot({ path: diwaliShot });
  console.log('📸 Diwali Screenshot saved to:', diwaliShot);

  // Reset to default
  await page.evaluate(() => {
    if (typeof window.setLireaOccasionTheme === 'function') window.setLireaOccasionTheme('default');
  });

  await browser.close();
  console.log('🎉 PURE GOOGLE AUTH VERIFICATION COMPLETE!');
})().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
