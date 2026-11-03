/**
 * Liréa Books — Wobnimo Reading Companion (Mochi the Scholar)
 * An interactive, state-aware 3D companion rendered via Wobnimo.
 */

(function () {
  'use strict';

  // Check if companion already loaded
  if (window.__LIREA_COMPANION_INITIALIZED) return;
  window.__LIREA_COMPANION_INITIALIZED = true;

  // Load Wobnimo engine if custom element not defined
  if (!customElements.get('wobnimo-mascot')) {
    const script = document.createElement('script');
    script.type = 'module';
    // Dual fallback: local vendor or official jsDelivr CDN
    script.src = '/vendor/wobnimo/wobnimo.js';
    script.onerror = () => {
      console.warn('[Wobnimo]: Local vendor path failed, falling back to CDN');
      const cdnScript = document.createElement('script');
      cdnScript.type = 'module';
      cdnScript.src = 'https://cdn.jsdelivr.net/npm/wobnimo@latest/dist/wobnimo.js';
      document.head.appendChild(cdnScript);
    };
    document.head.appendChild(script);
  }

  // Styles for the companion container, speech bubble, and controls
  const styles = document.createElement('style');
  styles.textContent = `
    .lirea-companion-dock {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
      user-select: none;
      font-family: 'Cinzel', 'Playfair Display', Georgia, serif;
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
    }
    .lirea-companion-dock.minimized {
      transform: translateY(70px) scale(0.85);
    }
    .lirea-companion-bubble {
      background: rgba(15, 23, 42, 0.88);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(217, 119, 6, 0.4);
      color: #f1f5f9;
      padding: 8px 14px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 8px;
      max-width: 240px;
      line-height: 1.4;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 0 15px rgba(217, 119, 6, 0.15);
      opacity: 0;
      transform: translateY(6px);
      transition: opacity 0.3s ease, transform 0.3s ease;
      pointer-events: auto;
      text-align: right;
    }
    .lirea-companion-bubble.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .lirea-companion-stage {
      position: relative;
      width: 120px;
      height: 120px;
      pointer-events: auto;
      cursor: pointer;
      filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.35));
      transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .lirea-companion-stage:hover {
      transform: scale(1.06) translateY(-4px);
    }
    .lirea-companion-stage:active {
      transform: scale(0.96);
    }
    wobnimo-mascot {
      width: 100%;
      height: 100%;
      display: block;
    }
    .lirea-companion-toggle {
      position: absolute;
      top: -4px;
      right: -4px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(217, 119, 6, 0.5);
      color: #cbd5e1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      cursor: pointer;
      opacity: 0;
      transition: opacity 0.2s, background 0.2s;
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
        width: 90px;
        height: 90px;
      }
    }
  `;
  document.head.appendChild(styles);

  // Build DOM elements
  const dock = document.createElement('div');
  dock.className = 'lirea-companion-dock';
  dock.setAttribute('role', 'complementary');
  dock.setAttribute('aria-label', 'Liréa Reading Companion');

  const bubble = document.createElement('div');
  bubble.className = 'lirea-companion-bubble';
  bubble.textContent = 'Welcome to the sanctuary.';

  const stage = document.createElement('div');
  stage.className = 'lirea-companion-stage';
  stage.title = 'Mochi the Scholar · Liréa Reading Companion (Click to interact)';

  const mascot = document.createElement('wobnimo-mascot');
  mascot.setAttribute('character', 'mochi');
  mascot.setAttribute('state', 'idle');

  const closeBtn = document.createElement('button');
  closeBtn.className = 'lirea-companion-toggle';
  closeBtn.innerHTML = '&times;';
  closeBtn.title = 'Minimize Companion';

  stage.appendChild(mascot);
  stage.appendChild(closeBtn);
  dock.appendChild(bubble);
  dock.appendChild(stage);

  function mount() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mount);
      return;
    }
    document.body.appendChild(dock);

    // Initial greeting bubble
    setTimeout(() => {
      showBubble('Welcome to the sanctuary.');
      setTimeout(hideBubble, 4500);
    }, 1200);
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

  // Wire App State Hooks
  // 1. Search focus -> listening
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

  // 2. Buy Now clicked -> thinking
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

  // 3. Inactivity -> sleeping (after 2 minutes of quiet reading)
  let idleTimer = null;
  function resetIdle() {
    clearTimeout(idleTimer);
    if (mascot.getAttribute('state') === 'sleeping') {
      setMascotState('idle', 'Awake and ready.', 2000);
    }
    idleTimer = setTimeout(() => {
      setMascotState('sleeping', 'Zzz... peaceful reading.');
    }, 120000); // 2 minutes
  }

  ['mousemove', 'keydown', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, resetIdle, { passive: true });
  });
  resetIdle();

  // Expose Global Controller for external events (e.g. Razorpay success)
  window.LireaCompanion = {
    setState: setMascotState,
    speak: showBubble,
    celebrate: (bookTitle) => {
      setMascotState('celebrating', `🎉 “${bookTitle || 'Collector Edition'}” unlocked!`, 6000);
    }
  };

  console.log('✦ Liréa Books Wobnimo Reading Companion (Mochi) Initialized');
})();
