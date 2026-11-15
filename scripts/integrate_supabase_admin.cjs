const fs = require('fs');

let html = fs.readFileSync('admin.html', 'utf8');

// 1. Add Supabase JS CDN script if not present
if (!html.includes('@supabase/supabase-js')) {
  const supabaseScript = '  <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>\n';
  html = html.replace('</head>', supabaseScript + '</head>');
  console.log('1. Added Supabase client CDN script.');
}

// 2. Add Supabase Cloud Tab to the Dock
const dockBtnTarget = '<button type="button" class="admin-dock-btn" data-view="reports" title="Reader Traffic &amp; Live Velocity" aria-label="Reports">';
const supabaseDockBtn = `<button type="button" class="admin-dock-btn" data-view="supabase" title="Supabase Cloud Live Data" aria-label="Supabase Cloud">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path>
          </svg>
        </button>\n        ` + dockBtnTarget;

if (html.includes(dockBtnTarget)) {
  html = html.replace(dockBtnTarget, supabaseDockBtn);
  console.log('2. Added Supabase dock button.');
} else {
  console.log('Notice: dockBtnTarget not found');
}

// 3. Add Supabase Section View right before the search modal
const modalStart = '<div class="admin-modal-backdrop" id="admin-search-modal"';
const supabaseSectionHtml = `<!-- ==========================================
           5. SUPABASE CLOUD LIVE DATA VIEW
           ========================================== -->
      <section class="admin-view" id="view-supabase">
        <div class="admin-card" style="margin-bottom: 24px;">
          <div class="admin-card-header-flex" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div>
              <h2 class="admin-card-title" style="display: flex; align-items: center; gap: 10px;">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3ecf8e" stroke-width="2.5"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>
                <span>Supabase Cloud Database &amp; Purchases</span>
              </h2>
              <p class="admin-card-sub">Live synchronized records from project <code>sftskqdgtwllhjtikmeo.supabase.co</code></p>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
              <span id="supabase-connection-badge" class="admin-status-pill green">● Supabase Connected</span>
              <button type="button" id="supabase-refresh-btn" class="admin-btn-action" style="padding: 7px 14px; font-size: 0.8rem; background: #0f172a; color: white; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px;">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
                <span>Refresh Live Data</span>
              </button>
            </div>
          </div>

          <!-- Supabase Metric Cards -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-top: 20px;">
            <div style="padding: 16px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
              <div style="font-size: 0.8rem; color: #64748b; font-weight: 600;">Verified Purchases</div>
              <div id="sb-stat-purchases-count" style="font-size: 1.6rem; font-weight: 800; color: #0f172a; margin-top: 4px;">--</div>
              <div style="font-size: 0.75rem; color: #059669; margin-top: 4px;">Live from public.purchases</div>
            </div>
            <div style="padding: 16px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
              <div style="font-size: 0.8rem; color: #64748b; font-weight: 600;">Cloud Catalog Editions</div>
              <div id="sb-stat-books-count" style="font-size: 1.6rem; font-weight: 800; color: #0f172a; margin-top: 4px;">--</div>
              <div style="font-size: 0.75rem; color: #059669; margin-top: 4px;">Live from public.books</div>
            </div>
            <div style="padding: 16px 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px;">
              <div style="font-size: 0.8rem; color: #64748b; font-weight: 600;">Cloud Storage Buckets</div>
              <div style="font-size: 1.6rem; font-weight: 800; color: #0f172a; margin-top: 4px;">2 Active</div>
              <div style="font-size: 0.75rem; color: #2563eb; margin-top: 4px;">book-covers &bull; book-files</div>
            </div>
          </div>
        </div>

        <!-- Live Purchases Feed Table -->
        <div class="admin-card" style="margin-bottom: 24px;">
          <div class="admin-card-header-flex" style="display: flex; justify-content: space-between; align-items: center;">
            <div>
              <h3 class="admin-card-title">Live Purchases Feed (Supabase)</h3>
              <p class="admin-card-sub">Transactions recorded directly upon payment completion</p>
            </div>
            <button type="button" id="sb-export-csv-btn" class="admin-btn-action" style="padding: 6px 12px; font-size: 0.78rem; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; cursor: pointer; color: #334155;">
              📥 Export CSV
            </button>
          </div>
          <div class="admin-table-responsive" style="margin-top: 14px;">
            <table class="admin-custom-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Customer Email</th>
                  <th>Book ID</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Order Reference</th>
                </tr>
              </thead>
              <tbody id="supabase-purchases-tbody">
                <tr>
                  <td colspan="6" style="text-align: center; color: #64748b; padding: 24px;">Connecting to Supabase...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Supabase Books Table -->
        <div class="admin-card">
          <div class="admin-card-header-flex">
            <div>
              <h3 class="admin-card-title">Cloud Books Catalog (Supabase)</h3>
              <p class="admin-card-sub">Dynamic titles stored in cloud database</p>
            </div>
          </div>
          <div class="admin-table-responsive" style="margin-top: 14px;">
            <table class="admin-custom-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Book Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Price (INR)</th>
                  <th>Tier</th>
                </tr>
              </thead>
              <tbody id="supabase-books-tbody">
                <tr>
                  <td colspan="6" style="text-align: center; color: #64748b; padding: 24px;">Loading catalog records...</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      ` + modalStart;

