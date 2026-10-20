/**
 * Liréa Books — Master Admin ERP Unified Controller
 * Orchestrates Telemetry, Catalog Management, Storage Uploads,
 * Payment Verifications, and Promo Flash Sales into the Single Admin Section.
 */

import { getStoredAdminSession, adminSignOut } from './adminAuth.js';
import { subscribeAdminTelemetry, fetchReaderEngagementStats } from './telemetry.js';
import {
  fetchAdminCatalog,
  updateBookRecord,
  uploadBookCoverFile,
  uploadBookFileDirect,
  fetchCoupons,
  saveCoupon,
  subscribeCatalogRealtime
} from './catalog.js';
import {
  getPaymentSettings,
  updatePaymentSettings,
  uploadPaymentQRImage,
  fetchTransactions,
  unlockTransaction,
  generateDigitalInvoice,
  subscribeTransactionsRealtime
} from './payments.js';

let activeAdminTab = 'overview'; // 'overview' | 'catalog' | 'payments' | 'marketing'
let catalogBooks = [];
let telemetryCleanups = [];

/**
 * Initializes and mounts the full ERP Dashboard
 */
export async function renderCompleteERP() {
  const container = document.getElementById('admin-dashboard-section');
  if (!container) return;

  const session = getStoredAdminSession();
  if (!session) return;

  // Cleanup past listeners
  telemetryCleanups.forEach(fn => fn());
  telemetryCleanups = [];

  container.innerHTML = `
    <div class="admin-dashboard-container" style="max-width: 1380px; margin: 0 auto; padding: 28px 20px; font-family: 'Plus Jakarta Sans', system-ui, sans-serif;">
      
      <!-- Top Navigation & Controls Header -->
      <header class="admin-header" style="
        display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
        gap: 16px; margin-bottom: 24px; padding-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
      ">
        <div>
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
            <span style="background: rgba(242, 92, 5, 0.15); color: #f25c05; border: 1px solid rgba(242,92,5,0.3); font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; letter-spacing: 0.5px;">
              ⚡ REAL-TIME SYSTEM CONTROLLER
            </span>
            <span id="erp-live-indicator" style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(16,185,129,0.3); font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; display: inline-flex; align-items: center; gap: 5px;">
              <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; animation: pulse 2s infinite;"></span>
              SUPABASE REALTIME CONNECTED
            </span>
          </div>
          <h1 style="font-size: 1.6rem; font-weight: 800; color: #ffffff; margin: 0;">Liréa Master Admin ERP</h1>
          <p style="font-size: 0.85rem; color: #9ca3af; margin: 4px 0 0;">
            Master Console Status: <strong style="color: #10b981;">Authorized Active Session</strong>
          </p>
        </div>

        <div style="display: flex; align-items: center; gap: 10px;">
          <button type="button" id="erp-return-store-btn" style="
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
            color: #f9fafb; font-size: 0.85rem; font-weight: 600; padding: 10px 18px; border-radius: 10px;
            cursor: pointer; display: flex; align-items: center; gap: 6px;
          ">
            <span>← Return to Store</span>
          </button>
          <button type="button" id="erp-signout-btn" style="
            background: rgba(239, 68, 68, 0.12); border: 1px solid rgba(239, 68, 68, 0.3);
            color: #fca5a5; font-size: 0.85rem; font-weight: 600; padding: 10px 18px; border-radius: 10px;
            cursor: pointer;
          ">
            Log Out ERP
          </button>
        </div>
      </header>

      <!-- KPI Summary Cards Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 24px;">
        <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 20px;">
          <div style="font-size: 0.8rem; color: #9ca3af; font-weight: 600; text-transform: uppercase;">Active Visitors Now</div>
          <div id="erp-active-visitors" style="font-size: 2rem; font-weight: 800; color: #10b981; margin: 6px 0 2px;">1</div>
          <div style="font-size: 0.75rem; color: #6b7280;">Real-time Presence Channel</div>
        </div>

        <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 20px;">
          <div style="font-size: 0.8rem; color: #9ca3af; font-weight: 600; text-transform: uppercase;">Total Page Opens</div>
          <div id="erp-total-loads" style="font-size: 2rem; font-weight: 800; color: #ffffff; margin: 6px 0 2px;">--</div>
          <div style="font-size: 0.75rem; color: #6b7280;">Zero-refresh Atomic Telemetry</div>
        </div>

        <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 20px;">
          <div style="font-size: 0.8rem; color: #9ca3af; font-weight: 600; text-transform: uppercase;">Unique Visitors</div>
          <div id="erp-unique-visitors" style="font-size: 2rem; font-weight: 800; color: #38bdf8; margin: 6px 0 2px;">--</div>
          <div style="font-size: 0.75rem; color: #6b7280;">Fingerprint Device Token</div>
        </div>

        <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 20px;">
          <div style="font-size: 0.8rem; color: #9ca3af; font-weight: 600; text-transform: uppercase;">Pending Verifications</div>
          <div id="erp-pending-orders" style="font-size: 2rem; font-weight: 800; color: #f59e0b; margin: 6px 0 2px;">1</div>
          <div style="font-size: 0.75rem; color: #6b7280;">UPI UTRs Waiting Approval</div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div style="display: flex; gap: 8px; border-bottom: 1px solid rgba(255,255,255,0.1); margin-bottom: 24px; overflow-x: auto;">
        <button type="button" class="erp-tab-btn ${activeAdminTab === 'overview' ? 'active' : ''}" data-tab="overview" style="
          background: transparent; border: none; border-bottom: 2px solid ${activeAdminTab === 'overview' ? '#f25c05' : 'transparent'};
          color: ${activeAdminTab === 'overview' ? '#ffffff' : '#9ca3af'}; padding: 12px 20px; font-weight: 700; font-size: 0.9rem; cursor: pointer;
        ">
          📊 Analytics &amp; Engagement
        </button>
        <button type="button" class="erp-tab-btn ${activeAdminTab === 'catalog' ? 'active' : ''}" data-tab="catalog" style="
          background: transparent; border: none; border-bottom: 2px solid ${activeAdminTab === 'catalog' ? '#f25c05' : 'transparent'};
          color: ${activeAdminTab === 'catalog' ? '#ffffff' : '#9ca3af'}; padding: 12px 20px; font-weight: 700; font-size: 0.9rem; cursor: pointer;
        ">
          📚 Book Catalog &amp; Covers
        </button>
        <button type="button" class="erp-tab-btn ${activeAdminTab === 'payments' ? 'active' : ''}" data-tab="payments" style="
          background: transparent; border: none; border-bottom: 2px solid ${activeAdminTab === 'payments' ? '#f25c05' : 'transparent'};
          color: ${activeAdminTab === 'payments' ? '#ffffff' : '#9ca3af'}; padding: 12px 20px; font-weight: 700; font-size: 0.9rem; cursor: pointer;
        ">
          💳 Payment Ledger &amp; UPI
        </button>
        <button type="button" class="erp-tab-btn ${activeAdminTab === 'marketing' ? 'active' : ''}" data-tab="marketing" style="
          background: transparent; border: none; border-bottom: 2px solid ${activeAdminTab === 'marketing' ? '#f25c05' : 'transparent'};
          color: ${activeAdminTab === 'marketing' ? '#ffffff' : '#9ca3af'}; padding: 12px 20px; font-weight: 700; font-size: 0.9rem; cursor: pointer;
        ">
          🎟️ Coupons &amp; Flash Sales
        </button>
      </div>

      <!-- Tab Content Area -->
      <div id="erp-tab-content-mount"></div>
    </div>
  `;

  // Attach Top Level Actions
  container.querySelector('#erp-return-store-btn').addEventListener('click', () => {
    container.style.display = 'none';
    const viewLibrary = document.getElementById('view-library');
    if (viewLibrary) viewLibrary.style.display = 'block';
  });

  container.querySelector('#erp-signout-btn').addEventListener('click', () => {
    adminSignOut();
  });

  // Tab switching
  container.querySelectorAll('.erp-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeAdminTab = btn.getAttribute('data-tab');
      renderCompleteERP();
    });
  });

  // Subscribe Realtime Telemetry
  const cleanupTelemetry = subscribeAdminTelemetry((metrics) => {
    if (metrics.totalPageLoads !== undefined) {
      const el = document.getElementById('erp-total-loads');
      if (el) el.textContent = metrics.totalPageLoads.toLocaleString();
    }
    if (metrics.uniqueVisitors !== undefined) {
      const el = document.getElementById('erp-unique-visitors');
      if (el) el.textContent = metrics.uniqueVisitors.toLocaleString();
    }
    if (metrics.activeUsersNow !== undefined) {
      const el = document.getElementById('erp-active-visitors');
      if (el) el.textContent = Math.max(1, metrics.activeUsersNow);
    }
  });
  telemetryCleanups.push(cleanupTelemetry);

  // Mount Active Tab
  const mount = container.querySelector('#erp-tab-content-mount');
  if (activeAdminTab === 'overview') {
    await mountOverviewTab(mount);
  } else if (activeAdminTab === 'catalog') {
    await mountCatalogTab(mount);
  } else if (activeAdminTab === 'payments') {
    await mountPaymentsTab(mount);
  } else if (activeAdminTab === 'marketing') {
    await mountMarketingTab(mount);
  }
}

