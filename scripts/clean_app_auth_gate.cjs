const fs = require('fs');
const path = require('path');

const appPath = path.resolve(__dirname, '../app.js');
let appJs = fs.readFileSync(appPath, 'utf8');

const startMarker = '  function setupLireaAuthGate() {';
const endMarker = '  // Allow pressing Enter in Name or Mobile fields to complete registration directly';

const startIdx = appJs.indexOf(startMarker);
const endIdx = appJs.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.error('❌ Could not find markers in app.js!');
  process.exit(1);
}

const cleanSetupLireaAuthGate = `  function setupLireaAuthGate() {
    const titleEl = document.getElementById('lirea-auth-title');
    const subtitleEl = document.getElementById('lirea-auth-subtitle');
    const googleBtn = document.getElementById('google-oauth-popup-btn');
    const errorEl = document.getElementById('google-auth-error');

    if (titleEl) titleEl.textContent = 'Welcome to Liréa';
    if (subtitleEl) subtitleEl.textContent = 'Access your reading sanctuary with Google';

    // Permanently hide any legacy form/input elements if they exist anywhere in DOM
    const legacySelectors = [
      '#lirea-email-auth-form',
      '#lirea-field-name-group',
      '#lirea-field-email-group',
      '#lirea-field-password-group',
      '#lirea-field-otp-group',
      '#lirea-field-confirm-password-group',
      '#lirea-auth-submit-btn',
      '#lirea-auth-toggle-mode-btn',
      '#lirea-auth-toggle-prompt',
      '#lirea-forgot-password-btn'
    ];
    legacySelectors.forEach(sel => {
      const el = document.querySelector(sel);
      if (el) el.style.setProperty('display', 'none', 'important');
    });

    if (googleBtn) {
      googleBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window !== 'undefined' && window.__lireaGoogleAuth) {
          if (typeof window.__lireaGoogleAuth.signInWithGoogle === 'function') {
            window.__lireaGoogleAuth.signInWithGoogle();
            return;
          } else if (typeof window.__lireaGoogleAuth.launchGooglePopupAuth === 'function') {
            window.__lireaGoogleAuth.launchGooglePopupAuth();
            return;
          }
        }
        if (typeof triggerGoogleAccountChooserPopup === 'function') {
          triggerGoogleAccountChooserPopup();
        }
      };
    }

    if (window.location.hash === '#signup' || window.location.hash === '#login' || window.location.hash === '#signin') {
      openGoogleAuthGate(true);
    }

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#signup' || window.location.hash === '#login' || window.location.hash === '#signin') {
        openGoogleAuthGate(true);
      }
    });
  }

`;

appJs = appJs.substring(0, startIdx) + cleanSetupLireaAuthGate + appJs.substring(endIdx);
fs.writeFileSync(appPath, appJs, 'utf8');
console.log('✅ app.js setupLireaAuthGate replaced cleanly with Pure 1-Click Google Auth!');
