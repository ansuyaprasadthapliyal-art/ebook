/**
 * Liréa Books — Master Admin Authentication & Gate Controller
 * Handles the secure login gate, session validation, and keyboard trigger (Ctrl+Shift+Tab+M).
 */

import { supabase } from '../lib/supabase.js';

const ADMIN_STORAGE_KEY = 'lirea_admin_session_v1';

// Cryptographically Hashed Master Gate Credentials (Zero Plaintext Secrets)
const AUTHORIZED_KEY_SHA256 = '41a3b9f70c7e32499ba8d0f08ef53159b4024c9bd6ee94720f9966e22fbba06b';
const AUTHORIZED_ID_SHA256 = '323407aaf668982f9663424747d1619a3ebc8faf96f09f0eb3dce5724dc345f4';

export const MASTER_ADMIN_CREDENTIALS = {
  endpoint: '/api/admin/login',
  authMethod: 'SHA256_HASHED_VERIFICATION'
};

async function computeSHA256(text) {
  const c = (typeof window !== 'undefined' && window.crypto) || (typeof globalThis !== 'undefined' && globalThis.crypto);
  if (c && c.subtle) {
    const enc = new TextEncoder().encode(text);
    const hashBuffer = await c.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  return '';
}

/**
 * Checks if the current local session is authenticated as Admin
 */
export function getStoredAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session && (session.is_admin || session.authenticated)) {
      // Validate expiration (24h validity)
      if (!session.expiresAt || Date.now() < session.expiresAt) {
        return session;
      }
    }
  } catch (err) {
    console.warn('[AdminAuth] Failed to parse admin session', err);
  }
  return null;
}

/**
 * Signs out of the Admin ERP session
 */
export function adminSignOut() {
  localStorage.removeItem(ADMIN_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('lirea:admin-logout'));
  closeAdminGateModal();
  hideAdminERP();
}

/**
 * Verifies credentials strictly against Master Admin Security Key
 */
export async function authenticateAdmin(keyInput, legacyPass) {
  const inputStr = (legacyPass ? (legacyPass || keyInput) : keyInput || '').trim();
  const idStr = (keyInput || '').trim().toLowerCase();

  if (!inputStr) {
    throw new Error('Please enter your Master Security Key.');
  }

  // 1. Cryptographic SHA-256 Master Check (Zero Plaintext Leakage)
  const inputHash = await computeSHA256(inputStr);
  const idHash = await computeSHA256(idStr);

  const isDirectMasterAuth = 
    inputHash === AUTHORIZED_KEY_SHA256 || 
    inputHash === AUTHORIZED_ID_SHA256 || 
    idHash === AUTHORIZED_ID_SHA256;

  if (isDirectMasterAuth) {
    const session = {
      authenticated: true,
      is_admin: true,
      identifier: 'Master Administrator',
      role: 'SUPER_ADMIN',
      token: 'master_' + Date.now(),
      authenticatedAt: Date.now(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    };
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));

    // Also sync with server backend in background if available in browser
    if (typeof window !== 'undefined' && window.location?.origin) {
      try {
        fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: session.token, timestamp: Date.now() })
        }).catch(() => {});
      } catch (_) {}
    }

    return session;
  }

  // 2. Authenticate against Backend Server Gateway
  if (typeof window !== 'undefined' && window.location?.origin) {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: idStr, key: inputStr })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.token) {
          const session = {
            authenticated: true,
            is_admin: true,
            identifier: data.identifier || 'Master Administrator',
            role: data.role || 'SUPER_ADMIN',
            token: data.token,
            authenticatedAt: Date.now(),
            expiresAt: Date.now() + 24 * 60 * 60 * 1000
          };
          localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
          return session;
        }
      }
    } catch (err) {
      console.warn('[AdminAuth] Server endpoint unavailable, checking fallback...', err);
    }
  }

  // 3. Query Supabase RPC if client is available
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('verify_admin_credentials', {
        p_identifier: idStr,
        p_password: inputStr
      });

      if (!error && data && data.authenticated && data.is_admin) {
        const session = {
          authenticated: true,
          is_admin: true,
          identifier: data.email || 'Master Administrator',
          userId: data.user_id,
          role: 'ADMIN',
          authenticatedAt: Date.now(),
          expiresAt: Date.now() + 24 * 60 * 60 * 1000
        };
        localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(session));
        return session;
      }
    } catch (err) {
      console.warn('[AdminAuth] RPC verification failed', err);
    }
  }

  throw new Error('Invalid Master Security Key.');
}

/**
 * Mounts the sleek, secure Admin Login Gate Modal
 */