/**
 * 1. Overview & Engagement Tab
 */
async function mountOverviewTab(mount) {
  const stats = await fetchReaderEngagementStats();

  mount.innerHTML = `
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px;">
      <!-- Reader Engagement Card -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px;">
        <h3 style="margin: 0 0 16px; font-size: 1.15rem; color: #ffffff;">📖 Top-Completed Editions</h3>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${stats.topCompleted.map(item => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #1f2937; border-radius: 8px;">
              <span style="font-weight: 600; color: #f3f4f6;">${item.title}</span>
              <span style="color: #10b981; font-weight: 700; font-size: 0.88rem;">${item.completed} completions</span>
            </div>
          `).join('')}
        </div>
        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08); color: #9ca3af; font-size: 0.85rem;">
          Average Session Reading Time: <strong style="color: #f25c05;">${stats.avgReadingTimeMin} minutes</strong>
        </div>
      </div>

      <!-- Highlights Card -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px;">
        <h3 style="margin: 0 0 16px; font-size: 1.15rem; color: #ffffff;">✨ Most Highlighted Passages</h3>
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${stats.topHighlights.map(h => `
            <div style="padding: 14px; background: #1f2937; border-left: 3px solid #f25c05; border-radius: 0 8px 8px 0;">
              <div style="font-style: italic; color: #e5e7eb; font-size: 0.9rem; line-height: 1.5; margin-bottom: 6px;">"${h.quote}"</div>
              <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: #9ca3af;">
                <span>${h.book}</span>
                <span style="color: #fbbf24; font-weight: 600;">${h.count} readers</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/**
 * 2. Book Catalog Tab
 */
async function mountCatalogTab(mount) {
  mount.innerHTML = `<div style="color: #9ca3af; padding: 20px;">Loading Catalog...</div>`;
  catalogBooks = await fetchAdminCatalog();

  mount.innerHTML = `
    <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 style="margin: 0; font-size: 1.15rem; color: #ffffff;">Live Catalog &amp; Cover Sync</h3>
          <p style="margin: 4px 0 0; font-size: 0.85rem; color: #9ca3af;">Update pricing, upload book covers to Supabase Storage, and toggle free/paid tiers.</p>
        </div>
        <input type="search" id="erp-catalog-search" placeholder="Search title or ID..." style="
          padding: 10px 14px; border-radius: 8px; background: #1f2937; border: 1px solid #374151; color: #fff; font-size: 0.85rem; min-width: 260px;
        ">
      </div>

      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.88rem; color: #d1d5db;">
          <thead>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left; color: #9ca3af; font-size: 0.78rem; text-transform: uppercase;">
              <th style="padding: 12px;">Cover / Replace</th>
              <th style="padding: 12px;">Book Title</th>
              <th style="padding: 12px;">Original MRP (₹)</th>
              <th style="padding: 12px;">Selling Price (₹)</th>
              <th style="padding: 12px;">Tier</th>
              <th style="padding: 12px; text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody id="erp-catalog-tbody">
            ${renderCatalogRows(catalogBooks.slice(0, 30))}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Search filter
  const searchInput = mount.querySelector('#erp-catalog-search');
  searchInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    const filtered = catalogBooks.filter(b => b.title.toLowerCase().includes(q) || b.id.toLowerCase().includes(q));
    mount.querySelector('#erp-catalog-tbody').innerHTML = renderCatalogRows(filtered.slice(0, 30));
  });

  // Delegate Row Events (Save, Cover Upload, Read)
  mount.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-erp-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-erp-action');
    const bookId = btn.getAttribute('data-book-id');
    const row = btn.closest('tr');

    if (action === 'save') {
      const title = row.querySelector('.erp-title-input').value;
      const mrp = parseFloat(row.querySelector('.erp-mrp-input').value) || 0;
      const price = parseFloat(row.querySelector('.erp-price-input').value) || 0;
      const isPaid = row.querySelector('.erp-tier-select').value === 'paid';

      btn.disabled = true;
      btn.textContent = 'Saving...';
      try {
        await updateBookRecord(bookId, {
          title,
          mrp_inr: mrp,
          price_inr: price,
          is_paid: isPaid,
          is_free: !isPaid
        });
        btn.textContent = 'Saved ✓';
        setTimeout(() => { btn.textContent = 'Save'; btn.disabled = false; }, 1500);
      } catch (err) {
        alert(err.message);
        btn.disabled = false;
        btn.textContent = 'Save';
      }
    } else if (action === 'upload-cover') {
      const fileInput = row.querySelector('.erp-cover-input');
      fileInput.click();
    }
  });

  // Handle Cover File Inputs
  mount.addEventListener('change', async (e) => {
    if (e.target.classList.contains('erp-cover-input')) {
      const file = e.target.files[0];
      const bookId = e.target.getAttribute('data-book-id');
      const row = e.target.closest('tr');
      const thumb = row.querySelector('.erp-cover-thumb');

      if (file && bookId) {
        try {
          thumb.style.opacity = '0.5';
          const newUrl = await uploadBookCoverFile(bookId, file);
          thumb.src = newUrl;
          thumb.style.opacity = '1';
          alert('Cover uploaded to Supabase Storage & updated live!');
        } catch (err) {
          alert(err.message);
          thumb.style.opacity = '1';
        }
      }
    }
  });
}

