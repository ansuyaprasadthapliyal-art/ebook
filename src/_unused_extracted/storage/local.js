/**
 * Local Storage & Device Preferences Helpers for Liréa Books
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    /* Ignore storage quota errors in private browsing */
  }
}

export function getOrCreateDeviceId() {
  try {
    let existing = localStorage.getItem(STORAGE_KEYS.deviceId);
    if (!existing) {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      existing = `#DEV-${rand}`;
      localStorage.setItem(STORAGE_KEYS.deviceId, existing);
    }
    return existing;
  } catch (e) {
    return '#DEV-LOCAL';
  }
}

export function normalizeEmail(email) {
  let clean = String(email || '').trim().toLowerCase();
  if (clean && !clean.includes('@')) {
    clean = `${clean}@gmail.com`;
  }
  return clean;
}

export function isGmailAddress(email) {
  const clean = String(email || '').trim().toLowerCase();
  return /^[a-zA-Z0-9._%+-]+@(gmail|googlemail)\.com$/i.test(clean);
}

export function getAccountVaultKey(email) {
  return `lirea_account_vault_${normalizeEmail(email || 'guest')}`;
}

export function loadUserPurchasedBooks() {
  if (state.currentUser && state.currentUser.email) {
    const cleanEmail = normalizeEmail(state.currentUser.email);
    if (state.accountsDb[cleanEmail] && Array.isArray(state.accountsDb[cleanEmail].purchasedBookIds)) {
      return state.accountsDb[cleanEmail].purchasedBookIds;
    }
    const vault = loadJSON(getAccountVaultKey(cleanEmail), null);
    if (vault && Array.isArray(vault.purchasedBookIds)) {
      return vault.purchasedBookIds;
    }
  }
  return loadJSON(STORAGE_KEYS.purchasedBooks, []);
}

export function saveUserPurchasedBooks() {
  saveJSON(STORAGE_KEYS.purchasedBooks, state.purchasedBookIds);
  if (state.currentUser && state.currentUser.email) {
    const cleanEmail = normalizeEmail(state.currentUser.email);
    const key = getAccountVaultKey(cleanEmail);
    const existingVault = loadJSON(key, {});
    existingVault.purchasedBookIds = state.purchasedBookIds;
    existingVault.deviceId = state.deviceId;
    existingVault.updatedAt = new Date().toISOString();
    saveJSON(key, existingVault);

    if (state.accountsDb[cleanEmail]) {
      state.accountsDb[cleanEmail].purchasedBookIds = state.purchasedBookIds;
      state.accountsDb[cleanEmail].readingProgress = state.readingProgress;
      state.accountsDb[cleanEmail].recentBookIds = state.recentBookIds;
      state.accountsDb[cleanEmail].updatedAt = new Date().toISOString();
    }
  }
}

export function isBookOwned(bookId) {
  return true;
}
