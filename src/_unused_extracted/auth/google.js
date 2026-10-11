/**
 * Google Identity Services, Local Accounts DB, & Purchase Flow
 * Implements Google Identity, accountsDb sanitization, and book purchase/unlock modals.
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import {
  loadJSON,
  saveJSON,
  normalizeEmail,
  isGmailAddress,
  getAccountVaultKey,
  saveUserPurchasedBooks,
  isBookOwned
} from '../storage/local.js';
import { escapeHTML } from '../ui/helpers.js';

export const GOOGLE_OAUTH_CLIENT_ID = '187768644943-apahldic6fs2dkcu1v7q68f7r87aqcal.apps.googleusercontent.com';
export let googleGsiInitialized = false;
export let googleTokenClient = null;
export let pendingGoogleAuth = null;

export function sanitizeAccountsDbOnLoad() {
  let modified = false;

  // Sanitize accountsDb - purge accounts without Gmail, Name, or Phone
  if (state.accountsDb && typeof state.accountsDb === 'object') {
    Object.keys(state.accountsDb).forEach(emailKey => {
      const acc = state.accountsDb[emailKey];
      const validGmail = isGmailAddress(emailKey) && acc && isGmailAddress(acc.email);
      const hasPhone = Boolean(acc && acc.phone && String(acc.phone).trim().length >= 5);
      const hasName = Boolean(acc && acc.name && String(acc.name).trim().length >= 2);

      if (!validGmail || !hasPhone || !hasName) {
        delete state.accountsDb[emailKey];
        modified = true;
      }
    });
  }

  // Sanitize savedGoogleAccounts
  if (Array.isArray(state.savedGoogleAccounts)) {
    const prevLen = state.savedGoogleAccounts.length;
    state.savedGoogleAccounts = state.savedGoogleAccounts.filter(acc => {
      const cleanEmail = normalizeEmail(acc && acc.email);
      const dbRec = state.accountsDb[cleanEmail];
      return isGmailAddress(cleanEmail) && dbRec && dbRec.phone;
    });
    if (state.savedGoogleAccounts.length !== prevLen) {
      modified = true;
      saveJSON(STORAGE_KEYS.savedAccounts, state.savedGoogleAccounts);
    }
  }

  // Sanitize currentUser - only valid Gmail with phone and name allowed
  if (state.currentUser) {
    const cleanEmail = normalizeEmail(state.currentUser.email);
    const dbRec = state.accountsDb[cleanEmail];
    const validGmail = isGmailAddress(cleanEmail);
    const hasPhone = Boolean((state.currentUser.phone && String(state.currentUser.phone).trim().length >= 5) || (dbRec && dbRec.phone));
    const hasName = Boolean(state.currentUser.name && String(state.currentUser.name).trim().length >= 2);

    if (!validGmail || !hasPhone || !hasName || !dbRec) {
      state.currentUser = null;
      try { localStorage.removeItem(STORAGE_KEYS.currentUser); } catch (e) {}
      modified = true;
    } else {
      state.currentUser.phone = dbRec.phone;
      state.currentUser.countryCode = dbRec.countryCode || '';
      state.currentUser.phoneNumber = dbRec.phoneNumber || '';
      saveJSON(STORAGE_KEYS.currentUser, state.currentUser);
    }
  }

  if (modified) {
    saveJSON(STORAGE_KEYS.accountsDb, state.accountsDb);
  }
}

export function rebuildSavedAccountsListFromDb() {
  const allEmails = new Set([
    ...Object.keys(state.accountsDb || {}),
    ...(state.savedGoogleAccounts || []).map(a => normalizeEmail(a.email))
  ]);
  const updatedList = [];
  allEmails.forEach(email => {
    if (!email || !isGmailAddress(email)) return;
    const dbRec = state.accountsDb[email];
    if (!dbRec || !dbRec.phone) return;
    const localRec = (state.savedGoogleAccounts || []).find(a => normalizeEmail(a.email) === email);
    const name = (dbRec && dbRec.name) || (localRec && localRec.name) || 'Reader';
    const ownedCount = dbRec && Array.isArray(dbRec.purchasedBookIds)
      ? dbRec.purchasedBookIds.length
      : (localRec ? (localRec.ownedCount || 0) : 0);
    updatedList.push({
      name,
      email,
      phone: dbRec.phone,
      picture: dbRec.picture || '',
      ownedCount,
      deviceId: state.deviceId
    });
  });
  state.savedGoogleAccounts = updatedList;
  saveJSON(STORAGE_KEYS.savedAccounts, state.savedGoogleAccounts);
}

export async function syncAccountsToServer() {
  saveJSON(STORAGE_KEYS.accountsDb, state.accountsDb);
  rebuildSavedAccountsListFromDb();
  if (window.location.protocol === 'file:' || !window.location.host) return;
  try {
    await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.accountsDb)
    });
  } catch (e) {
    // Offline fallback
  }
}

export function showAuthFeedback(message, type = 'error') {
  const errBox = document.getElementById('google-auth-error');
  if (!errBox) return;
  if (!message) {
    errBox.setAttribute('hidden', '');
    errBox.textContent = '';
    errBox.classList.remove('info');
    return;
  }
  errBox.textContent = message;
  errBox.classList.toggle('info', type === 'info');
  errBox.removeAttribute('hidden');
}

export function showProfileFeedback(message) {
  const errBox = document.getElementById('profile-step-error');
  if (!errBox) return;
  if (!message) {
    errBox.setAttribute('hidden', '');
    errBox.textContent = '';
    return;
  }
  errBox.textContent = message;
  errBox.removeAttribute('hidden');
}

export function decodeGoogleJwtPayload(jwtToken) {
  try {
    const parts = String(jwtToken || '').split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
}

export function showGmailSignInStep() {
  pendingGoogleAuth = null;
  const stepGmail = document.getElementById('auth-step-gmail');
  const stepProfile = document.getElementById('auth-step-profile');
  if (stepGmail) stepGmail.removeAttribute('hidden');
  if (stepProfile) stepProfile.setAttribute('hidden', '');
  const dirInp = document.getElementById('direct-gmail-input');
  if (dirInp) dirInp.value = '';
  showAuthFeedback('');
  showProfileFeedback('');
  renderSavedGoogleAccountsList();
}

export function showProfileSetupStep(googleUser) {
  if (!googleUser || !googleUser.email) return;
  pendingGoogleAuth = googleUser;

  const stepGmail = document.getElementById('auth-step-gmail');
  const stepProfile = document.getElementById('auth-step-profile');
  if (stepGmail) stepGmail.setAttribute('hidden', '');
  if (stepProfile) stepProfile.removeAttribute('hidden');

  showAuthFeedback('');
  showProfileFeedback('');

  const emailEl = document.getElementById('profile-verified-email');
  const avatarEl = document.getElementById('profile-verified-avatar');
  const nameInput = document.getElementById('profile-name-input');
  const phoneInput = document.getElementById('profile-phone-input');

  if (emailEl) emailEl.textContent = googleUser.email;
  if (avatarEl) {
    if (googleUser.picture) {
      avatarEl.innerHTML = `<img src="${escapeHTML(googleUser.picture)}" alt="" class="google-user-avatar-img" referrerpolicy="no-referrer">`;
    } else {
      const initial = (googleUser.name || googleUser.email || 'G').trim().charAt(0).toUpperCase();
      avatarEl.textContent = initial;
    }
  }

  if (nameInput) {
    nameInput.value = googleUser.name || '';
  }

  if (phoneInput) {
    phoneInput.value = '';
    setTimeout(() => {
      if (nameInput && !nameInput.value.trim()) {
        nameInput.focus();
      } else {
        phoneInput.focus();
      }
    }, 120);
  }
}

export function handleCreateLireaAccountSubmit() {
  if (!pendingGoogleAuth || !pendingGoogleAuth.email) {
    showProfileFeedback('Session expired. Please select your Gmail account again.');
    showGmailSignInStep();
    return;
  }

  const nameInput = document.getElementById('profile-name-input');
  const countrySelect = document.getElementById('profile-country-code');
  const phoneInput = document.getElementById('profile-phone-input');

  const cleanName = String(nameInput ? nameInput.value : '').trim();
  const countryCode = String(countrySelect ? countrySelect.value : '+91').trim();
  const rawPhone = String(phoneInput ? phoneInput.value : '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');

  if (!cleanName || cleanName.length < 2) {
    showProfileFeedback('Full Name is compulsory. Please enter your name.');
    if (nameInput) nameInput.focus();
    return;
  }

  if (!phoneDigits || phoneDigits.length < 6 || phoneDigits.length > 15) {
    showProfileFeedback('Mobile Number is compulsory. Please enter a valid mobile number for your country (6-15 digits).');
    if (phoneInput) phoneInput.focus();
    return;
  }

  const fullPhone = `${countryCode} ${rawPhone}`;

  completeGoogleSignIn(
    cleanName,
    pendingGoogleAuth.email,
    fullPhone,
    countryCode,
    phoneDigits,
    pendingGoogleAuth.picture
  );

  pendingGoogleAuth = null;
}

export function handleDirectGmailSubmit() {
  const input = document.getElementById('direct-gmail-input');
  if (!input) return;
  const rawEmail = input.value.trim();
  if (!rawEmail) {
    showAuthFeedback('Please enter your Gmail address.');
    input.focus();
    return;
  }
  const cleanEmail = normalizeEmail(rawEmail);
  if (!isGmailAddress(cleanEmail)) {
    showAuthFeedback('Access restricted: Only genuine Gmail accounts (@gmail.com) are valid for Liréa.');
    input.focus();
    return;
  }

  const existingAcc = state.accountsDb[cleanEmail];
  completeGoogleSignIn(
    (existingAcc && existingAcc.name) || cleanEmail.split('@')[0],
    cleanEmail,
    (existingAcc && existingAcc.phone) || '',
    (existingAcc && existingAcc.countryCode) || '',
    (existingAcc && existingAcc.phoneNumber) || '',
    (existingAcc && existingAcc.picture) || ''
  );
}

export function handleGoogleCredentialResponse(response) {
  if (!response || !response.credential) {
    showAuthFeedback('Google sign-in did not return a valid credential. Please try again.');
    return;
  }
  const payload = decodeGoogleJwtPayload(response.credential);
  if (!payload || !payload.email) {
    showAuthFeedback('Could not verify Gmail address from Google credential.');
    return;
  }

  const userEmail = normalizeEmail(payload.email);
  if (!isGmailAddress(userEmail)) {
    showAuthFeedback('Access restricted: Only personal Gmail accounts (@gmail.com) are valid for Liréa. Please sign in with an @gmail.com account.');
    return;
  }

  const userName = payload.name || payload.given_name || userEmail.split('@')[0];
  const userPicture = payload.picture || '';

  const existingAcc = state.accountsDb[userEmail];
  if (existingAcc && existingAcc.phone && String(existingAcc.phone).trim().length >= 5) {
    completeGoogleSignIn(existingAcc.name || userName, userEmail, existingAcc.phone, existingAcc.countryCode || '', existingAcc.phoneNumber || '', userPicture || existingAcc.picture);
  } else {
    showProfileSetupStep({
      email: userEmail,
      name: userName,
      picture: userPicture
    });
  }
}

export function isLocalNetworkIpHost() {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(h);
}

export async function handleGoogleAccessTokenResponse(tokenResponse) {
  if (!tokenResponse || tokenResponse.error || !tokenResponse.access_token) {
    if (tokenResponse && tokenResponse.error) {
      if (tokenResponse.error === 'popup_closed_by_user') return;
      if (tokenResponse.error.indexOf('origin_mismatch') >= 0 || tokenResponse.error.indexOf('unauthorized_client') >= 0) {
        showAuthFeedback('Google OAuth restriction on local IP detected. Please select or enter your Gmail address below to sign in.', 'info');
        const dirInp = document.getElementById('direct-gmail-input');
        if (dirInp) {
          if (!dirInp.value) dirInp.value = 'aprasadthapliyal@gmail.com';
          dirInp.focus();
        }
        return;
      }
      showAuthFeedback(`Google Sign-In: ${tokenResponse.error}`);
    }
    return;
  }
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch Google user profile');
    const profile = await res.json();
    if (!profile || !profile.email) {
      showAuthFeedback('Unable to retrieve Gmail address from Google account.');
      return;
    }

    const userEmail = normalizeEmail(profile.email);
    if (!isGmailAddress(userEmail)) {
      showAuthFeedback('Access restricted: Only personal Gmail accounts (@gmail.com) are valid for Liréa. Please sign in with an @gmail.com account.');
      return;
    }

    const userName = profile.name || profile.given_name || userEmail.split('@')[0];
    const userPicture = profile.picture || '';

    const existingAcc = state.accountsDb[userEmail];
    if (existingAcc && existingAcc.phone && String(existingAcc.phone).trim().length >= 5) {
      completeGoogleSignIn(existingAcc.name || userName, userEmail, existingAcc.phone, existingAcc.countryCode || '', existingAcc.phoneNumber || '', userPicture || existingAcc.picture);
    } else {
      showProfileSetupStep({
        email: userEmail,
        name: userName,
        picture: userPicture
      });
    }
  } catch (err) {
    showAuthFeedback('Could not verify Google account profile. Please check your connection and try again.');
  }
}

export function initGoogleIdentityServices(triggerOneTap = false) {
  return;
}

export function triggerGoogleAccountChooserPopup() {
  const directInp = document.getElementById('direct-gmail-input');

  if (isLocalNetworkIpHost()) {
    if (directInp && directInp.value && directInp.value.trim()) {
      handleDirectGmailSubmit();
      return;
    }

    if (state.savedGoogleAccounts && state.savedGoogleAccounts.length > 0) {
      const firstAcc = state.savedGoogleAccounts[0];
      const cleanEmail = normalizeEmail(firstAcc.email);
      const dbRec = state.accountsDb[cleanEmail];
      if (dbRec && dbRec.phone) {
        completeGoogleSignIn(dbRec.name, cleanEmail, dbRec.phone, dbRec.countryCode, dbRec.phoneNumber, dbRec.picture);
        return;
      }
    }

    if (directInp) {
      if (!directInp.value) directInp.value = 'aprasadthapliyal@gmail.com';
      directInp.focus();
      directInp.select();
    }
    showAuthFeedback('Please confirm your active Gmail address below to continue.', 'info');
    return;
  }

  if (window.location.protocol === 'file:') {
    showAuthFeedback('Please enter your Gmail address below to sign in or create your Liréa account.', 'info');
    if (directInp) directInp.focus();
    return;
  }

  initGoogleIdentityServices(false);
  if (googleTokenClient) {
    try {
      googleTokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (e) {
      handleDirectGmailSubmit();
    }
  } else if (window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.google.accounts.id.prompt();
    } catch (e) {
      handleDirectGmailSubmit();
    }
  } else {
    showAuthFeedback('Please enter your Gmail address below to continue.', 'info');
    if (directInp) directInp.focus();
  }
}

export function maybeShowGoogleAuthAfterIntro() {
  renderGoogleAuthUI();
  const authGate = document.getElementById('google-auth-gate');
  if (authGate) {
    authGate.classList.remove('open');
    authGate.setAttribute('aria-hidden', 'true');
    authGate.style.display = 'none';
  }
}

export function openGoogleAuthGate() {
  const authGate = document.getElementById('google-auth-gate');
  if (authGate) {
    authGate.classList.remove('open');
    authGate.setAttribute('aria-hidden', 'true');
    authGate.style.display = 'none';
  }
}

export function closeGoogleAuthGate() {
  const authGate = document.getElementById('google-auth-gate');
  if (!authGate) return;
  showAuthFeedback('');
  showProfileFeedback('');
  authGate.classList.remove('open');
  authGate.setAttribute('aria-hidden', 'true');
}

export function dismissGoogleAuthGate() {
  const authGate = document.getElementById('google-auth-gate');
  if (!authGate) return;
  showAuthFeedback('');
  showProfileFeedback('');
  authGate.classList.remove('open');
  authGate.setAttribute('aria-hidden', 'true');
}
if (typeof window !== 'undefined') {
  window.dismissGoogleAuthGate = dismissGoogleAuthGate;
}

export function renderSavedGoogleAccountsList() {
  const wrap = document.getElementById('saved-google-accounts-wrap');
  const list = document.getElementById('saved-google-accounts-list');
  if (!wrap || !list) return;

  rebuildSavedAccountsListFromDb();

  if (!state.savedGoogleAccounts || state.savedGoogleAccounts.length === 0) {
    wrap.setAttribute('hidden', '');
    return;
  }

  wrap.removeAttribute('hidden');
  list.innerHTML = state.savedGoogleAccounts.map(acc => {
    const cleanEmail = normalizeEmail(acc.email);
    const initial = (acc.name || cleanEmail || 'G').trim().charAt(0).toUpperCase();
    const dbRec = state.accountsDb[cleanEmail];
    const pictureUrl = (dbRec && dbRec.picture) || acc.picture || '';
    const phoneDisplay = (dbRec && dbRec.phone) || acc.phone || '';
    const vault = loadJSON(getAccountVaultKey(cleanEmail), {});
    const avatarHtml = pictureUrl
      ? `<img src="${escapeHTML(pictureUrl)}" alt="${escapeHTML(acc.name)}" class="google-user-avatar-img" referrerpolicy="no-referrer">`
      : `<span class="google-user-avatar">${escapeHTML(initial)}</span>`;

    return `
      <button type="button" class="saved-account-chip" data-quick-email="${escapeHTML(cleanEmail)}">
        <span class="saved-account-left">
          ${avatarHtml}
          <span class="saved-account-meta">
            <span class="saved-account-name">${escapeHTML(acc.name)}</span>
            <span class="saved-account-email">${escapeHTML(cleanEmail)}${phoneDisplay ? ` &bull; ${escapeHTML(phoneDisplay)}` : ''}</span>
          </span>
        </span>
        <span class="saved-account-badge trusted">Active &check;</span>
      </button>
    `;
  }).join('');

  list.querySelectorAll('[data-quick-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      const email = normalizeEmail(btn.getAttribute('data-quick-email'));
      const dbRec = state.accountsDb[email];
      if (!dbRec) return;

      if (dbRec.phone) {
        completeGoogleSignIn(dbRec.name, email, dbRec.phone, dbRec.countryCode, dbRec.phoneNumber, dbRec.picture);
      } else {
        showProfileSetupStep({
          email,
          name: dbRec.name || '',
          picture: dbRec.picture || ''
        });
      }
    });
  });
}

export function completeGoogleSignIn(name, email, phone = '', countryCode = '', phoneNumber = '', picture = '') {
  const cleanName = String(name || '').trim() || 'Reader';
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !isGmailAddress(cleanEmail)) {
    showAuthFeedback('Only personal Gmail accounts (@gmail.com) are valid for Liréa.');
    return false;
  }

  const existingAcc = state.accountsDb[cleanEmail];
  const finalName = cleanName || (existingAcc && existingAcc.name) || 'Reader';
  const finalPhone = phone || (existingAcc && existingAcc.phone) || '';
  const finalCountryCode = countryCode || (existingAcc && existingAcc.countryCode) || '';
  const finalPhoneNumber = phoneNumber || (existingAcc && existingAcc.phoneNumber) || '';
  const finalPicture = picture || (existingAcc && existingAcc.picture) || '';

  state.deviceSavedPasswords[cleanEmail] = 'google-oauth-verified';
  saveJSON(STORAGE_KEYS.deviceSavedPasswords, state.deviceSavedPasswords);

  const vaultKey = getAccountVaultKey(cleanEmail);
  const existingVault = loadJSON(vaultKey, null);
  const accOwned = existingAcc && Array.isArray(existingAcc.purchasedBookIds) ? existingAcc.purchasedBookIds : [];
  const vaultOwned = existingVault && Array.isArray(existingVault.purchasedBookIds) ? existingVault.purchasedBookIds : [];
  state.purchasedBookIds = Array.from(new Set([...accOwned, ...vaultOwned, ...state.purchasedBookIds]));

  if (existingAcc && existingAcc.readingProgress && typeof existingAcc.readingProgress === 'object') {
    state.readingProgress = { ...state.readingProgress, ...existingAcc.readingProgress };
    saveJSON(STORAGE_KEYS.progress, state.readingProgress);
  }
  if (existingAcc && Array.isArray(existingAcc.recentBookIds) && existingAcc.recentBookIds.length > 0) {
    state.recentBookIds = Array.from(new Set([...existingAcc.recentBookIds, ...state.recentBookIds])).slice(0, 20);
    saveJSON(STORAGE_KEYS.recentBooks, state.recentBookIds);
  }

  const trustedDevices = {
    ...((existingAcc && existingAcc.trustedDevices) || {}),
    [state.deviceId]: true
  };

  state.accountsDb[cleanEmail] = {
    name: finalName,
    email: cleanEmail,
    phone: finalPhone,
    countryCode: finalCountryCode,
    phoneNumber: finalPhoneNumber,
    picture: finalPicture,
    password: 'google-oauth-verified',
    purchasedBookIds: state.purchasedBookIds,
    readingProgress: state.readingProgress,
    recentBookIds: state.recentBookIds,
    trustedDevices,
    registeredAt: (existingAcc && existingAcc.registeredAt) || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  state.currentUser = {
    name: finalName,
    email: cleanEmail,
    phone: finalPhone,
    countryCode: finalCountryCode,
    phoneNumber: finalPhoneNumber,
    picture: finalPicture,
    rememberDevice: true,
    deviceId: state.deviceId,
    signedInAt: new Date().toISOString()
  };

  saveJSON(STORAGE_KEYS.currentUser, state.currentUser);
  saveUserPurchasedBooks();
  syncAccountsToServer();

  showAuthFeedback('');
  showProfileFeedback('');
  renderGoogleAuthUI();
  closeGoogleAuthGate();

  return true;
}

export function renderGoogleAuthUI() {
  const avatarEl = document.getElementById('google-user-avatar');
  const kickerEl = document.getElementById('google-user-kicker');
  const nameEl = document.getElementById('google-user-name');
  const sidebarStatus = document.getElementById('sidebar-device-status');

  const dropAvatar = document.getElementById('dropdown-avatar');
  const dropName = document.getElementById('dropdown-user-name');
  const dropEmail = document.getElementById('dropdown-user-email');
  const dropPhone = document.getElementById('dropdown-user-phone');
  const dropOwned = document.getElementById('dropdown-owned-count');
  const dropDevice = document.getElementById('dropdown-device-id');
  const signoutBtn = document.getElementById('signout-google-btn');

  if (dropOwned) dropOwned.textContent = 'All';
  if (dropDevice) dropDevice.textContent = 'Active';

  if (avatarEl) {
    avatarEl.textContent = 'L';
    avatarEl.style.background = 'var(--burgundy-dark)';
    avatarEl.style.color = 'var(--gold-main)';
    avatarEl.style.fontWeight = '700';
  }
  if (kickerEl) kickerEl.textContent = 'Liréa';
  if (nameEl) nameEl.textContent = 'Reader';
  if (sidebarStatus) sidebarStatus.textContent = 'Private Sanctuary';

  if (dropAvatar) {
    dropAvatar.textContent = 'L';
    dropAvatar.style.background = 'var(--burgundy-dark)';
    dropAvatar.style.color = 'var(--gold-main)';
    dropAvatar.style.fontWeight = '700';
  }
  if (dropName) dropName.textContent = 'Reader Sanctuary';
  if (dropEmail) dropEmail.textContent = 'Full Access Unlocked';
  if (dropPhone) dropPhone.setAttribute('hidden', '');
  if (signoutBtn) signoutBtn.style.display = 'none';
}

export function openPurchaseModal(book) {
  const modal = document.getElementById('purchase-book-modal');
  if (!modal || !book) return;
  state.pendingPurchaseBookId = book.id;

  const coverEl = document.getElementById('purchase-book-cover');
  const catEl = document.getElementById('purchase-book-cat');
  const titleEl = document.getElementById('purchase-book-title');
  const authorEl = document.getElementById('purchase-book-author');
  const priceEl = document.getElementById('purchase-book-price');
  const idBox = document.getElementById('purchase-identity-box');
  const confirmBtn = document.getElementById('confirm-purchase-btn');

  if (coverEl) coverEl.style.background = book.coverGradient;
  if (catEl) catEl.textContent = `${book.rankBadge || 'PAID'} • ${book.category}`;
  if (titleEl) titleEl.textContent = book.title;
  if (authorEl) authorEl.textContent = book.author;
  if (priceEl) priceEl.textContent = book.price || '$12.99';

  if (state.currentUser && state.currentUser.email && state.currentUser.phone) {
    if (idBox) {
      idBox.innerHTML = `
        <strong>Gmail Account Verified:</strong> ${escapeHTML(state.currentUser.name)} (${escapeHTML(state.currentUser.email)})<br>
        <span>Mobile: <strong>${escapeHTML(state.currentUser.phone)}</strong> &bull; Device: <strong>${escapeHTML(state.deviceId)}</strong></span>
      `;
    }
    if (confirmBtn) {
      confirmBtn.innerHTML = `<span>Purchase &amp; Unlock Now (${escapeHTML(book.price || '$12.99')})</span>`;
    }
  } else {
    if (idBox) {
      idBox.innerHTML = `
        <strong>Sign in with Gmail Required:</strong><br>
        <span>To identify you as the owner of this Paid eBook across devices, please sign in with your Gmail account first.</span>
      `;
    }
    if (confirmBtn) {
      confirmBtn.innerHTML = `<span>Sign in with Gmail to Unlock (${escapeHTML(book.price || '$12.99')})</span>`;
    }
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

export function closePurchaseModal() {
  const modal = document.getElementById('purchase-book-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  state.pendingPurchaseBookId = null;
}
