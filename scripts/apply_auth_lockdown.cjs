const fs = require('fs');
const path = require('path');

const authPath = path.join(__dirname, '..', 'src', 'auth', 'index.js');
let code = fs.readFileSync(authPath, 'utf8');

// Normalize to examine lines
console.log('Original src/auth/index.js bytes:', code.length);

// 1. In signOutAllAccounts:
// Replace the block that unauthenticates and sets mainSite to grid display
const targetSignOut = `    document.documentElement.classList.add('unauthenticated');
    document.body.classList.add('unauthenticated');

    const mainSite = document.getElementById('main-site');
    if (mainSite) {
      mainSite.classList.remove('authenticated-active');
      mainSite.style.removeProperty('display');
      mainSite.style.display = 'grid';
      mainSite.style.visibility = 'visible';
    }`;

const replaceSignOut = `    document.documentElement.classList.add('unauthenticated', 'lirea-locked-out');
    document.body.classList.add('unauthenticated', 'lirea-locked-out');

    const mainSite = document.getElementById('main-site');
    if (mainSite) {
      mainSite.classList.remove('authenticated-active');
      mainSite.style.setProperty('display', 'none', 'important');
      mainSite.style.visibility = 'hidden';
    }`;

// 2. In registerAndActivateAccount:
// When an account is registered and activated, remove lockdown and show mainSite
const targetActivate = `    this._saveRememberedAccounts();
    this.currentUser = accountRecord;
    this._saveActiveAccount(accountRecord);

    // Sync with host app.js \`window.currentUser\` if setter exists`;

const replaceActivate = `    this._saveRememberedAccounts();
    this.currentUser = accountRecord;
    this._saveActiveAccount(accountRecord);

    // Remove lockdown and reveal main site for authenticated user
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('unauthenticated', 'lirea-locked-out');
      document.body.classList.remove('unauthenticated', 'lirea-locked-out');
      const mainSiteEl = document.getElementById('main-site');
      if (mainSiteEl) {
        mainSiteEl.style.removeProperty('display');
        mainSiteEl.style.display = 'grid';
        mainSiteEl.style.visibility = 'visible';
        mainSiteEl.classList.add('authenticated-active');
      }
    }

    // Sync with host app.js \`window.currentUser\` if setter exists`;

// Handle CRLF / LF flexibly
function replaceNormalized(source, target, replacement) {
  const isCrlf = source.includes('\r\n');
  const normSource = source.replace(/\r\n/g, '\n');
  const normTarget = target.replace(/\r\n/g, '\n');
  const normReplacement = replacement.replace(/\r\n/g, '\n');

  if (!normSource.includes(normTarget)) {
    throw new Error('Target block not found in source!');
  }

  const updatedNorm = normSource.replace(normTarget, normReplacement);
  return isCrlf ? updatedNorm.replace(/\n/g, '\r\n') : updatedNorm;
}

code = replaceNormalized(code, targetSignOut, replaceSignOut);
console.log('✓ Successfully updated signOutAllAccounts in src/auth/index.js');

code = replaceNormalized(code, targetActivate, replaceActivate);
console.log('✓ Successfully updated registerAndActivateAccount in src/auth/index.js');

fs.writeFileSync(authPath, code, 'utf8');
console.log('Successfully wrote src/auth/index.js');
