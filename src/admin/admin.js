/**
 * Liréa Admin — Operations & Sanctuary Management Dashboard Engine
 * Implements full interactivity, theme toggles, live charts, gauge renderer,
 * catalog filters, search modal, and notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
  initAdminTheme();
  initAdminNavigation();
  initLiveClock();
  initUserSession();
  initInventoryBarChart();
  initRadialGauge();
  initCatalogFilters();
  initReportsInteractions();
  initModalsAndPopovers();
});

/* ========================================================
   1. THEME SWITCHER (☀️ Light / 🌙 Dark)
   ======================================================== */
function initAdminTheme() {
  const lightBtn = document.getElementById('admin-theme-light');
  const darkBtn = document.getElementById('admin-theme-dark');
  const root = document.documentElement;

  // Retrieve saved theme or default to light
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
    // Update active view
    views.forEach(v => {
      if (v.id === `view-${targetViewId}`) {
        v.classList.add('active');
      } else {
        v.classList.remove('active');
      }
    });

    // Sync top pills
    topPills.forEach(pill => {
      if (pill.dataset.view === targetViewId) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });

    // Sync dock buttons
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

  // Check URL hash for initial tab (e.g. #catalog or #sales)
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
    const raw = localStorage.getItem('lirea_active_google_account_v1') || 
                localStorage.getItem('lirea_google_user_v1');
    if (raw) {
      const user = JSON.parse(raw);
      if (user.name) userName = user.name;
      if (user.email) userEmail = user.email;
    }
  } catch (e) {
    // fallback
  }

  const firstName = userName.split(' ')[0] || 'Shivam';
  const initials = userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';

  const greetingBold = document.getElementById('admin-greeting-bold');
  if (greetingBold) greetingBold.textContent = `${firstName}!`;

  const displayName = document.getElementById('admin-user-display-name');
  if (displayName) displayName.textContent = userName;

  const initialsEl = document.getElementById('admin-user-initials');
  if (initialsEl) initialsEl.textContent = initials;

  const fullNameEl = document.getElementById('admin-dropdown-full-name');
  if (fullNameEl) fullNameEl.textContent = userName;

  const emailEl = document.getElementById('admin-dropdown-email');
  if (emailEl) emailEl.textContent = userEmail;
}

/* ========================================================
   4. INVENTORY STATISTICS BAR CHART
   ======================================================== */
