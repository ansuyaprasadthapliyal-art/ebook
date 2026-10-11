/**
 * Viewport Sizing & Dynamic Visual Viewport Sync
 * Compensates for mobile browser address bars and virtual keyboards.
 */

export function syncBrowserViewportSize() {
  if (typeof window === 'undefined') return;
  const vv = window.visualViewport;
  const width = vv ? vv.width : window.innerWidth;
  const height = vv ? vv.height : window.innerHeight;
  document.documentElement.style.setProperty('--app-width', `${width}px`);
  document.documentElement.style.setProperty('--app-height', `${height}px`);
}

export function initViewportListener() {
  if (typeof window === 'undefined') return;
  window.addEventListener('resize', syncBrowserViewportSize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncBrowserViewportSize);
    window.visualViewport.addEventListener('scroll', syncBrowserViewportSize);
  }
  syncBrowserViewportSize();
}
