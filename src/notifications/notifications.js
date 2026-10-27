// Liréa Books — Notifications Controller
// Manages real-time notifications, unread badges, and interactive popover

const STORAGE_KEY = 'lirea_notifications_v1';

// Default initial state: all read so new/existing users with no notifications see 0 badge
const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif_welcome',
    title: 'Welcome to Liréa Books',
    message: 'Your literary sanctuary is ready. Enjoy 300+ classic & modern masterpieces.',
    time: 'Sanctuary',
    read: true
  }
];

function getNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_NOTIFICATIONS));
      return DEFAULT_NOTIFICATIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_NOTIFICATIONS;
  }
}

function saveNotifications(notifs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
  } catch (e) {
    console.warn('Failed to save notifications:', e);
  }
}

export function updateNotificationBadges() {
  const notifs = getNotifications();
  const unreadCount = notifs.filter(n => !n.read).length;

  const badges = document.querySelectorAll(
    '#lirea-nav-notif-badge, .lirea-notif-badge, #profile-notif-dot, .profile-notif-dot'
  );

  badges.forEach(badge => {
    if (unreadCount > 0) {
      badge.style.display = 'block';
    } else {
      badge.style.display = 'none';
    }
  });

  return unreadCount;
}

export function renderNotificationList() {
  const listEl = document.getElementById('lirea-notif-list');
  if (!listEl) return;

  const notifs = getNotifications();
  const unreadCount = notifs.filter(n => !n.read).length;

  // Toggle mark-all-read button visibility
  const markBtn = document.getElementById('lirea-mark-all-read-btn');
  if (markBtn) {
    markBtn.style.display = unreadCount > 0 ? 'inline-block' : 'none';
  }

  if (notifs.length === 0 || unreadCount === 0) {
    listEl.innerHTML = `
      <div class="lirea-notif-empty">
        <div class="lirea-notif-empty-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
        </div>
        <div class="lirea-notif-empty-title">All Caught Up</div>
        <div class="lirea-notif-empty-desc">You have no new notifications right now. ✦</div>
      </div>
    `;
    return;
  }

  listEl.innerHTML = notifs.map(n => `
    <div class="lirea-notif-item ${n.read ? 'read' : 'unread'}" data-id="${n.id}">
      <div class="lirea-notif-item-body">
        <div class="lirea-notif-item-header">
          <span class="lirea-notif-item-title">${escapeHTML(n.title)}</span>
          <span class="lirea-notif-item-time">${escapeHTML(n.time || '')}</span>
        </div>
        <div class="lirea-notif-item-text">${escapeHTML(n.message)}</div>
      </div>
      ${!n.read ? '<span class="lirea-notif-unread-dot"></span>' : ''}
    </div>
  `).join('');
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

export function markAllNotificationsRead() {
  const notifs = getNotifications();
  const updated = notifs.map(n => ({ ...n, read: true }));
  saveNotifications(updated);
  updateNotificationBadges();
  renderNotificationList();
}

export function initNotifications() {
  // Ensure unread dot is evaluated immediately on DOM load
  updateNotificationBadges();

  const bellBtn = document.getElementById('lirea-nav-notif-btn');
  const popover = document.getElementById('lirea-notif-popover');
  const markBtn = document.getElementById('lirea-mark-all-read-btn');

  if (bellBtn && popover) {
    bellBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = popover.style.display !== 'none';
      if (isVisible) {
        popover.style.display = 'none';
        bellBtn.setAttribute('aria-expanded', 'false');
      } else {
        renderNotificationList();
        popover.style.display = 'block';
        bellBtn.setAttribute('aria-expanded', 'true');

        // Close account dropdown if open
        const accountPanel = document.getElementById('account-dropdown-panel');
        if (accountPanel) accountPanel.hidden = true;
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (popover.style.display !== 'none' && !popover.contains(e.target) && !bellBtn.contains(e.target)) {
        popover.style.display = 'none';
        bellBtn.setAttribute('aria-expanded', 'false');
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popover.style.display !== 'none') {
        popover.style.display = 'none';
        bellBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (markBtn) {
    markBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      markAllNotificationsRead();
    });
  }

  // Also hook profile notif button if present
  const profileNotifBtn = document.getElementById('profile-notif-btn');
  if (profileNotifBtn && bellBtn) {
    profileNotifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      bellBtn.click();
    });
  }
}
