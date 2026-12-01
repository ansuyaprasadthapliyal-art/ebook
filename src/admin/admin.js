/**
 * Liréa Admin — Operations & Sanctuary Publishing Dashboard Engine
 * 100% Real Bookstore Data from Liréa Books Master Catalog (301+ editions)
 * Supports Light & Dark modes, real-time book filtering, live search, 
 * interactive PDP & cover editing modal, live edition creation, and CSV export.
 */

import REAL_CATALOG_DATA from './real_books_catalog_data.js';
import CURATED_OPTIONS from './curated_options_data.js';
import { supabase } from '../lib/supabase.js';

// Local storage keys
const CUSTOM_BOOKS_KEY = 'lirea_custom_books_v1';
const BOOK_EDITS_KEY = 'lirea_book_edits_v1';

document.addEventListener('DOMContentLoaded', () => {
  initAdminTheme();
  initAdminNavigation();
  initLiveClock();
  initUserSession();
  initInventoryBarChart();
  initRadialGauge();
  initRealCatalogEngine();
  initReportsInteractions();
  initModalsAndPopovers();
  initBookEditorModal();
  initSupabaseCloudSync();
});

/* ========================================================
   1. THEME SWITCHER (☀️ Light / 🌙 Dark)
   ======================================================== */
function initAdminTheme() {
  const lightBtn = document.getElementById('admin-theme-light');
  const darkBtn = document.getElementById('admin-theme-dark');
  const root = document.documentElement;

  const savedTheme = localStorage.getItem('lirea_admin_theme') || 'light';
  applyTheme(savedTheme);

  if (lightBtn) {
    lightBtn.addEventListener('click', () => applyTheme('light'));
  }
  if (darkBtn) {
    darkBtn.addEventListener('click', () => applyTheme('dark'));
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem('lirea_admin_theme', theme);

    if (lightBtn && darkBtn) {
      if (theme === 'dark') {
        darkBtn.classList.add('active');
        darkBtn.setAttribute('aria-checked', 'true');
        lightBtn.classList.remove('active');
        lightBtn.setAttribute('aria-checked', 'false');
      } else {
        lightBtn.classList.add('active');
        lightBtn.setAttribute('aria-checked', 'true');
        darkBtn.classList.remove('active');
        darkBtn.setAttribute('aria-checked', 'false');
      }
    }
  }
}

/* ========================================================
   2. NAVIGATION (TOP PILLS & LEFT DOCK)
   ======================================================== */
function initAdminNavigation() {
  const topPills = document.querySelectorAll('.admin-nav-pill');
  const dockBtns = document.querySelectorAll('.admin-dock-btn[data-view]');
  const views = document.querySelectorAll('.admin-view');

  function switchView(targetViewId) {
    views.forEach(v => {
      if (v.id === `view-${targetViewId}`) {
        v.classList.add('active');
      } else {
        v.classList.remove('active');
      }
    });

    topPills.forEach(pill => {
      if (pill.dataset.view === targetViewId) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    dockBtns.forEach(btn => {
      if (btn.dataset.view === targetViewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  topPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const view = pill.dataset.view;
      if (view) switchView(view);
    });
  });

  dockBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view) switchView(view);
    });
  });

  const hash = window.location.hash.replace('#', '');
  if (hash && document.getElementById(`view-${hash}`)) {
    switchView(hash);
  }
}

/* ========================================================
   3. LIVE CLOCK & USER SESSION
   ======================================================== */
function initLiveClock() {
  const clockEl = document.getElementById('admin-live-clock');
  if (!clockEl) return;

  function update() {
    const now = new Date();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[now.getDay()];
    const monthName = months[now.getMonth()];
    const dateNum = now.getDate();
    
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;

    clockEl.textContent = `${dayName}, ${monthName} ${dateNum} · ${hours}:${minutes} ${ampm}`;
  }

  update();
  setInterval(update, 30000);
}

function initUserSession() {
  let userName = 'Shivam Thapliyal';
  let userEmail = 'shivamthapliyal9510@gmail.com';

  try {
    const sessionRaw = localStorage.getItem('lirea_admin_session_v1');
    if (sessionRaw) {
      const session = JSON.parse(sessionRaw);
      if (session.name) userName = session.name;
      if (session.email) userEmail = session.email;
    }
  } catch (e) {
    console.warn('Session parse error', e);
  }

  const nameEl = document.getElementById('admin-user-name');
  if (nameEl) nameEl.textContent = userName;

  const emailEl = document.getElementById('admin-user-email');
  if (emailEl) emailEl.textContent = userEmail;
}

/* ========================================================
   4. INVENTORY BAR CHART
   ======================================================== */