function renderCatalogRows(books) {
  return books.map(b => `
    <tr data-book-id="${b.id}" style="border-bottom: 1px solid rgba(255,255,255,0.05);">
      <td style="padding: 10px 12px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <img src="${b.cover_url || `covers/${b.id}.jpg`}" class="erp-cover-thumb" style="
            width: 42px; height: 58px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);
          " onerror="this.src='covers/cover-fallback.svg'">
          <button type="button" data-erp-action="upload-cover" data-book-id="${b.id}" style="
            background: #1f2937; border: 1px solid #374151; color: #9ca3af; font-size: 11px; padding: 4px 6px; border-radius: 4px; cursor: pointer;
          ">Replace</button>
          <input type="file" accept="image/*" class="erp-cover-input" data-book-id="${b.id}" style="display: none;">
        </div>
      </td>
      <td style="padding: 10px 12px;">
        <input type="text" class="erp-title-input" value="${b.title}" style="
          width: 100%; min-width: 220px; background: #1f2937; border: 1px solid #374151; color: #fff; padding: 6px 10px; border-radius: 6px; font-size: 0.88rem;
        ">
        <div style="font-size: 0.74rem; color: #6b7280; margin-top: 2px;">ID: ${b.id} • ${b.author}</div>
      </td>
      <td style="padding: 10px 12px;">
        <input type="number" class="erp-mrp-input" value="${b.mrp_inr || (b.is_paid ? 499 : 0)}" style="
          width: 80px; background: #1f2937; border: 1px solid #374151; color: #9ca3af; padding: 6px 8px; border-radius: 6px; font-size: 0.88rem;
        ">
      </td>
      <td style="padding: 10px 12px;">
        <input type="number" class="erp-price-input" value="${b.price_inr || (b.is_paid ? 299 : 0)}" style="
          width: 80px; background: #1f2937; border: 1px solid #374151; color: #f25c05; font-weight: 700; padding: 6px 8px; border-radius: 6px; font-size: 0.88rem;
        ">
      </td>
      <td style="padding: 10px 12px;">
        <select class="erp-tier-select" style="
          background: #1f2937; border: 1px solid #374151; color: #fff; padding: 6px 10px; border-radius: 6px; font-size: 0.82rem;
        ">
          <option value="free" ${!b.is_paid ? 'selected' : ''}>Free</option>
          <option value="paid" ${b.is_paid ? 'selected' : ''}>Paid</option>
        </select>
      </td>
      <td style="padding: 10px 12px; text-align: right;">
        <button type="button" data-erp-action="save" data-book-id="${b.id}" style="
          background: #f25c05; border: none; color: #fff; font-weight: 700; font-size: 0.82rem; padding: 6px 14px; border-radius: 6px; cursor: pointer;
        ">Save</button>
      </td>
    </tr>
  `).join('');
}