function initInventoryBarChart() {
  const barsWrap = document.getElementById('admin-bars-flex');
  const tooltip = document.getElementById('admin-inventory-tooltip');
  if (!barsWrap) return;

  const monthsData = [
    { m: 'Jan', inVal: 20, outVal: 15, stock: 45, inText: '$2,100', outText: '$1,800', stockText: '$18,400' },
    { m: 'Feb', inVal: 28, outVal: 22, stock: 52, inText: '$3,200', outText: '$2,400', stockText: '$21,000' },
    { m: 'Mar', inVal: 15, outVal: 30, stock: 40, inText: '$1,900', outText: '$3,500', stockText: '$19,200' },
    { m: 'Apr', inVal: 35, outVal: 20, stock: 65, inText: '$4,100', outText: '$2,300', stockText: '$24,500' },
    { m: 'May', inVal: 22, outVal: 18, stock: 48, inText: '$2,600', outText: '$2,100', stockText: '$22,800' },
    { m: 'Jun', inVal: 40, outVal: 35, stock: 75, inText: '$5,200', outText: '$4,100', stockText: '$28,400' },
    { m: 'Jul', inVal: 25, outVal: 24, stock: 50, inText: '$3,000', outText: '$2,900', stockText: '$23,100' },
    { m: 'Aug', inVal: 30, outVal: 28, stock: 58, inText: '$3,700', outText: '$3,200', stockText: '$25,600' },
    { m: 'Sep', inVal: 18, outVal: 15, stock: 38, inText: '$2,400', outText: '$1,900', stockText: '$20,300' },
    { m: 'Oct', inVal: 48, outVal: 38, stock: 85, inText: '$6,232', outText: '$4,732', stockText: '$32,041' },
    { m: 'Nov', inVal: 24, outVal: 20, stock: 46, inText: '$2,900', outText: '$2,300', stockText: '$22,400' },
    { m: 'Dec', inVal: 32, outVal: 28, stock: 60, inText: '$3,800', outText: '$3,100', stockText: '$26,100' }
  ];

  barsWrap.innerHTML = '';

  monthsData.forEach((d, idx) => {
    const col = document.createElement('div');
    col.className = 'admin-month-col';
    col.dataset.monthIndex = idx;

    col.innerHTML = `
      <div class="admin-bar-group">
        <div class="admin-bar in" style="height: ${d.inVal * 1.5}px;"></div>
        <div class="admin-bar out" style="height: ${d.outVal * 1.5}px;"></div>
        <div class="admin-bar val" style="height: ${d.stock * 1.8}px;"></div>
      </div>
      <span class="admin-month-label">${d.m}</span>
    `;

    col.addEventListener('mouseenter', (e) => {
      if (tooltip) {
        tooltip.querySelector('.admin-tooltip-month').textContent = d.m;
        tooltip.querySelectorAll('.admin-tooltip-val')[0].textContent = d.inText;
        tooltip.querySelectorAll('.admin-tooltip-val')[1].textContent = d.outText;
        tooltip.querySelectorAll('.admin-tooltip-val')[2].textContent = d.stockText;
        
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
  const activeTicks = Math.round(totalTicks * 0.47); // 47%
  const cx = 130;
  const cy = 130;
  const rInner = 80;
  const rOuter = 105;

  let ticksSvg = '';

  for (let i = 0; i <= totalTicks; i++) {
    // Semicircle from 180deg (left) to 0deg (right)
    const angleDeg = 180 - (i / totalTicks) * 180;
    const angleRad = (angleDeg * Math.PI) / 180;

    const x1 = cx + rInner * Math.cos(angleRad);
    const y1 = cy - rInner * Math.sin(angleRad);
    const x2 = cx + rOuter * Math.cos(angleRad);
    const y2 = cy - rOuter * Math.sin(angleRad);

    const isActive = i <= activeTicks;
    const color = isActive ? '#10b981' : 'var(--admin-border)';
    const strokeWidth = 2.4;

    ticksSvg += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round"/>`;
  }

  ticksGroup.innerHTML = ticksSvg;
}

/* ========================================================
   6. CATALOG FILTERING & SEARCH
   ======================================================== */
function initCatalogFilters() {
  const filterPills = document.querySelectorAll('#admin-catalog-categories .admin-filter-pill');
  const cards = document.querySelectorAll('.admin-product-card');
  const searchInput = document.getElementById('admin-catalog-input');
  const lowToggle = document.getElementById('admin-low-stock-toggle');

  let activeCategory = 'all';
  let lowOnly = false;
  let searchQuery = '';

  function applyFilter() {
    cards.forEach(card => {
      const cat = card.dataset.cat || '';
      const text = card.textContent.toLowerCase();

      const matchesCat = activeCategory === 'all' || cat === activeCategory;
      const matchesSearch = !searchQuery || text.includes(searchQuery);
      const matchesLow = !lowOnly || text.includes('0') || text.includes('15 ml');

      if (matchesCat && matchesSearch && matchesLow) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.cat || 'all';
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      applyFilter();
    });
  }

  if (lowToggle) {
    lowToggle.addEventListener('click', () => {
      lowOnly = !lowOnly;
      lowToggle.classList.toggle('active', lowOnly);
      applyFilter();
    });
  }

  // View mode switcher (Grid / List)
  const viewBtns = document.querySelectorAll('.admin-view-mode-btn');
  const grid = document.getElementById('admin-product-grid');
  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      viewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      if (grid) {
        if (mode === 'list') {
          grid.style.gridTemplateColumns = '1fr';
        } else {
          grid.style.gridTemplateColumns = '';
        }
      }
    });
  });
}

/* ========================================================
   7. REPORTS INTERACTION & TIME RANGES
   ======================================================== */
function initReportsInteractions() {
  // Sparkline card selection
  const sparkCards = document.querySelectorAll('.admin-spark-card');
  sparkCards.forEach(card => {
    card.addEventListener('click', () => {
      sparkCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });
  });

  // Time buttons (30 days / 90 days / This year)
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

  // Granularity (Day / Week / Month)
  const granBtns = document.querySelectorAll('.admin-gran-btn');
  granBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      granBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Channel pills
  const chanPills = document.querySelectorAll('.admin-chan-pill');
  chanPills.forEach(pill => {
    pill.addEventListener('click', () => {
      chanPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  // Interactive wave hover tooltip
  const waveArea = document.querySelector('.admin-wave-svg-area');
  const waveTooltip = document.getElementById('admin-wave-hover-card');

  if (waveArea && waveTooltip) {
    waveArea.addEventListener('mousemove', (e) => {
      const rect = waveArea.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      waveTooltip.style.left = `${Math.max(5, Math.min(80, xPercent - 5))}%`;
    });
  }
}

/* ========================================================
   8. MODALS & POPOVERS (COMMAND PALETTE, CREATE, USER, NOTIFS)
   ======================================================== */
function initModalsAndPopovers() {
  // Search modal (⌘K)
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
      closeAllPopovers();
    }
  });

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  // Create Batch Modal
  const createModal = document.getElementById('admin-create-modal');
  const createBtns = [
    document.getElementById('admin-create-new-btn'),
    document.getElementById('admin-overview-make-batch'),
    document.getElementById('catalog-make-batch-btn')
  ];
  const createClose = document.getElementById('admin-create-close-btn');
  const createCancel = document.getElementById('admin-batch-cancel');
  const createForm = document.getElementById('admin-new-batch-form');

  function openCreateModal() {
    if (createModal) createModal.hidden = false;
  }

  function closeCreateModal() {
    if (createModal) createModal.hidden = true;
  }

  createBtns.forEach(b => {
    if (b) b.addEventListener('click', openCreateModal);
  });
  if (createClose) createClose.addEventListener('click', closeCreateModal);
  if (createCancel) createCancel.addEventListener('click', closeCreateModal);

  if (createForm) {
    createForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeCreateModal();
      alert('Batch created successfully and queued for QA!');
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