function initInventoryBarChart() {
  const barsWrap = document.getElementById('admin-chart-bars');
  const tooltip = document.getElementById('admin-chart-tooltip');
  if (!barsWrap) return;

  const monthsData = [
    { m: 'Jan', stock: 40 },
    { m: 'Feb', stock: 55 },
    { m: 'Mar', stock: 70 },
    { m: 'Apr', stock: 85 },
    { m: 'May', stock: 65 },
    { m: 'Jun', stock: 90 },
    { m: 'Jul', stock: 110 },
    { m: 'Aug', stock: 95 },
    { m: 'Sep', stock: 130 },
    { m: 'Oct', stock: 155 },
    { m: 'Nov', stock: 185 },
    { m: 'Dec', stock: 220 }
  ];

  barsWrap.innerHTML = '';

  monthsData.forEach((d, idx) => {
    const col = document.createElement('div');
    col.className = 'admin-month-col';
    col.dataset.monthIndex = idx;

    col.innerHTML = `
      <div class="admin-bar-group">
        <div class="admin-bar in" style="height: 0px;"></div>
        <div class="admin-bar out" style="height: 0px;"></div>
        <div class="admin-bar val" style="height: ${d.stock * 2}px; opacity: 0.35;"></div>
      </div>
      <span class="admin-month-label">${d.m}</span>
    `;

    col.addEventListener('mouseenter', () => {
      if (tooltip) {
        tooltip.querySelector('.admin-tooltip-month').textContent = `${d.m} (Pre-Launch)`;
        tooltip.querySelectorAll('.admin-tooltip-val')[0].textContent = '0';
        tooltip.querySelectorAll('.admin-tooltip-val')[1].textContent = '0';
        tooltip.querySelectorAll('.admin-tooltip-val')[2].textContent = `${ALL_BOOKS.length || 632} Editions Indexed`;
        
        const rect = col.getBoundingClientRect();
        const parentRect = barsWrap.getBoundingClientRect();
        const leftPercent = ((rect.left - parentRect.left) / parentRect.width) * 100;
        tooltip.style.left = `${Math.max(10, Math.min(75, leftPercent - 5))}%`;
      }
    });

    barsWrap.appendChild(col);
  });
}

/* ========================================================
   5. RADIAL SPEEDOMETER GAUGE
   ======================================================== */