/**
 * 3. Payment Ledger & UPI Tab
 */
async function mountPaymentsTab(mount) {
  const settings = await getPaymentSettings();
  const transactions = await fetchTransactions('all');

  mount.innerHTML = `
    <div style="display: grid; grid-template-columns: 340px 1fr; gap: 24px;">
      <!-- Payment Settings Form -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px; height: fit-content;">
        <h3 style="margin: 0 0 16px; font-size: 1.15rem; color: #ffffff;">⚙️ UPI &amp; Gateway Setup</h3>
        
        <form id="erp-payment-settings-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div>
            <label style="display: block; font-size: 0.8rem; color: #9ca3af; margin-bottom: 4px;">Merchant UPI ID</label>
            <input type="text" id="erp-upi-id-input" value="${settings.upi_id || ''}" style="
              width: 100%; box-sizing: border-box; background: #1f2937; border: 1px solid #374151; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 0.88rem;
            ">
          </div>

          <div>
            <label style="display: block; font-size: 0.8rem; color: #9ca3af; margin-bottom: 4px;">UPI QR Code</label>
            <div style="display: flex; align-items: center; gap: 12px;">
              <img id="erp-qr-preview" src="${settings.upi_qr_url || 'covers/cover-fallback.svg'}" style="
                width: 72px; height: 72px; object-fit: contain; background: #fff; border-radius: 8px; padding: 4px;
              ">
              <button type="button" id="erp-upload-qr-btn" style="
                background: #1f2937; border: 1px solid #374151; color: #d1d5db; font-size: 0.8rem; padding: 8px 12px; border-radius: 6px; cursor: pointer;
              ">Upload QR</button>
              <input type="file" id="erp-qr-file-input" accept="image/*" style="display: none;">
            </div>
          </div>

          <div style="padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08);">
            <label style="display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: #d1d5db; cursor: pointer;">
              <input type="checkbox" id="erp-razorpay-toggle" ${settings.razorpay_active ? 'checked' : ''}>
              Razorpay Gateway Active
            </label>
          </div>

          <button type="submit" style="
            background: #f25c05; border: none; color: #fff; font-weight: 700; padding: 10px; border-radius: 8px; cursor: pointer; margin-top: 8px;
          ">Update Payment Settings</button>
        </form>
      </div>

      <!-- Real-Time Transaction Ledger -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <div>
            <h3 style="margin: 0; font-size: 1.15rem; color: #ffffff;">💳 Transaction Ledger (Real-Time)</h3>
            <p style="margin: 4px 0 0; font-size: 0.85rem; color: #9ca3af;">Verify direct UPI UTRs with 1-click book unlocking and issue digital invoices.</p>
          </div>
        </div>

        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.88rem; color: #d1d5db;">
            <thead>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left; color: #9ca3af; font-size: 0.78rem; text-transform: uppercase;">
                <th style="padding: 10px;">Date</th>
                <th style="padding: 10px;">Buyer Details</th>
                <th style="padding: 10px;">Book Edition</th>
                <th style="padding: 10px;">Amount</th>
                <th style="padding: 10px;">UTR / Ref ID</th>
                <th style="padding: 10px;">Status</th>
                <th style="padding: 10px; text-align: right;">Action</th>
              </tr>
            </thead>
            <tbody id="erp-tx-tbody">
              ${renderTransactionRows(transactions)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  // Attach Payment Settings Submit
  const form = mount.querySelector('#erp-payment-settings-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const upiId = mount.querySelector('#erp-upi-id-input').value;
    const rzpActive = mount.querySelector('#erp-razorpay-toggle').checked;
    try {
      await updatePaymentSettings({
        upi_id: upiId,
        razorpay_active: rzpActive
      });
      alert('Payment settings saved successfully.');
    } catch (err) {
      alert(err.message);
    }
  });

  // Upload QR code
  const uploadQrBtn = mount.querySelector('#erp-upload-qr-btn');
  const qrFileInput = mount.querySelector('#erp-qr-file-input');
  uploadQrBtn.addEventListener('click', () => qrFileInput.click());
  qrFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const qrUrl = await uploadPaymentQRImage(file);
        mount.querySelector('#erp-qr-preview').src = qrUrl;
        alert('QR code uploaded & updated live.');
      } catch (err) {
        alert(err.message);
      }
    }
  });

  // Delegate 1-Click Unlock and Invoice Print
  mount.addEventListener('click', async (e) => {
    const unlockBtn = e.target.closest('[data-erp-unlock]');
    if (unlockBtn) {
      const txId = unlockBtn.getAttribute('data-erp-unlock');
      unlockBtn.disabled = true;
      unlockBtn.textContent = 'Unlocking...';
      try {
        await unlockTransaction(txId);
        unlockBtn.parentElement.innerHTML = `<span style="color:#10b981; font-weight:700;">Unlocked ✓</span>`;
      } catch (err) {
        alert(err.message);
        unlockBtn.disabled = false;
        unlockBtn.textContent = '1-Click Unlock';
      }
    }

    const invoiceBtn = e.target.closest('[data-erp-invoice]');
    if (invoiceBtn) {
      const txId = invoiceBtn.getAttribute('data-erp-invoice');
      const tx = transactions.find(t => t.id === txId) || { id: txId, amount_inr: 299 };
      generateDigitalInvoice(tx);
    }
  });
}

function renderTransactionRows(transactions) {
  if (!transactions || !transactions.length) {
    return `<tr><td colspan="7" style="padding: 20px; text-align: center; color: #6b7280;">No transactions yet</td></tr>`;
  }

  return transactions.map(t => `
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
      <td style="padding: 10px; font-size: 0.8rem; color: #9ca3af;">
        ${new Date(t.created_at || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </td>
      <td style="padding: 10px;">
        <div style="font-weight: 600; color: #fff;">${t.buyer_name || 'Guest User'}</div>
        <div style="font-size: 0.75rem; color: #9ca3af;">${t.buyer_email || 'N/A'}</div>
      </td>
      <td style="padding: 10px; font-weight: 500;">
        ${t.book_id ? t.book_id.replace(/-/g, ' ') : 'Sanctuary Edition'}
      </td>
      <td style="padding: 10px; font-weight: 700; color: #10b981;">
        ₹${t.amount_inr}
      </td>
      <td style="padding: 10px; font-family: monospace; font-size: 0.8rem; color: #fbbf24;">
        ${t.utr_or_ref_id || 'N/A'}
      </td>
      <td style="padding: 10px;">
        <span style="
          display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 11px; font-weight: 700;
          background: ${t.status === 'verified' ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)'};
          color: ${t.status === 'verified' ? '#10b981' : '#f59e0b'};
        ">
          ${t.status ? t.status.toUpperCase() : 'PENDING'}
        </span>
      </td>
      <td style="padding: 10px; text-align: right;">
        <div style="display: flex; gap: 6px; justify-content: flex-end;">
          ${t.status !== 'verified' ? `
            <button type="button" data-erp-unlock="${t.id}" style="
              background: #10b981; border: none; color: #fff; font-weight: 700; font-size: 0.78rem; padding: 5px 10px; border-radius: 6px; cursor: pointer;
            ">1-Click Unlock</button>
          ` : `
            <button type="button" data-erp-invoice="${t.id}" style="
              background: #1f2937; border: 1px solid #374151; color: #d1d5db; font-size: 0.78rem; padding: 5px 10px; border-radius: 6px; cursor: pointer;
            ">Invoice</button>
          `}
        </div>
      </td>
    </tr>
  `).join('');
}

/**
 * 4. Marketing & Coupons Tab
 */
async function mountMarketingTab(mount) {
  const coupons = await fetchCoupons();

  mount.innerHTML = `
    <div style="display: grid; grid-template-columns: 340px 1fr; gap: 24px;">
      <!-- Create Coupon Form -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px; height: fit-content;">
        <h3 style="margin: 0 0 16px; font-size: 1.15rem; color: #ffffff;">🎟️ Create Promo Coupon</h3>
        <form id="erp-coupon-form" style="display: flex; flex-direction: column; gap: 14px;">
          <div>
            <label style="display: block; font-size: 0.8rem; color: #9ca3af; margin-bottom: 4px;">Promo Code</label>
            <input type="text" id="erp-coupon-code" placeholder="e.g. LIREA50" required style="
              width: 100%; box-sizing: border-box; background: #1f2937; border: 1px solid #374151; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 0.88rem; text-transform: uppercase;
            ">
          </div>

          <div>
            <label style="display: block; font-size: 0.8rem; color: #9ca3af; margin-bottom: 4px;">Discount Percentage (%)</label>
            <input type="number" id="erp-coupon-discount" placeholder="50" min="1" max="100" required style="
              width: 100%; box-sizing: border-box; background: #1f2937; border: 1px solid #374151; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 0.88rem;
            ">
          </div>

          <div>
            <label style="display: block; font-size: 0.8rem; color: #9ca3af; margin-bottom: 4px;">Banner Announcement Text</label>
            <textarea id="erp-coupon-banner" rows="3" placeholder="Flash Sale announcement banner on storefront..." style="
              width: 100%; box-sizing: border-box; background: #1f2937; border: 1px solid #374151; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 0.85rem;
            "></textarea>
          </div>

          <button type="submit" style="
            background: #f25c05; border: none; color: #fff; font-weight: 700; padding: 10px; border-radius: 8px; cursor: pointer; margin-top: 6px;
          ">Publish Promo Code</button>
        </form>
      </div>

      <!-- Active Coupons List -->
      <div style="background: #111827; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 24px;">
        <h3 style="margin: 0 0 16px; font-size: 1.15rem; color: #ffffff;">Active Storefront Promo Codes</h3>
        <div style="display: flex; flex-direction: column; gap: 12px;">
          ${coupons.map(c => `
            <div style="padding: 16px; background: #1f2937; border-radius: 10px; border-left: 4px solid #10b981; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-weight: 800; font-size: 1.1rem; color: #fff; letter-spacing: 1px;">${c.code}</span>
                  <span style="background: rgba(16,185,129,0.15); color: #10b981; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 4px;">
                    ${c.discount_pct}% OFF
                  </span>
                </div>
                <div style="font-size: 0.82rem; color: #9ca3af; margin-top: 4px;">${c.banner_text || 'Standard discount coupon'}</div>
              </div>
              <div style="text-align: right; font-size: 0.8rem; color: #6b7280;">
                <div>Used: <strong style="color: #fff;">${c.used_count || 0}</strong> / ${c.max_uses || '∞'}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  // Handle Coupon Submit
  const couponForm = mount.querySelector('#erp-coupon-form');
  couponForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const code = mount.querySelector('#erp-coupon-code').value;
    const discount = mount.querySelector('#erp-coupon-discount').value;
    const banner = mount.querySelector('#erp-coupon-banner').value;

    try {
      await saveCoupon({
        code,
        discount_pct: discount,
        banner_text: banner,
        is_active: true
      });
      alert(`Coupon ${code} successfully activated!`);
      renderCompleteERP();
    } catch (err) {
      alert(err.message);
    }
  });
}

// Bind to window for global invocation
if (typeof window !== 'undefined') {
  window.renderCompleteERP = renderCompleteERP;
}
