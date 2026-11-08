/**
 * Touch, Pointer, and Keyboard Gesture Controller for Liréa Reader.
 * - Tap left 20% zone -> previous page
 * - Tap right 20% zone -> next page
 * - Tap center 60% zone -> toggle HUD controls
 * - Horizontal swipe -> page turn
 * - Keyboard (ArrowLeft/Right, Space, PageUp/PageDown) -> page turn
 * - Safeguard: never triggers edge tap if text is actively being selected
 */

export class ReaderGestureController {
  constructor(options = {}) {
    this.onNext = options.onNext || (() => {});
    this.onPrev = options.onPrev || (() => {});
    this.onToggleHud = options.onToggleHud || (() => {});
    this.container = options.container || null;

    this.touchStartX = 0;
    this.touchStartY = 0;
    this.touchStartTime = 0;
    this.isSwiping = false;

    this.cleanupFns = [];
  }

  attach(container) {
    this.detach();
    this.container = container || document.getElementById('reader-modal');
    if (!this.container) return;

    // 1. Pointer / Click zones listener
    const handleClick = (e) => {
      // Never turn page if clicking on an interactive button, modal, or input
      if (e.target.closest('button, input, select, a, .lirea-topbar, .lirea-bottombar, .lirea-panel, mark, #selection-toolbar')) {
        return;
      }

      // Safeguard: Do not turn page if user has active text selection
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
        return;
      }

      const rect = this.container.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const xPct = clickX / width;

      if (xPct <= 0.22) {
        // Left 22% edge zone -> Turn Previous
        this.onPrev();
      } else if (xPct >= 0.78) {
        // Right 22% edge zone -> Turn Next
        this.onNext();
      } else {
        // Center 56% zone -> Toggle HUD Controls
        this.onToggleHud();
      }
    };

    // 2. Touch Swipe listeners
    const handleTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const x = e.touches[0].clientX;
      const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
      // OS edge-bezel deadband (18px): allow native OS back navigation without conflict
      if (x <= 18 || x >= screenWidth - 18) {
        this.isSwiping = false;
        return;
      }
      this.touchStartX = x;
      this.touchStartY = e.touches[0].clientY;
      this.touchStartTime = Date.now();
      this.isSwiping = true;
    };

    const handleTouchEnd = (e) => {
      if (!this.isSwiping || e.changedTouches.length !== 1) return;
      this.isSwiping = false;

      // Safeguard: Do not turn page if user has active text selection
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
        return;
      }

      const deltaX = e.changedTouches[0].clientX - this.touchStartX;
      const deltaY = e.changedTouches[0].clientY - this.touchStartY;
      const elapsed = Date.now() - this.touchStartTime;

      // Minimum swipe distance 45px, mostly horizontal, within 500ms
      if (Math.abs(deltaX) >= 28 && Math.abs(deltaX) > Math.abs(deltaY) * 1.15 && elapsed < 800) {
        if (deltaX < 0) {
          // Swiped left -> Next page
          this.onNext();
        } else {
          // Swiped right -> Previous page
          this.onPrev();
        }
      }
    };

    // 3. Keyboard listener
    const handleKeyDown = (e) => {
      const modal = document.getElementById('reader-modal');
      if (!modal || !modal.classList.contains('open')) return;

      // Don't intercept when user is typing in search or note prompt
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          this.onNext();
          break;
        case ' ': // Space bar advances page (Shift+Space goes back)
          e.preventDefault();
          if (e.shiftKey) this.onPrev();
          else this.onNext();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          this.onPrev();
          break;
        case 'Escape':
          // Handled by modal close
          break;
      }
    };

    this.container.addEventListener('click', handleClick);
    this.container.addEventListener('touchstart', handleTouchStart, { passive: true });
    this.container.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    this.cleanupFns.push(
      () => this.container?.removeEventListener('click', handleClick),
      () => this.container?.removeEventListener('touchstart', handleTouchStart),
      () => this.container?.removeEventListener('touchend', handleTouchEnd),
      () => window.removeEventListener('keydown', handleKeyDown)
    );
  }

  detach() {
    this.cleanupFns.forEach(fn => fn());
    this.cleanupFns = [];
    this.container = null;
  }
}