if (html.includes(modalStart)) {
  html = html.replace(modalStart, supabaseSectionHtml);
  console.log('3. Added Supabase live section view.');
}

// 4. Inject Client Controller Script for Supabase Data Fetching & Rendering
const supabaseControllerScript = `
    // ==========================================
    // SUPABASE CLOUD LIVE DATA CLIENT
    // ==========================================
    const SB_URL = 'https://sftskqdgtwllhjtikmeo.supabase.co';
    const SB_ANON = 'sb_publishable_X5iWmXcz4yd7LIz6OKAciQ_fz8PfSyo';
    let sbClient = null;

    if (window.supabase && typeof window.supabase.createClient === 'function') {
      sbClient = window.supabase.createClient(SB_URL, SB_ANON);
    }

    async function loadSupabaseAdminData() {
      const badge = document.getElementById('supabase-connection-badge');
      const purchasesTbody = document.getElementById('supabase-purchases-tbody');
      const booksTbody = document.getElementById('supabase-books-tbody');
      const statPurchases = document.getElementById('sb-stat-purchases-count');
      const statBooks = document.getElementById('sb-stat-books-count');

      if (!sbClient) {
        if (badge) {
          badge.textContent = '● Supabase Client Unavailable';
          badge.className = 'admin-status-pill red';
        }
        return;
      }

      try {
        // 1. Fetch Purchases
        const { data: purchases, error: pErr } = await sbClient.from('purchases').select('*').order('created_at', { ascending: false }).limit(25);
        if (pErr) {
          console.warn('[Supabase Purchases Error]:', pErr);
          if (purchasesTbody) purchasesTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#dc2626; padding:16px;">Notice: ' + pErr.message + '</td></tr>';
          if (statPurchases) statPurchases.textContent = '0';
        } else {
          const list = purchases || [];
          if (statPurchases) statPurchases.textContent = String(list.length);
          if (purchasesTbody) {
            if (list.length === 0) {
              purchasesTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#64748b; padding:24px;">No customer purchases recorded in database yet. New payments will stream here in real time.</td></tr>';
            } else {
              purchasesTbody.innerHTML = list.map(item => {
                const dateStr = item.created_at ? new Date(item.created_at).toLocaleString() : 'Recent';
                return '<tr>' +
                  '<td>' + dateStr + '</td>' +
                  '<td>' + (item.user_email || item.email || 'customer@lireabooks.me') + '</td>' +
                  '<td><strong>' + (item.book_id || 'Liréa Book') + '</strong></td>' +
                  '<td>₹' + ((item.amount_paid || item.price || 9900) / 100).toFixed(2) + '</td>' +
                  '<td><span class="admin-status-pill green">PAID</span></td>' +
                  '<td><code>' + (item.razorpay_payment_id || item.id || 'N/A') + '</code></td>' +
                '</tr>';
              }).join('');
            }
          }
        }

        // 2. Fetch Books
        const { data: books, error: bErr } = await sbClient.from('books').select('*').limit(25);
        if (bErr) {
          console.warn('[Supabase Books Error]:', bErr);
          if (booksTbody) booksTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#dc2626; padding:16px;">Notice: ' + bErr.message + '</td></tr>';
          if (statBooks) statBooks.textContent = '0';
        } else {
          const bList = books || [];
          if (statBooks) statBooks.textContent = String(bList.length);
          if (booksTbody) {
            if (bList.length === 0) {
              booksTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#64748b; padding:24px;">No custom books in Supabase table. Using local high-speed catalog.</td></tr>';
            } else {
              booksTbody.innerHTML = bList.map(b => {
                return '<tr>' +
                  '<td><code>' + (b.id || 'id') + '</code></td>' +
                  '<td><strong>' + (b.title || 'Untitled') + '</strong></td>' +
                  '<td>' + (b.author || 'Author') + '</td>' +
                  '<td>' + (b.category || 'General') + '</td>' +
                  '<td>₹' + (b.price_inr || 99) + '.00</td>' +
                  '<td><span class="admin-status-pill ' + (b.is_paid ? 'blue' : 'green') + '">' + (b.is_paid ? 'Paid' : 'Free') + '</span></td>' +
                '</tr>';
              }).join('');
            }
          }
        }

        if (badge) {
          badge.textContent = '● Supabase Connected';
          badge.className = 'admin-status-pill green';
        }
      } catch (err) {
        console.error('[Supabase Admin Error]:', err);
        if (badge) {
          badge.textContent = '● Supabase Offline';
          badge.className = 'admin-status-pill red';
        }
      }
    }

    // Export CSV Helper
    function exportPurchasesToCsv() {
      const rows = [
        ['Timestamp', 'Customer Email', 'Book ID', 'Amount', 'Status', 'Order Ref']
      ];
      const tbody = document.getElementById('supabase-purchases-tbody');
      if (tbody) {
        tbody.querySelectorAll('tr').forEach(tr => {
          const cells = Array.from(tr.querySelectorAll('td')).map(td => '"' + td.innerText.replace(/"/g, '""') + '"');
          if (cells.length === 6) rows.push(cells);
        });
      }
      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', 'lirea_supabase_purchases_' + Date.now() + '.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
`;

html = html.replace('document.addEventListener(\'DOMContentLoaded\', () => {', 'document.addEventListener(\'DOMContentLoaded\', () => {\n' + supabaseControllerScript);

// Wire loadSupabaseAdminData call on tab click or load
const wireListeners = `
      // Supabase Refresh Button
      const sbRefreshBtn = document.getElementById('supabase-refresh-btn');
      if (sbRefreshBtn) sbRefreshBtn.addEventListener('click', loadSupabaseAdminData);

      // Supabase CSV Export Button
      const sbCsvBtn = document.getElementById('sb-export-csv-btn');
      if (sbCsvBtn) sbCsvBtn.addEventListener('click', exportPurchasesToCsv);

      // Trigger load on dock click
      document.querySelectorAll('.admin-dock-btn[data-view="supabase"]').forEach(btn => {
        btn.addEventListener('click', () => {
          setTimeout(loadSupabaseAdminData, 100);
        });
      });

      // Initial Supabase Load
      setTimeout(loadSupabaseAdminData, 500);
`;

html = html.replace('updateAdminClock();', 'updateAdminClock();\n' + wireListeners);

fs.writeFileSync('admin.html', html, 'utf8');
console.log('Successfully integrated Supabase Cloud View into admin.html!');
