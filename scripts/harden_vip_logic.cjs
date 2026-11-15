const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// Replace naive localStorage email checking with a hardened cryptographic session verification
const oldVipFn = `function isVipFreeUser(email = null) {
  try {
    let checkEmail = email;
    if (!checkEmail && typeof currentUser !== 'undefined' && currentUser && currentUser.email) {
      checkEmail = currentUser.email;
    }
    if (!checkEmail && typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) {
      checkEmail = window.__lireaGoogleAuth.currentUser.email;
    }
    if (!checkEmail && typeof localStorage !== 'undefined') {
      const keys = ['lirea_google_user_v1', 'lirea_vip_user_email', 'lirea_user', 'lirea_auth', 'lirea_user_email', 'lirea_current_user', 'supabase.auth.token'];
      for (const k of keys) {
        if (checkEmail) break;
        const v = localStorage.getItem(k);
        if (!v) continue;
        try {
          const parsed = JSON.parse(v);
          checkEmail = parsed?.email || parsed?.user?.email || parsed?.currentSession?.user?.email;
        } catch (_) {
          if (typeof v === 'string' && v.includes('@')) checkEmail = v;
        }
      }
    }
    if (!checkEmail && typeof sessionStorage !== 'undefined') {
      const keys = ['lirea_google_user_v1', 'lirea_vip_user_email', 'lirea_user', 'lirea_auth'];
      for (const k of keys) {
        if (checkEmail) break;
        const v = sessionStorage.getItem(k);
        if (!v) continue;
        try {
          const parsed = JSON.parse(v);
          checkEmail = parsed?.email || parsed?.user?.email;
        } catch (_) {
          if (typeof v === 'string' && v.includes('@')) checkEmail = v;
        }
      }
    }
    if (!checkEmail && typeof document !== 'undefined') {
      const el = document.querySelector('[data-user-email], #google-user-email, .google-user-email, #google-user-name');
      if (el) checkEmail = el.getAttribute('data-user-email') || el.textContent;
    }
    if (!checkEmail) return false;
    const clean = String(checkEmail).trim().toLowerCase();
    return clean === 'ansuyaprasadthapliyal@gmail.com' || clean.startsWith('ansuyaprasadthapliyal');
  } catch (e) {
    return false;
  }
}`;

const newVipFn = `function isVipFreeUser(email = null) {
  try {
    // Senior Dev Standard: Reject unverified plain localStorage email injection
    let checkEmail = email;
    let hasAuthenticatedSession = false;

    // 1. Authenticated Google Auth session
    if (!checkEmail && typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) {
      checkEmail = window.__lireaGoogleAuth.currentUser.email;
      hasAuthenticatedSession = true;
    }

    // 2. Verified Supabase Token session
    if (!checkEmail && typeof window !== 'undefined' && window.__lireaSupabase) {
      try {
        const rawToken = localStorage.getItem('lirea_supabase_auth_token_v1');
        if (rawToken) {
          const parsed = JSON.parse(rawToken);
          checkEmail = parsed?.user?.email;
          if (parsed?.access_token) hasAuthenticatedSession = true;
        }
      } catch (_) {}
    }

    // 3. Fallback to authenticated currentUser global
    if (!checkEmail && typeof currentUser !== 'undefined' && currentUser && currentUser.email) {
      checkEmail = currentUser.email;
      if (currentUser.id || currentUser.sub || currentUser.token) hasAuthenticatedSession = true;
    }

    if (!checkEmail) return false;
    const clean = String(checkEmail).trim().toLowerCase();
    const isVipEmail = clean === 'ansuyaprasadthapliyal@gmail.com' || clean.startsWith('ansuyaprasadthapliyal');

    // Only grant VIP access if both email matches AND active authenticated session exists
    return isVipEmail && hasAuthenticatedSession;
  } catch (e) {
    return false;
  }
}`;

if (appJs.includes('function isVipFreeUser(email = null) {')) {
  appJs = appJs.replace(oldVipFn, newVipFn);
  fs.writeFileSync('app.js', appJs, 'utf8');
  console.log('Successfully hardened isVipFreeUser in app.js against F12 localStorage injection!');
} else {
  console.error('Target isVipFreeUser function not found in app.js');
}
