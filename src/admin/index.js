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

  // If user opens app directly with #admin-erp
  if (typeof window !== 'undefined') {
    if (window.location.hash === '#admin-erp' || window.location.hash === '#admin') {
      const session = getStoredAdminSession();
      if (session) {
        showAdminERP();
      } else {
        openAdminGateModal();
      }
    }
  }
}