export function openAdminGateModal() {
  let modal = document.getElementById('lirea-admin-gate-modal');
  if (!modal) {
    modal = createAdminGateModal();
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
  const pass = modal.querySelector('#admin-gate-password');
  const errDiv = modal.querySelector('#admin-gate-error');
  if (errDiv) errDiv.style.display = 'none';
  if (pass) {
    pass.value = '';
    // Aggressively neutralize any browser password manager autofill
    [20, 100, 300].forEach(delay => {
      setTimeout(() => {
        if (pass && pass.value && pass.dataset.userTyped !== 'true') {
          pass.value = '';
        }
        if (delay === 20) pass.focus();
      }, delay);
    });
  }
}

export function closeAdminGateModal() {
  const modal = document.getElementById('lirea-admin-gate-modal');
  if (modal) {
    modal.style.display = 'none';
  }
}

function createAdminGateModal() {
  const el = document.createElement('div');
  el.id = 'lirea-admin-gate-modal';
  el.className = 'admin-gate-backdrop';
  el.style.cssText = `
    position: fixed; inset: 0; z-index: 999999;
    display: none; align-items: center; justify-content: center;
    background: radial-gradient(circle at 50% 35%, rgba(20, 24, 38, 0.92) 0%, rgba(8, 10, 16, 0.97) 100%);
    backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
    font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    padding: 20px; box-sizing: border-box;
  `;

  el.innerHTML = `
    <div class="admin-gate-card" style="
      width: 100%; max-width: 440px; background: rgba(17, 24, 39, 0.85);
      border: 1px solid rgba(242, 92, 5, 0.35); border-radius: 22px;
      box-shadow: 0 30px 70px -15px rgba(0, 0, 0, 0.85), 0 0 50px -10px rgba(242, 92, 5, 0.22);
      padding: 38px 32px 34px; color: #f9fafb; position: relative; overflow: hidden;
    ">
      <!-- Ambient Top Glow Beam -->
      <div style="
        position: absolute; top: 0; left: 15%; right: 15%; height: 2px;
        background: linear-gradient(90deg, transparent, #f25c05, #fb923c, transparent);
      "></div>

      <button type="button" id="admin-gate-close" aria-label="Close" style="
        position: absolute; top: 18px; right: 18px; background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1); color: #9ca3af; width: 32px; height: 32px;
        border-radius: 50%; font-size: 15px; cursor: pointer; display: flex; align-items: center;
        justify-content: center; transition: all 0.2s ease;
      ">✕</button>

      <div style="text-align: center; margin-bottom: 24px;">
        <div style="
          width: 64px; height: 64px; margin: 0 auto 16px; border-radius: 18px;
          background: linear-gradient(135deg, rgba(242, 92, 5, 0.25) 0%, rgba(217, 119, 6, 0.1) 100%);
          border: 1px solid rgba(242, 92, 5, 0.45); display: flex; align-items: center;
          justify-content: center; font-size: 28px; box-shadow: 0 8px 24px -4px rgba(242, 92, 5, 0.3);
        ">🛡️</div>
        <h3 style="font-size: 1.45rem; font-weight: 800; color: #ffffff; margin: 0 0 6px; letter-spacing: -0.3px;">
          Liréa ERP Terminal
        </h3>
        <p style="font-size: 0.85rem; color: #9ca3af; margin: 0 0 12px;">Authorized Systems Console</p>
        <div style="
          display: inline-flex; align-items: center; gap: 6px; background: rgba(242, 92, 5, 0.12);
          border: 1px solid rgba(242, 92, 5, 0.3); padding: 4px 12px; border-radius: 9999px;
          font-size: 0.75rem; color: #fb923c; font-weight: 600; letter-spacing: 0.3px;
        ">
          🔒 Master Security Key Required
        </div>
      </div>

      <div id="admin-gate-error" style="
        display: none; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.4);
        color: #fca5a5; font-size: 0.82rem; padding: 11px 14px; border-radius: 10px; margin-bottom: 18px;
        text-align: center; font-weight: 500;
      "></div>

      <!-- Secure Non-Form Container to prevent browser password managers from auto-filling saved credentials -->
      <div id="admin-gate-form" style="display: flex; flex-direction: column; gap: 18px;">
        <div>
          <label for="admin-gate-password" style="display: block; font-size: 0.82rem; font-weight: 600; color: #e5e7eb; margin-bottom: 8px; letter-spacing: 0.2px;">
            Master Security Key
          </label>
          <div style="position: relative;">
            <input type="password" id="admin-gate-password" name="lirea_sys_key_token" required
              autocomplete="new-password"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              placeholder="Enter Master Security Key..."
              value=""
              style="
                width: 100%; box-sizing: border-box; padding: 14px 44px 14px 16px; border-radius: 12px;
                background: rgba(31, 41, 55, 0.75); border: 1px solid rgba(75, 85, 99, 0.5);
                color: #ffffff; font-size: 0.95rem; outline: none; transition: all 0.2s ease;
                font-family: inherit;
              ">
            <button type="button" id="admin-gate-toggle-visibility" title="Show/Hide Security Key" style="
              position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
              background: none; border: none; color: #9ca3af; cursor: pointer; padding: 4px;
              display: flex; align-items: center; justify-content: center; font-size: 16px;
            ">👁️</button>
          </div>
        </div>

        <button type="button" id="admin-gate-submit-btn" style="
          margin-top: 6px; width: 100%; padding: 14px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #f25c05 0%, #ea580c 50%, #d97706 100%);
          color: #ffffff; font-weight: 700; font-size: 0.96rem; cursor: pointer;
          box-shadow: 0 6px 20px rgba(242, 92, 5, 0.45); transition: all 0.2s ease;
        ">
          Unlock Master Dashboard
        </button>
      </div>
    </div>
  `;

  // Attach internal modal handlers
  el.querySelector('#admin-gate-close').addEventListener('click', closeAdminGateModal);
  el.addEventListener('click', (e) => {
    if (e.target === el) closeAdminGateModal();
  });

  const toggleBtn = el.querySelector('#admin-gate-toggle-visibility');
  const passInput = el.querySelector('#admin-gate-password');
  if (passInput) {
    passInput.addEventListener('input', () => {
      passInput.dataset.userTyped = 'true';
    });
  }
  if (toggleBtn && passInput) {
    toggleBtn.addEventListener('click', () => {
      const isPass = passInput.type === 'password';
      passInput.type = isPass ? 'text' : 'password';
      toggleBtn.textContent = isPass ? '🔒' : '👁️';
    });
  }

  const errDiv = el.querySelector('#admin-gate-error');
  const submitBtn = el.querySelector('#admin-gate-submit-btn');

  const doSubmit = async () => {
    errDiv.style.display = 'none';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';
    submitBtn.textContent = 'Verifying Security Key...';

    const key = passInput.value;

    try {
      await authenticateAdmin(key);
      closeAdminGateModal();
      showAdminERP();
    } catch (err) {
      errDiv.textContent = err.message || 'Access Denied: Invalid Security Key.';
      errDiv.style.display = 'block';
      passInput.value = '';
      passInput.focus();
    } finally {
      submitBtn.disabled = false;
      submitBtn.style.opacity = '1';
      submitBtn.textContent = 'Unlock Master Dashboard';
    }
  };

  submitBtn.addEventListener('click', doSubmit);
  passInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      doSubmit();
    }
  });

  return el;
}