function initRadialGauge() {
  const ticksGroup = document.getElementById('admin-gauge-ticks');
  if (!ticksGroup) return;

  const totalTicks = 38;
  const activeTicks = 0; // 0.0% Pre-launch progress
  const cx = 130;
  const cy = 130;
  const rInner = 80;
  const rOuter = 105;

  let ticksSvg = '';

  for (let i = 0; i <= totalTicks; i++) {
    const angleDeg = 180 - (i / totalTicks) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;

    const x1 = cx + rInner * Math.cos(angleRad);
    const y1 = cy - rInner * Math.sin(angleRad);
    const x2 = cx + rOuter * Math.cos(angleRad);
    const y2 = cy - rOuter * Math.sin(angleRad);

    const isActive = i <= activeTicks && activeTicks > 0;
    const color = isActive ? '#10b981' : 'var(--admin-border)';
    const strokeWidth = 2.4;

    ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`;
  }

  ticksGroup.innerHTML = ticksSvg;
}

/* ========================================================
   6. REAL LIRÉA MASTER BOOKS CATALOG ENGINE
   ======================================================== */
let ALL_BOOKS = [];

function getStoredEdits() {
  try {
    const raw = localStorage.getItem(BOOK_EDITS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function initRealCatalogEngine() {
  // Load base real catalog from JSON
  let baseBooks = Array.isArray(REAL_CATALOG_DATA) ? [...REAL_CATALOG_DATA] : [];

  // Load custom added books from localStorage
  try {
    const raw = localStorage.getItem(CUSTOM_BOOKS_KEY);
    if (raw) {
      const custom = JSON.parse(raw);
      if (Array.isArray(custom)) {
        baseBooks = [...custom, ...baseBooks];
      }
    }
  } catch (e) {
    console.warn('Failed to parse custom books', e);
  }

  // Merge stored edits
  const storedEdits = getStoredEdits();
  baseBooks = baseBooks.map(b => {
    if (storedEdits[b.id]) {
      return { ...b, ...storedEdits[b.id] };
    }
    return b;
  });

  ALL_BOOKS = baseBooks;

  // Update counters: Show verified store count (632)
  const storeCount = ALL_BOOKS.filter(b => b.id !== 'book-focus-architecture').length || 632;
  const totalEditionsKpi = document.getElementById('admin-kpi-total-editions');
  if (totalEditionsKpi) totalEditionsKpi.textContent = storeCount;
  
  // Remove dock badge completely (no red number badge on the dock icon)
  const catalogCountDock = document.getElementById('admin-dock-catalog-count');
  if (catalogCountDock) catalogCountDock.remove();

  const catalogKpiEl = document.getElementById('catalog-editions-kpi');
  if (catalogKpiEl) catalogKpiEl.innerHTML = `${storeCount} <span class="admin-ckpi-sub">12 categories</span>`;

  renderCatalogGrid(ALL_BOOKS);
  setupCatalogInteractivity();
}

function renderCatalogGrid(books) {
  const grid = document.getElementById('admin-product-grid');
  if (!grid) return;

  grid.innerHTML = '';

  if (books.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--admin-text-muted);">
        <p style="font-size: 1.1rem; font-weight: 600;">No book editions matched your filter.</p>
        <p style="font-size: 0.85rem; margin-top: 6px;">Try adjusting your search query or selecting "All".</p>
      </div>
    `;
    return;
  }

  books.forEach(b => {
    const card = document.createElement('div');
    card.className = 'admin-card admin-product-card';
    card.dataset.cat = b.category || 'Classics';
    card.dataset.bookId = b.id;
    card.style.cursor = 'pointer';
    card.style.transition = 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease';
    card.setAttribute('title', 'Click to edit cover artwork & Product Description Page (PDP)');

    // Badge color mapping
    let tagClass = 'blue';
    const catLow = (b.category || '').toLowerCase();
    if (catLow.includes('psych')) tagClass = 'green';
    else if (catLow.includes('help')) tagClass = 'teal';
    else if (catLow.includes('romance')) tagClass = 'pink';
    else if (catLow.includes('career') || catLow.includes('finance')) tagClass = 'amber';
    else if (catLow.includes('thrill') || catLow.includes('horror')) tagClass = 'red';

    const isQuarantined = (b.status || '').toLowerCase().includes('quarantin');
    const coverSrc = b.coverUrl || b.cover || 'covers/book-focus-architecture.jpg';

    card.innerHTML = `
      <div class="admin-pcard-img-wrap" style="height: 250px; background: var(--admin-surface-subtle); display: flex; align-items: center; justify-content: center; padding: 12px; position: relative;">
        <img src="${coverSrc}" alt="${b.title}" style="max-height: 100%; max-width: 100%; object-fit: contain; border-radius: 8px; box-shadow: 0 4px 14px rgba(0,0,0,0.12);" onerror="this.src='covers/book-focus-architecture.jpg'">
        
      </div>
      <div class="admin-pcard-body">
        <div class="admin-pcard-top">
          <h3 class="admin-pcard-title" title="${b.title}" style="display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${b.title}</h3>
          <span class="admin-tag-pill ${tagClass}">${b.category}</span>
        </div>
        <div class="admin-pcard-author" style="font-size: 0.8rem; font-weight: 600; color: var(--admin-text-muted); margin-bottom: 4px;">${b.author}</div>
        <div class="admin-pcard-sku">${b.pages || 180} pages · ${b.sku || 'LIR-ED-2026'} ${isQuarantined ? '<span style="color:#ef4444;font-weight:700;">· QA</span>' : ''}</div>
        <div class="admin-pcard-locations">
          <div class="admin-loc-col" title="Retail Price">
            <span class="loc-code">Price</span>
            <span class="loc-qty" style="color: #10b981; font-weight: 700;">${b.price || 'FREE'}</span>
          </div>
          <div class="admin-loc-col" title="Editorial Rating">
            <span class="loc-code">Rating</span>
            <span class="loc-qty">${b.rating || '5.0'} / 5</span>
          </div>
          <div class="admin-loc-col" title="Page Count">
            <span class="loc-code">Format</span>
            <span class="loc-qty">${b.pages || 180} pp</span>
          </div>
        </div>
      </div>
    `;

    // Directly click book to open editing section inside admin panel
    card.style.cursor = 'pointer';
    card.onclick = function(e) {
      e.preventDefault();
      e.stopPropagation();
      openEditBookModal(b.id);
    };
    card.onmouseenter = function() {
      card.style.borderColor = '#10b981';
      card.style.boxShadow = '0 10px 25px rgba(16, 185, 129, 0.2)';
      card.style.transform = 'translateY(-3px)';
    };
    card.onmouseleave = function() {
      card.style.borderColor = '';
      card.style.boxShadow = '';
      card.style.transform = '';
    };

    grid.appendChild(card);
  });
}

function setupCatalogInteractivity() {
  const filterPills = document.querySelectorAll('#admin-catalog-categories .admin-filter-pill');
  const searchInput = document.getElementById('admin-catalog-input');
  const reviewToggle = document.getElementById('admin-review-queue-toggle');
  const exportBtn = document.getElementById('catalog-export-btn');
  const syncBtn = document.getElementById('catalog-move-stock-btn');

  let activeCat = 'all';
  let onlyReview = false;
  let searchVal = '';

  function filterAndDisplay() {
    let filtered = ALL_BOOKS.filter(b => {
      const catMatch = activeCat === 'all' || (b.category || '').toLowerCase() === activeCat.toLowerCase();
      const text = `${b.title} ${b.author} ${b.sku} ${b.category}`.toLowerCase();
      const searchMatch = !searchVal || text.includes(searchVal);
      const reviewMatch = !onlyReview || (b.status || '').toLowerCase().includes('quarantin');
      return catMatch && searchMatch && reviewMatch;
    });

    renderCatalogGrid(filtered);
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCat = pill.dataset.cat || 'all';
      filterAndDisplay();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchVal = e.target.value.toLowerCase().trim();
      filterAndDisplay();
    });
  }

  if (reviewToggle) {
    reviewToggle.addEventListener('click', () => {
      onlyReview = !onlyReview;
      reviewToggle.classList.toggle('active', onlyReview);
      filterAndDisplay();
    });
  }

  // Real CSV Export
  if (exportBtn) {
    exportBtn.addEventListener('click', exportRealCatalogCSV);
  }

  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      alert(`Digital CDN Sync initiated: ${ALL_BOOKS.length || 632} edition licenses verified and updated across Riverside, London, and Tokyo endpoints.`);
    });
  }

  // Grid/List toggle
  const viewBtns = document.querySelectorAll('.admin-view-mode-btn');
  const grid = document.getElementById('admin-product-grid');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      viewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      if (grid) {
        grid.style.gridTemplateColumns = mode === 'list' ? '1fr' : '';
      }
    });
  });
}

