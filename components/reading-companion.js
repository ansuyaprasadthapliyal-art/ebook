/**
 * Liréa Books — Wobnimo Reading Companion (Mochi the Scholar)
 * An interactive, state-aware 3D companion rendered via Wobnimo WebGL shaders.
 */

(function () {
  'use strict';

  if (window.__LIREA_COMPANION_INITIALIZED) return;
  window.__LIREA_COMPANION_INITIALIZED = true;

  // Load Wobnimo engine
  if (!customElements.get('wobnimo-mascot')) {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = '/vendor/wobnimo/wobnimo.js';
    script.onerror = () => {
      console.warn('[Wobnimo]: Local vendor path failed, falling back to CDN');
      const cdnScript = document.createElement('script');
      cdnScript.type = 'module';
      cdnScript.src = 'https://cdn.jsdelivr.net/npm/wobnimo@0.2/dist/wobnimo.js';
      document.head.appendChild(cdnScript);
    };
    document.head.appendChild(script);
  }

  // Inject companion styles
  const styles = document.createElement('style');
  styles.textContent = `
    .lirea-companion-dock {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
      user-select: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
    }
    .lirea-companion-dock.minimized .lirea-companion-stage {
      transform: scale(0.6) translateY(50px);
      opacity: 0.6;
    }
    .lirea-companion-dock.minimized .lirea-companion-bubble {
      display: none !important;
    }
    .lirea-companion-bubble {
      background: rgba(15, 23, 42, 0.95);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(217, 119, 6, 0.6);
      color: #f8fafc;
      padding: 10px 16px;
      border-radius: 14px 14px 2px 14px;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 8px;
      max-width: 260px;
      line-height: 1.45;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(217, 119, 6, 0.2);
      pointer-events: auto;
      text-align: left;
      opacity: 0;
      transform: translateY(8px) scale(0.95);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .lirea-companion-bubble.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
    .lirea-companion-stage {
      position: relative;
      width: 130px;
      height: 130px;
      pointer-events: auto;
      cursor: pointer;
      filter: drop-shadow(0 14px 28px rgba(0, 0, 0, 0.4));
      transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
      border-radius: 50%;
      background: radial-gradient(circle at center, rgba(217, 119, 6, 0.12) 0%, transparent 70%);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .lirea-companion-stage:hover {
      transform: scale(1.08) translateY(-4px);
    }
    .lirea-companion-stage:active {
      transform: scale(0.95);
    }
    wobnimo-mascot {
      width: 130px;
      height: 130px;
      display: block;
    }
    .lirea-companion-badge {
      position: absolute;
      bottom: 2px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.85);
      border: 1px solid rgba(217, 119, 6, 0.5);
      color: #fbbf24;
      font-size: 10px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 20px;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    }
    .lirea-companion-toggle {
      position: absolute;
      top: 0;
      right: 0;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: rgba(15, 23, 42, 0.95);
      border: 1px solid rgba(217, 119, 6, 0.6);
      color: #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      cursor: pointer;
      opacity: 0;
      transition: opacity 0.2s, background 0.2s;
      z-index: 10;
    }
    .lirea-companion-stage:hover .lirea-companion-toggle {
      opacity: 1;
    }
    .lirea-companion-toggle:hover {
      background: #d97706;
      color: white;
    }
    @media (max-width: 768px) {
      .lirea-companion-dock {
        bottom: 16px;
        right: 16px;
      }
      .lirea-companion-stage {
        width: 100px;
        height: 100px;
      }
      wobnimo-mascot {
        width: 100px;
        height: 100px;
      }
    }
  `;
  document.head.appendChild(styles);

  // Build DOM
  const dock = document.createElement('div');
  dock.className = 'lirea-companion-dock';
  dock.setAttribute('role', 'complementary');
  dock.setAttribute('aria-label', 'Liréa Reading Companion');

  const bubble = document.createElement('div');
  bubble.className = 'lirea-companion-bubble';
  bubble.textContent = 'Welcome to the sanctuary.';

  const stage = document.createElement('div');
  stage.className = 'lirea-companion-stage';
  stage.title = 'Mochi the Scholar (Click to talk)';

  const mascot = document.createElement('wobnimo-mascot');
  mascot.setAttribute('character', 'mochi');
  mascot.setAttribute('state', 'idle');

  const badge = document.createElement('div');
  badge.className = 'lirea-companion-badge';
  badge.textContent = 'Scholar Mochi';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'lirea-companion-toggle';
  closeBtn.innerHTML = '&times;';
  closeBtn.title = 'Minimize Companion';

  stage.appendChild(mascot);
  stage.appendChild(badge);
  stage.appendChild(closeBtn);
  dock.appendChild(bubble);
  dock.appendChild(stage);

  function mount() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mount);
      return;
    }
    document.body.appendChild(dock);

    setTimeout(() => {
      showBubble('Welcome to the sanctuary. Tap me for reading wisdom!');
      setTimeout(hideBubble, 5000);
    }, 1500);
  }
  mount();

  let bubbleTimer = null;
  function showBubble(text, duration = 4000) {
    bubble.textContent = text;
    bubble.classList.add('visible');
    clearTimeout(bubbleTimer);
    if (duration > 0) {
      bubbleTimer = setTimeout(hideBubble, duration);
    }
  }

  function hideBubble() {
    bubble.classList.remove('visible');
  }

  function setMascotState(state, message = null, duration = 3000) {
    if (mascot && typeof mascot.setAttribute === 'function') {
      mascot.setAttribute('state', state);
    }
    if (message) {
      showBubble(message, duration);
    }
  }

  // Interactive quotes for click interactions
  const WISDOM_QUOTES = [
    '“Waste no more time arguing about what a good man should be. Be one.” — Marcus Aurelius',
    '“He who has a why to live can bear almost any how.” — Friedrich Nietzsche',
    '“Quiet minds cannot be perplexed or frightened.” — Robert Louis Stevenson',
    '“Focus is the sovereign virtue of the digital age.” — The Attention Advantage',
    '“A room without books is like a body without a soul.” — Cicero'
  ];
  let quoteIdx = 0;

  stage.addEventListener('click', (e) => {
    if (e.target === closeBtn) return;
    setMascotState('celebrating');
    showBubble(WISDOM_QUOTES[quoteIdx % WISDOM_QUOTES.length], 5000);
    quoteIdx++;
    setTimeout(() => {
      setMascotState('idle');
    }, 3000);
  });

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dock.classList.toggle('minimized');
    if (dock.classList.contains('minimized')) {
      closeBtn.innerHTML = '&#9650;';
      closeBtn.title = 'Restore Companion';
      hideBubble();
    } else {
      closeBtn.innerHTML = '&times;';
      closeBtn.title = 'Minimize Companion';
      setMascotState('idle', 'Here with you.', 2500);
    }
  });

  // App interaction hooks
  document.addEventListener('focusin', (e) => {
    if (e.target && (e.target.matches('input[type="search"]') || e.target.placeholder?.toLowerCase().includes('search'))) {
      setMascotState('listening', 'What wisdom do you seek?');
    }
  });

  document.addEventListener('focusout', (e) => {
    if (e.target && (e.target.matches('input[type="search"]') || e.target.placeholder?.toLowerCase().includes('search'))) {
      setTimeout(() => setMascotState('idle'), 1500);
    }
  });

  document.addEventListener('click', (e) => {
    const buyBtn = e.target.closest('#pdp-primary-cta-btn, .buy-now-btn, [data-buy-btn]');
    if (buyBtn && buyBtn.innerText.includes('Buy')) {
      setMascotState('thinking', 'Opening secure checkout...');
    }

    const receiptBtn = e.target.closest('#pdp-receipt-btn, .thermal-receipt-btn, button:has-text("Thermal")');
    if (receiptBtn) {
      setMascotState('working', 'Printing your collector receipt...', 4000);
    }
  });

  let idleTimer = null;
  function resetIdle() {
    clearTimeout(idleTimer);
    if (mascot.getAttribute('state') === 'sleeping') {
      setMascotState('idle', 'Awake and ready.', 2000);
    }
    idleTimer = setTimeout(() => {
      setMascotState('sleeping', 'Zzz... peaceful reading.');
    }, 120000);
  }

  ['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, resetIdle, { passive: true });
  });
  resetIdle();

  window.LireaCompanion = {
    setState: setMascotState,
    speak: showBubble,
    celebrate: (bookTitle) => {
      setMascotState('celebrating', `🎉 “${bookTitle || 'Collector Edition'}” unlocked!`, 6000);
    }
  };

  console.log('✦ Liréa Books Wobnimo Reading Companion (Mochi) Initialized');
})();