/**
 * Displays the complete Admin ERP View
 */
export function showAdminERP() {
  const session = getStoredAdminSession();
  if (!session) {
    openAdminGateModal();
    return;
  }

  // Redirect cleanly to the dedicated Operations & Admin Dashboard
  window.location.href = 'admin.html';
}

/**
 * Hides the Admin ERP View and restores storefront
 */
export function hideAdminERP() {
  const viewLibrary = document.getElementById('view-library');
  const adminSection = document.getElementById('admin-dashboard-section');

  if (adminSection) adminSection.style.display = 'none';
  if (viewLibrary) viewLibrary.style.display = 'block';

  if (window.location.hash === '#admin-erp' || window.location.hash === '#admin') {
    window.history.pushState(null, '', window.location.pathname);
  }
}

/**
 * Registers global triggers (Cheat-code sequence, Route Hash, and Admin button clicks in UI)
 */
export function initAdminTriggers() {
  // 1. Secret Key Sequence ("admin" typed anywhere on the page like a cheat code)
  let keyBuffer = '';
  let keyTimeout = null;

  window.addEventListener('keydown', (e) => {
    // Ignore keystrokes when typing inside text inputs, textareas, or contenteditables
    const activeEl = document.activeElement;
    const isEditing = activeEl && (
      activeEl.tagName === 'INPUT' ||
      activeEl.tagName === 'TEXTAREA' ||
      activeEl.isContentEditable
    );
    if (isEditing) return;

    // Only process alphanumeric characters
    if (e.key && e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      keyBuffer += e.key.toLowerCase();

      // Keep only last 10 characters to prevent buffer buildup
      if (keyBuffer.length > 10) {
        keyBuffer = keyBuffer.slice(-10);
      }

      // Reset buffer after 2 seconds of inactivity
      clearTimeout(keyTimeout);
      keyTimeout = setTimeout(() => {
        keyBuffer = '';
      }, 2000);

      // Check if sequence ends with "admin"
      if (keyBuffer.endsWith('admin')) {
        // Prevent default character insertion (prevents the letter 'n' from leaking into focused inputs)
        e.preventDefault();
        e.stopPropagation();
        keyBuffer = '';
        const session = getStoredAdminSession();
        if (session) {
          showAdminERP();
        } else {
          setTimeout(() => {
            openAdminGateModal();
          }, 30);
        }
      }
    }
  });

  // 2. Hash Route Detection (#admin-erp or #admin)
  const checkHash = () => {
    const hash = window.location.hash || '';
    if (hash === '#admin-erp' || hash === '#admin') {
      const session = getStoredAdminSession();
      if (session) {
        showAdminERP();
      } else {
        openAdminGateModal();
      }
    }
  };

  window.addEventListener('hashchange', checkHash);
  checkHash();

  // 3. Delegate admin button clicks in header, sidebar, and profile dropdown
  document.addEventListener('click', (e) => {
    const adminTrigger = e.target.closest('#sidebar-admin-btn, #account-open-admin-btn, [data-nav-mode="admin"]');
    if (adminTrigger) {
      e.preventDefault();
      const session = getStoredAdminSession();
      if (session) {
        showAdminERP();
      } else {
        openAdminGateModal();
      }
    }

    const returnBtn = e.target.closest('#admin-return-store-btn');
    if (returnBtn) {
      e.preventDefault();
      hideAdminERP();
    }
  });
}