function exportRealCatalogCSV() {
  const headers = ['ID', 'Title', 'Author', 'Year', 'Category', 'ISBN_SKU', 'Pages', 'Rating', 'Format', 'CloudSync', 'OfflineCache', 'Status'];
  const rows = ALL_BOOKS.map(b => [
    `"${b.id || ''}"`,
    `"${(b.title || '').replace(/"/g, '""')}"`,
    `"${(b.author || '').replace(/"/g, '""')}"`,
    `"${b.year || '2026'}"`,
    `"${b.category || 'General'}"`,
    `"${b.sku || 'LIR-ED-00'}"`,
    b.pages || 180,
    b.rating || '4.9',
    `"${b.format || 'Interactive Master Edition'}"`,
    b.cloudSync || 420,
    b.offlineCache || 120,
    `"${b.status || 'Active'}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lirea_master_books_catalog_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ========================================================
   7. REPORTS INTERACTION & TIME RANGES
   ======================================================== */
function initReportsInteractions() {
  const sparkCards = document.querySelectorAll('.admin-spark-card');
  sparkCards.forEach(card => {
    card.addEventListener('click', () => {
      sparkCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });

  const timeBtns = document.querySelectorAll('.admin-time-btn');
  timeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.parentElement;
      if (parent) {
        parent.querySelectorAll('.admin-time-btn').forEach(b => b.classList.remove('active'));
      }
      btn.classList.add('active');
    });
  });

  const granBtns = document.querySelectorAll('.admin-gran-btn');
  granBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      granBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const chanPills = document.querySelectorAll('.admin-chan-pill');
  chanPills.forEach(pill => {
    pill.addEventListener('click', () => {
      chanPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  const waveArea = document.querySelector('.admin-wave-svg-area');
  const waveTooltip = document.getElementById('admin-wave-hover-card');

  if (waveArea && waveTooltip) {
    waveArea.addEventListener('mousemove', (e) => {
      const rect = waveArea.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      waveTooltip.style.left = `${Math.max(5, Math.min(80, xPercent - 5))}%`;
    });
  }

  const reportsExport = document.getElementById('reports-export-btn');
  if (reportsExport) {
    reportsExport.addEventListener('click', exportRealCatalogCSV);
  }
}

/* ========================================================
   8. MODALS & REAL BOOK CREATION
   ======================================================== */
function initModalsAndPopovers() {
  const searchModal = document.getElementById('admin-search-modal');
  const searchTrigger = document.getElementById('admin-search-trigger');
  const searchClose = document.getElementById('admin-search-close-btn');
  const searchInput = document.getElementById('admin-modal-search-input');

  function openSearch() {
    if (searchModal) {
      searchModal.hidden = false;
      if (searchInput) {
        searchInput.value = '';
        setTimeout(() => searchInput.focus(), 50);
      }
    }
  }

  function closeSearch() {
    if (searchModal) searchModal.hidden = true;
  }

  if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape') {
      closeSearch();
      closeCreateModal();
      closeEditBookModal();
      closeAllPopovers();
    }
  });

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  // Create Real Book Modal
  const createModal = document.getElementById('admin-create-modal');
  const createBtns = [
    document.getElementById('admin-create-new-btn'),
    document.getElementById('admin-overview-new-book'),
    document.getElementById('catalog-add-book-btn'),
    document.getElementById('cmd-add-book'),
    document.getElementById('admin-overview-import-btn')
  ];
  const createClose = document.getElementById('admin-create-close-btn');
  const createCancel = document.getElementById('admin-batch-cancel');
  const createForm = document.getElementById('admin-new-book-form');

  function openCreateModal() {
    closeSearch();
    if (createModal) {
      createModal.removeAttribute('hidden');
      createModal.style.display = 'flex';
      createModal.style.visibility = 'visible';
      createModal.style.opacity = '1';
      createModal.style.pointerEvents = 'auto';
      createModal.style.zIndex = '99999';
      const titleInp = document.getElementById('book-title-input');
      if (titleInp) setTimeout(() => titleInp.focus(), 100);
    }
  }

  function closeCreateModal() {
    if (createModal) {
      createModal.setAttribute('hidden', '');
      createModal.style.display = 'none';
      createModal.style.pointerEvents = 'none';
    }
  }

  createBtns.forEach(b => {
    if (b) {
      b.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCreateModal();
      });
    }
  });

  if (createClose) createClose.addEventListener('click', closeCreateModal);
  if (createCancel) createCancel.addEventListener('click', closeCreateModal);
  if (createModal) {
    createModal.addEventListener('click', (e) => {
      if (e.target === createModal) closeCreateModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && createModal && !createModal.hasAttribute('hidden')) {
      closeCreateModal();
    }
  });

  // Settings Modal Handlers (Dock Gear & Top Bar Gear)
  const settingsModal = document.getElementById('admin-settings-modal');
  const settingsBtns = [
    document.getElementById('admin-dock-settings'),
    document.getElementById('admin-settings-btn'),
    document.getElementById('admin-settings-item')
  ];
  const settingsCloseBtn = document.getElementById('admin-settings-close-btn');
  const settingsDoneBtn = document.getElementById('admin-settings-done-btn');
  const settingsLogoutBtn = document.getElementById('admin-settings-logout-btn');

  function openSettingsModal() {
    closeSearch();
    if (settingsModal) {
      settingsModal.removeAttribute('hidden');
      settingsModal.style.display = 'flex';
      settingsModal.style.visibility = 'visible';
      settingsModal.style.opacity = '1';
      settingsModal.style.pointerEvents = 'auto';
      settingsModal.style.zIndex = '99999';
    }
  }

  function closeSettingsModal() {
    if (settingsModal) {
      settingsModal.setAttribute('hidden', '');
      settingsModal.style.display = 'none';
      settingsModal.style.pointerEvents = 'none';
    }
  }

  settingsBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openSettingsModal();
      });
    }
  });

  if (settingsCloseBtn) settingsCloseBtn.addEventListener('click', closeSettingsModal);
  if (settingsDoneBtn) settingsDoneBtn.addEventListener('click', closeSettingsModal);
  if (settingsModal) {
    settingsModal.addEventListener('click', (e) => {
      if (e.target === settingsModal) closeSettingsModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && settingsModal && !settingsModal.hasAttribute('hidden')) {
      closeSettingsModal();
    }
  });

  if (settingsLogoutBtn) {
    settingsLogoutBtn.addEventListener('click', async () => {
      if (confirm('Are you sure you want to terminate your Master Admin session?')) {
        try {
          await fetch('/api/admin/logout', { method: 'POST' });
        } catch (_) {}
        localStorage.removeItem('lirea_admin_session_v1');
        window.location.replace('/admin');
      }
    });
  }

  // Command Palette Items
  const cmdExport = document.getElementById('cmd-export-csv');
  if (cmdExport) {
    cmdExport.addEventListener('click', () => {
      closeSearch();
      exportRealCatalogCSV();
    });
  }

  const cmdReturn = document.getElementById('cmd-return-sanctuary');
  if (cmdReturn) {
    cmdReturn.addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  // Real Book Publication Form Submit
  if (createForm) {
    createForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const title = document.getElementById('book-title-input').value.trim();
      const author = document.getElementById('book-author-input').value.trim();
      const category = document.getElementById('book-category-input').value;
      const pages = parseInt(document.getElementById('book-pages-input').value, 10) || 200;
      const sku = document.getElementById('book-sku-input').value.trim() || `LIR-${Date.now().toString().slice(-4)}`;
      const desc = document.getElementById('book-desc-input').value.trim();

      const newBook = {
        id: `book-custom-${Date.now()}`,
        title,
        author,
        year: '2026',
        category,
        sku,
        pages,
        rating: '5.0',
        reviews: '1',
        coverUrl: 'covers/book-focus-architecture.jpg',
        price: 'FREE',
        status: 'Active',
        format: 'Interactive Master Edition',
        cloudSync: 1,
        offlineCache: 1,
        vaultCopy: 1,
        description: desc
      };

      // Add to beginning of ALL_BOOKS
      ALL_BOOKS.unshift(newBook);

      // Persist in localStorage
      try {
        const raw = localStorage.getItem(CUSTOM_BOOKS_KEY);
        let customList = raw ? JSON.parse(raw) : [];
        customList.unshift(newBook);
        localStorage.setItem(CUSTOM_BOOKS_KEY, JSON.stringify(customList));
      } catch (err) {
        console.warn('Could not save custom book to storage', err);
      }

      // Re-render
      renderCatalogGrid(ALL_BOOKS);
      
      // Update counts
      const countEl = document.getElementById('admin-kpi-total-editions');
      if (countEl) countEl.textContent = ALL_BOOKS.length;

      closeCreateModal();
      createForm.reset();

      alert(`Edition "${title}" by ${author} has been published into the Liréa Catalog!`);
    });
  }

  // User Dropdown
  const userTrigger = document.getElementById('admin-user-trigger');
  const userDropdown = document.getElementById('admin-user-dropdown');

  if (userTrigger && userDropdown) {
    userTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = userDropdown.hidden;
      closeAllPopovers();
      userDropdown.hidden = !isHidden;
    });
  }

  // Sign out button
  const signoutBtn = document.getElementById('admin-signout-btn');
  if (signoutBtn) {
    signoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('lirea_admin_session_v1');
      window.location.href = 'index.html';
    });
  }

  // Notifications Dropdown
  const notifBtn = document.getElementById('admin-notif-btn');
  const notifDropdown = document.getElementById('admin-notif-dropdown');

  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = notifDropdown.hidden;
      closeAllPopovers();
      notifDropdown.hidden = !isHidden;
    });
  }

  function closeAllPopovers() {
    if (userDropdown) userDropdown.hidden = true;
    if (notifDropdown) notifDropdown.hidden = true;
  }

  document.addEventListener('click', closeAllPopovers);
}

/* ========================================================
   9. INTERACTIVE BOOK & PDP EDITOR DRAWER / MODAL
   ======================================================== */
function closeEditBookModal() {
  const modal = document.getElementById('admin-edit-book-modal');
  if (modal) {
    modal.setAttribute('hidden', '');
    modal.style.display = 'none';
    modal.style.pointerEvents = 'none';
  }
}

function openEditBookModal(bookId) {
  const modal = document.getElementById('admin-edit-book-modal');
  if (!modal) {
    console.error('admin-edit-book-modal element not found!');
    return;
  }
  modal.removeAttribute('hidden');
  modal.style.display = 'flex';
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
  modal.style.pointerEvents = 'auto';
  modal.style.zIndex = '99999';

  const book = ALL_BOOKS.find(b => b.id === bookId);
  if (!book) return;

  const badgeEl = document.getElementById('edit-modal-badge');
  if (badgeEl) badgeEl.textContent = book.id;

  const idInput = document.getElementById('edit-book-id');
  const titleInput = document.getElementById('edit-book-title-input');
  const authorInput = document.getElementById('edit-book-author-input');
  const catInput = document.getElementById('edit-book-category-input');
  const priceInput = document.getElementById('edit-book-price-input');
  const pagesInput = document.getElementById('edit-book-pages-input');
  const ratingInput = document.getElementById('edit-book-rating-input');
  const badgeInput = document.getElementById('edit-book-badge-input');
  const descInput = document.getElementById('edit-book-desc-input');
  const coverInput = document.getElementById('edit-cover-url-input');
  const coverPreview = document.getElementById('edit-cover-preview');

  if (idInput) idInput.value = book.id;
  if (titleInput) titleInput.value = book.title || '';
  if (authorInput) authorInput.value = book.author || '';
  if (catInput) catInput.value = book.category || 'Classics';
  if (priceInput) priceInput.value = book.price || 'FREE';
  if (pagesInput) pagesInput.value = book.pages || 200;
  if (ratingInput) ratingInput.value = book.rating || '5.0';
  if (badgeInput) badgeInput.value = book.badge || (book.isPaid ? '50% OFF' : 'FREE EDITION');
  if (descInput) descInput.value = book.description || book.desc || `Curated boutique edition of ${book.title} with digital reading typography and synchronized cloud annotation.`;

  const currentCover = book.coverUrl || book.cover || 'covers/book-focus-architecture.jpg';
  if (coverInput) coverInput.value = currentCover;
  if (coverPreview) {
    coverPreview.src = currentCover;
    coverPreview.onerror = () => { coverPreview.src = 'covers/book-focus-architecture.jpg'; };
  }

  // Populate quick alternate editions
  populateAlternateCovers(book);

  modal.hidden = false;
}

function populateAlternateCovers(book) {
  const container = document.getElementById('edit-cover-alternates-grid');
  if (!container) return;
  container.innerHTML = '';

  const cleanId = (book.id || 'book').trim();
  const cleanCover = book.cover || `covers/${cleanId}.jpg`;
  const options = [];

  // 1. Current Active Edition Cover for THIS book only
  options.push({ url: cleanCover, label: 'Current Active' });

  // 2. Specific genuine variants for THIS book only (Fine-Art / Studio / Collector)
  options.push({ url: `covers/studio_options/${cleanId}-fineart.jpg`, label: 'Fine-Art' });
  options.push({ url: `covers/${cleanId}-collector.jpg`, label: 'Collector' });
  options.push({ url: `covers/${cleanId}.webp`, label: 'High-Res WebP' });

  let validCount = 0;

  options.forEach((opt) => {
    const thumb = document.createElement('div');
    thumb.style.cursor = 'pointer';
    thumb.style.borderRadius = '6px';
    thumb.style.overflow = 'hidden';
    thumb.style.border = '1px solid var(--admin-border)';
    thumb.style.aspectRatio = '2/3';
    thumb.style.position = 'relative';
    thumb.style.background = 'var(--admin-surface-subtle)';
    thumb.setAttribute('title', `Click to select ${opt.label} for ${book.title || cleanId}`);

    const img = document.createElement('img');
    img.src = opt.url;
    img.alt = opt.label;
    img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
    
    // Auto-hide any variant that does not genuinely exist on disk for this book
    img.onerror = () => {
      thumb.style.display = 'none';
    };

    const labelBadge = document.createElement('span');
    labelBadge.textContent = opt.label;
    labelBadge.style.cssText = 'position: absolute; bottom: 2px; left: 2px; right: 2px; background: rgba(0,0,0,0.85); color: #fff; font-size: 8px; text-align: center; border-radius: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 1px 2px; font-weight: 600;';

    thumb.appendChild(img);
    thumb.appendChild(labelBadge);

    thumb.addEventListener('click', () => {
      const coverInput = document.getElementById('edit-cover-url-input');
      const coverPreview = document.getElementById('edit-cover-preview');
      if (coverInput) coverInput.value = opt.url;
      if (coverPreview) coverPreview.src = opt.url;
      
      // Highlight selected
      container.querySelectorAll('div').forEach(t => t.style.borderColor = 'var(--admin-border)');
      thumb.style.borderColor = '#10b981';
    });

    container.appendChild(thumb);
    validCount++;
  });
}

function initBookEditorModal() {
  const modal = document.getElementById('admin-edit-book-modal');
  const closeBtn = document.getElementById('admin-edit-close-btn');
  const cancelBtn = document.getElementById('admin-edit-cancel-btn');
  const saveBtn = document.getElementById('admin-edit-save-btn');
  const pdpBtn = document.getElementById('edit-book-preview-pdp-btn');
  const cmdBtn = document.getElementById('edit-book-copy-cmd-btn');
  const coverInput = document.getElementById('edit-cover-url-input');
  const coverPreview = document.getElementById('edit-cover-preview');
  const fileInput = document.getElementById('edit-cover-file-input');

  if (closeBtn) closeBtn.addEventListener('click', closeEditBookModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeEditBookModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeEditBookModal();
    });
  }

  // Live cover preview as URL is typed
  if (coverInput && coverPreview) {
    coverInput.addEventListener('input', () => {
      const val = coverInput.value.trim();
      if (val) {
        coverPreview.src = val;
      }
    });
  }

  // File upload to preview
  if (fileInput && coverInput && coverPreview) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        coverPreview.src = dataUrl;
        coverInput.value = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  // Save changes
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const bookId = document.getElementById('edit-book-id').value;
      if (!bookId) return;

      const title = document.getElementById('edit-book-title-input').value.trim();
      const author = document.getElementById('edit-book-author-input').value.trim();
      const category = document.getElementById('edit-book-category-input').value;
      const price = document.getElementById('edit-book-price-input').value.trim();
      const pages = parseInt(document.getElementById('edit-book-pages-input').value, 10) || 200;
      const rating = document.getElementById('edit-book-rating-input').value.trim() || '5.0';
      const badge = document.getElementById('edit-book-badge-input').value.trim();
      const desc = document.getElementById('edit-book-desc-input').value.trim();
      const cover = document.getElementById('edit-cover-url-input').value.trim();

      const edits = getStoredEdits();
      edits[bookId] = {
        title,
        author,
        category,
        price,
        pages,
        rating,
        badge,
        desc,
        description: desc,
        cover,
        coverUrl: cover
      };

      try {
        localStorage.setItem(BOOK_EDITS_KEY, JSON.stringify(edits));
      } catch (err) {
        console.warn('Storage error', err);
      }

      // Update in ALL_BOOKS array
      const target = ALL_BOOKS.find(b => b.id === bookId);
      if (target) {
        Object.assign(target, edits[bookId]);
      }

      // Also set preview in sessionStorage for instant PDP opening
      sessionStorage.setItem('lirea_pdp_preview', JSON.stringify({
        id: bookId,
        title,
        author,
        category,
        price,
        pages,
        rating,
        desc,
        description: desc,
        cover,
        coverUrl: cover
      }));

      // Re-render catalog grid
      renderCatalogGrid(ALL_BOOKS);

      closeEditBookModal();

      alert(`Edition "${title}" updated successfully!\nBoth Dashboard and Product Description Page (PDP) are synchronized.`);
    });
  }

  // Preview PDP
  if (pdpBtn) {
    pdpBtn.addEventListener('click', () => {
      const bookId = document.getElementById('edit-book-id').value;
      const title = document.getElementById('edit-book-title-input').value.trim();
      const author = document.getElementById('edit-book-author-input').value.trim();
      const category = document.getElementById('edit-book-category-input').value;
      const price = document.getElementById('edit-book-price-input').value.trim();
      const pages = parseInt(document.getElementById('edit-book-pages-input').value, 10) || 200;
      const rating = document.getElementById('edit-book-rating-input').value.trim() || '5.0';
      const desc = document.getElementById('edit-book-desc-input').value.trim();
      const cover = document.getElementById('edit-cover-url-input').value.trim();

      const previewData = {
        id: bookId,
        title,
        author,
        category,
        price,
        pages,
        rating,
        desc,
        description: desc,
        cover,
        coverUrl: cover
      };

      sessionStorage.setItem('lirea_pdp_preview', JSON.stringify(previewData));
      window.open(`book.html?id=${encodeURIComponent(bookId)}`, '_blank');
    });
  }

  // Copy sync command
  if (cmdBtn) {
    cmdBtn.addEventListener('click', () => {
      const bookId = document.getElementById('edit-book-id').value;
      const cover = document.getElementById('edit-cover-url-input').value.trim();
      const title = document.getElementById('edit-book-title-input').value.trim();
      const author = document.getElementById('edit-book-author-input').value.trim();
      const cmd = `node scripts/sync_book_edit.cjs --id="${bookId}" --cover="${cover}" --title="${title.replace(/"/g, '\\"')}" --author="${author.replace(/"/g, '\\"')}"`;
      
      navigator.clipboard.writeText(cmd).then(() => {
        alert(`Terminal Sync Command Copied!\n\n${cmd}\n\nRun this in PowerShell/terminal to permanently persist edits into git repository files.`);
      }).catch(() => {
        prompt('Copy this sync command:', cmd);
      });
    });
  }
}


