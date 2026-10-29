/**
 * Liréa Books — Master Admin Portal Index
 * Integrates Authentication Gate, Telemetry, Catalog, and Payments
 */

import { initAdminTriggers, showAdminERP, openAdminGateModal, getStoredAdminSession } from './adminAuth.js';
import { trackSiteTelemetry, initStorefrontPresence } from './telemetry.js';
import { renderCompleteERP } from './erpDashboard.js';

export {
  initAdminTriggers,
  showAdminERP,
  openAdminGateModal,
  getStoredAdminSession,
  trackSiteTelemetry,
  initStorefrontPresence,
  renderCompleteERP
};

export function initMasterAdmin() {
  initAdminTriggers();
  trackSiteTelemetry();
  initStorefrontPresence();

  // If user opens app directly with #admin or #admin-erp
  if (typeof window !== 'undefined') {
    if (window.location.hash === '#admin' || window.location.hash === '#admin-dashboard') {
      window.location.href = 'admin.html';
      return;
    }
    if (window.location.hash === '#admin-erp') {
      const session = getStoredAdminSession();
      if (session) {
        showAdminERP();
      } else {
        openAdminGateModal();
      }
    }

    // Global Admin Shortcut: Ctrl+Shift+A (or Cmd+Shift+A)
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        window.location.href = 'admin.html';
      }
    });
  }
}
