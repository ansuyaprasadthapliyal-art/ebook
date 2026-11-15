/**
 * Liréa Books — Anti-Inspect & Content Protection Shield
 * Prevents unauthorized DOM inspection, shortcut theft, and source debugging in production.
 */

(function initAntiInspectShield() {
  if (typeof window === 'undefined') return;

  const isLocal = window.location.hostname === 'localhost' || 
                  window.location.hostname === '127.0.0.1' ||
                  window.location.hostname.endsWith('.local');

  // 1. Intercept context menu (Right-Click Inspect)
  document.addEventListener('contextmenu', function (e) {
    // Allow right click in input fields for paste/cut
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    
    e.preventDefault();
  }, { passive: false });

  // 2. Intercept DevTools Keyboard Shortcuts
  document.addEventListener('keydown', function (e) {
    // F12
    if (e.key === 'F12' || e.keyCode === 123) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }

    // Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+Shift+C, Ctrl+U
    if ((e.ctrlKey || e.metaKey)) {
      // Ctrl+Shift+I / J / C
      if (e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c' || e.keyCode === 73 || e.keyCode === 74 || e.keyCode === 67)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+U (View Page Source)
      if (e.key === 'U' || e.key === 'u' || e.keyCode === 85) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Ctrl+S (Save Webpage Complete)
      if (e.key === 'S' || e.key === 's' || e.keyCode === 83) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }
  }, { capture: true });

  // 3. Anti-Debugger Tripwire (Production Only)
  if (!isLocal) {
    const launchTripwire = function () {
      try {
        (function () {
          return false;
        }['constructor']('debugger')());
      } catch (_) {}
    };

    setInterval(launchTripwire, 1000);
  }
})();