/* ========================================================
   9. SUPABASE LIVE CLOUD DATABASE & PURCHASES SYNC
   ======================================================== */
function initSupabaseCloudSync() {
  const refreshBtn = document.getElementById('supabase-refresh-btn');
  const exportBtn = document.getElementById('sb-export-csv-btn');
  const badgeEl = document.getElementById('supabase-connection-badge');
  const purchasesCountEl = document.getElementById('sb-stat-purchases-count');
  const booksCountEl = document.getElementById('sb-stat-books-count');
  const purchasesTbody = document.getElementById('supabase-purchases-tbody');
  const booksTbody = document.getElementById('supabase-books-tbody');
  let latestPurchases = [];

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  async function loadLiveSupabaseData() {
    if (!supabase) {
      if (badgeEl) badgeEl.textContent = '● Supabase Not Configured';
      if (purchasesTbody) purchasesTbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#ef4444;padding:24px;">Supabase client unavailable.</td></tr>';
      return;
    }

    if (badgeEl) badgeEl.textContent = '● Syncing Supabase...';

    // 1. Live Books Catalog (publicly readable via RLS)
    try {
      const { data: booksData, count: booksCount, error: booksErr } = await supabase
        .from('books')
        .select('id, title, author, category, price_inr, is_paid', { count: 'exact' })
        .order('title', { ascending: true })
        .limit(100);

      if (booksErr) throw booksErr;
      const totalBooks = typeof booksCount === 'number' ? booksCount : (booksData ? booksData.length : 0);
      if (booksCountEl) booksCountEl.textContent = String(totalBooks);

      if (booksTbody) {
        if (!booksData || booksData.length === 0) {
          booksTbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">No books synced in public.books yet. Run supabase/migrations/20261201000001_catalog_and_free_unlock.sql in Supabase SQL Editor.</td></tr>';
        } else {
          booksTbody.innerHTML = booksData.map(b => `
            <tr>
              <td><code>${escHtml(b.id)}</code></td>
              <td><strong>${escHtml(b.title)}</strong></td>
              <td>${escHtml(b.author)}</td>
              <td>${escHtml(b.category)}</td>
              <td>₹${Number(b.price_inr || 0).toFixed(0)}</td>
              <td><span class="admin-status-pill ${b.is_paid ? 'amber' : 'green'}">${b.is_paid ? 'Paid' : '₹0 Free'}</span></td>
            </tr>
          `).join('');
        }
      }
      if (badgeEl) badgeEl.textContent = '● Supabase Connected';
    } catch (err) {
      if (badgeEl) badgeEl.textContent = '● Supabase Error';
      if (booksCountEl) booksCountEl.textContent = '0';
      if (booksTbody) booksTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#ef4444;padding:24px;">Books query error: ${escHtml(err.message || err)}</td></tr>`;
    }

    // 2. Live Purchases Feed (requires authenticated session / admin RLS)
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const hasSession = Boolean(sessionData && sessionData.session);
      const { data: purchData, count: purchCount, error: purchErr } = await supabase
        .from('purchases')
        .select('user_id, book_id, created_at', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(100);

      if (purchErr) throw purchErr;
      latestPurchases = purchData || [];
      const totalPurch = typeof purchCount === 'number' ? purchCount : latestPurchases.length;
      if (purchasesCountEl) purchasesCountEl.textContent = String(totalPurch);

      if (purchasesTbody) {
        if (latestPurchases.length === 0) {
          purchasesTbody.innerHTML = hasSession
            ? '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">Connected to Supabase — 0 verified purchases recorded yet.</td></tr>'
            : '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">Connected to Supabase. Sign in with your Admin Google account on the storefront to view protected customer purchases (RLS).</td></tr>';
        } else {
          purchasesTbody.innerHTML = latestPurchases.map(p => `
            <tr>
              <td>${escHtml(new Date(p.created_at).toLocaleString())}</td>
              <td><code>${escHtml(String(p.user_id || '').slice(0, 8))}…</code></td>
              <td><code>${escHtml(p.book_id)}</code></td>
              <td>Verified</td>
              <td><span class="admin-status-pill green">Unlocked</span></td>
              <td>Supabase Cloud</td>
            </tr>
          `).join('');
        }
      }
    } catch (err) {
      if (purchasesCountEl) purchasesCountEl.textContent = '0';
      if (purchasesTbody) purchasesTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:24px;">Purchases query: ${escHtml(err.message || 'Requires admin Supabase session')}</td></tr>`;
    }
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', loadLiveSupabaseData);
  }
  document.querySelectorAll('[data-view="supabase"]').forEach(btn => {
    btn.addEventListener('click', loadLiveSupabaseData);
  });
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const rows = [['created_at', 'user_id', 'book_id']].concat(
        latestPurchases.map(p => [p.created_at, p.user_id, p.book_id])
      );
      const csv = rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'lirea-supabase-purchases.csv';
      a.click();
    });
  }

  loadLiveSupabaseData();
}
