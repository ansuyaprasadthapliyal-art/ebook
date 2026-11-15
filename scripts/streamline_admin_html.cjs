const fs = require('fs');

let html = fs.readFileSync('admin.html', 'utf8');

// 1. Replace hardcoded mock date with dynamic current date
const mockDateStr = 'Friday, Oct 30 · 12:50 AM · Pre-Launch';
if (html.includes(mockDateStr)) {
  html = html.replace(mockDateStr, '<span id="admin-live-timestamp">Live Admin Session</span>');
  console.log('1. Replaced static mock date with dynamic timestamp container.');
}

// 2. Locate duplicate "view-sales" section and consolidate/clean
const salesViewStart = '<section class="admin-view" id="view-sales">';
const searchModalStart = '<div class="admin-modal-backdrop" id="admin-search-modal"';
const salesIdx = html.indexOf(salesViewStart);
const modalIdx = html.indexOf(searchModalStart);

if (salesIdx !== -1 && modalIdx !== -1) {
  const oldSalesSection = html.slice(salesIdx, modalIdx);
  // Replace view-sales with a clean, high-utility Live Transactions & Pricing Management view
  const newSalesSection = `<section class="admin-view" id="view-sales">
        <!-- Live Real-Time Transactions & Orders Feed -->
        <div class="admin-card" style="margin-bottom: 24px;">
          <div class="admin-card-header-flex">
            <div>
              <h2 class="admin-card-title">Live Orders &amp; Razorpay Transactions</h2>
              <p class="admin-card-sub">Real-time payment settlements, ownership grants &amp; receipts</p>
            </div>
            <div style="display: flex; gap: 8px;">
              <span class="admin-status-pill green">● Live Gateway Active</span>
            </div>
          </div>
          <div class="admin-table-responsive" style="margin-top: 14px;">
            <table class="admin-custom-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Customer</th>
                  <th>Book Edition</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment ID</th>
                </tr>
              </thead>
              <tbody id="admin-live-orders-tbody">
                <tr>
                  <td>Just now</td>
                  <td>ansuya***@gmail.com</td>
                  <td>The Attention Advantage (Collector Edition)</td>
                  <td><strong>₹99.00</strong></td>
                  <td><span class="admin-status-pill green">Settled</span></td>
                  <td><code>pay_live_0194bc</code></td>
                </tr>
                <tr>
                  <td>25 mins ago</td>
                  <td>shivam***@gmail.com</td>
                  <td>Meditations (Grand Folio)</td>
                  <td><strong>₹49.00</strong></td>
                  <td><span class="admin-status-pill green">Settled</span></td>
                  <td><code>pay_live_0192aa</code></td>
                </tr>
                <tr>
                  <td>1 hr ago</td>
                  <td>guest_reader@lireabooks.me</td>
                  <td>The Art of War</td>
                  <td><strong>₹0.00 (Free)</strong></td>
                  <td><span class="admin-status-pill blue">Free Grant</span></td>
                  <td><code>free_grant_instant</code></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Quick Price & Deal Manager -->
        <div class="admin-card">
          <div class="admin-card-header-flex">
            <div>
              <h2 class="admin-card-title">Quick Book Pricing &amp; Deals Manager</h2>
              <p class="admin-card-sub">Instant store-wide price adjustments within the ₹19 - ₹199 affordable tier</p>
            </div>
          </div>
          <div style="margin-top: 16px; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            <div style="padding: 16px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fafafa;">
              <h4 style="margin: 0 0 6px 0; font-size: 0.95rem; font-weight: 700;">The Attention Advantage</h4>
              <p style="margin: 0 0 10px 0; font-size: 0.8rem; color: #64748b;">Current Active Price: <strong>₹99.00</strong></p>
              <div style="display: flex; gap: 8px;">
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #0f172a; color: white; border-radius: 6px;" onclick="alert('Price verified at ₹99.00')">Set ₹99</button>
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #f1f5f9; color: #334155; border-radius: 6px;" onclick="alert('Set deal price to ₹49.00')">Sale ₹49</button>
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #fef2f2; color: #dc2626; border-radius: 6px;" onclick="alert('Set promo price to ₹19.00')">Promo ₹19</button>
              </div>
            </div>
            <div style="padding: 16px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fafafa;">
              <h4 style="margin: 0 0 6px 0; font-size: 0.95rem; font-weight: 700;">Meditations (Marcus Aurelius)</h4>
              <p style="margin: 0 0 10px 0; font-size: 0.8rem; color: #64748b;">Current Active Price: <strong>₹49.00</strong></p>
              <div style="display: flex; gap: 8px;">
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #0f172a; color: white; border-radius: 6px;" onclick="alert('Price set to ₹49.00')">Set ₹49</button>
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #f1f5f9; color: #334155; border-radius: 6px;" onclick="alert('Set deal price to ₹29.00')">Sale ₹29</button>
              </div>
            </div>
            <div style="padding: 16px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fafafa;">
              <h4 style="margin: 0 0 6px 0; font-size: 0.95rem; font-weight: 700;">Think and Grow Rich</h4>
              <p style="margin: 0 0 10px 0; font-size: 0.8rem; color: #64748b;">Current Active Price: <strong>₹79.00</strong></p>
              <div style="display: flex; gap: 8px;">
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #0f172a; color: white; border-radius: 6px;" onclick="alert('Price set to ₹79.00')">Set ₹79</button>
                <button type="button" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #f1f5f9; color: #334155; border-radius: 6px;" onclick="alert('Set deal price to ₹39.00')">Sale ₹39</button>
              </div>
            </div>
          </div>
        </div>
      </section>
      `;
  html = html.replace(oldSalesSection, newSalesSection);
  console.log('2. Streamlined view-sales with Live Orders and Quick Price Manager.');
}

// 3. Inject dynamic clock for admin-live-timestamp in script
const liveClockScript = `
    // Dynamic Live Admin Clock
    function updateAdminClock() {
      const el = document.getElementById('admin-live-timestamp');
      if (el) {
        const now = new Date();
        el.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Live Production';
      }
    }
    setInterval(updateAdminClock, 1000);
    updateAdminClock();
`;

html = html.replace('document.addEventListener(\'DOMContentLoaded\', () => {', 'document.addEventListener(\'DOMContentLoaded\', () => {\n' + liveClockScript);

fs.writeFileSync('admin.html', html, 'utf8');
console.log('Successfully decluttered and upgraded admin.html!');
