/**
 * Scholar Mochi / Wobnimo Reading Companion has been permanently eradicated.
 * This self-destruct stub ensures any legacy cached client immediately strips the mascot.
 */
(function () {
  'use strict';
  function exterminate() {
    try {
      const targets = document.querySelectorAll('.lirea-companion-dock, wobnimo-mascot, [class*="companion-dock"], [id*="wobnimo"]');
      targets.forEach(function(el) {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });
      delete window.LireaCompanion;
      delete window.__LIREA_COMPANION_INITIALIZED;
    } catch (_) {}
  }

  exterminate();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', exterminate);
  }
  window.addEventListener('load', exterminate);
  setTimeout(exterminate, 50);
  setTimeout(exterminate, 300);
  setTimeout(exterminate, 1000);
})();
