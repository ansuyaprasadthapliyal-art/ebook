/**
 * Liréa Books — Vintage Thermal Receipt Printer
 * Adapted from Dan Hollick's Receipt Printer (dqnamo.com/kitchen)
 * Provides physical, tactile order confirmation and Ex-Libris keepsake for book purchases.
 */
(function() {
  'use strict';

  // Generate 40-tooth serrated tear edge clip-path
  const receiptToothCount = 40;
  const receiptToothDepth = 4;
  const points = [];
  for (let i = 0; i < receiptToothCount * 2; i++) {
    const x = 100 - ((i + 1) * 100) / (receiptToothCount * 2);
    const y = i % 2 === 0 ? "100%" : `calc(100% - ${receiptToothDepth}px)`;
    points.push(`${x}% ${y}`);
  }
  const receiptClipPath = `polygon(0 0, 100% 0, 100% calc(100% - ${receiptToothDepth}px), ${points.join(", ")})`;

  // Keyframe stepping for mechanical line-by-line printer feed
  const printingKeyframes = [
    { transform: "translateY(calc(-100% + 4px))", offset: 0 },
    { transform: "translateY(-91%)", offset: 0.075 },
    { transform: "translateY(-91%)", offset: 0.105 },
    { transform: "translateY(-81%)", offset: 0.18 },
    { transform: "translateY(-81%)", offset: 0.21 },
    { transform: "translateY(-70%)", offset: 0.285 },
    { transform: "translateY(-70%)", offset: 0.315 },
    { transform: "translateY(-58%)", offset: 0.39 },
    { transform: "translateY(-58%)", offset: 0.42 },
    { transform: "translateY(-45%)", offset: 0.495 },
    { transform: "translateY(-45%)", offset: 0.525 },
    { transform: "translateY(-32%)", offset: 0.6 },
    { transform: "translateY(-32%)", offset: 0.63 },
    { transform: "translateY(-20%)", offset: 0.705 },
    { transform: "translateY(-20%)", offset: 0.735 },
    { transform: "translateY(-10%)", offset: 0.81 },
    { transform: "translateY(-10%)", offset: 0.84 },
    { transform: "translateY(-3%)", offset: 0.915 },
    { transform: "translateY(-3%)", offset: 0.945 },
    { transform: "translateY(0%)", offset: 1 }
  ];

  // Optional subtle Web Audio mechanical printhead click clicks
  function playMechanicalTick() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.03);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch(e) {
      // Audio autoplay restrictions graceful fallback
    }
  }

  function createModalContainer() {
    let container = document.getElementById('lirea-receipt-printer-modal');
    if (!container) {
      container = document.createElement('div');
      container.id = 'lirea-receipt-printer-modal';
      container.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(8, 11, 18, 0.78);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        padding: 1rem;
        opacity: 0;
        transition: opacity 0.3s cubic-bezier(0.23, 1, 0.32, 1);
      `;
      document.body.appendChild(container);

      // Dismiss on backdrop click
      container.addEventListener('click', function(e) {
        if (e.target === container) {
          LireaReceiptPrinter.close();
        }
      });
    }
    return container;
  }

  const LireaReceiptPrinter = {
    print: function(data = {}) {
      const container = createModalContainer();
      const orderId = data.orderId || ('RZP-' + Math.random().toString(36).substring(2, 9).toUpperCase());
      const bookId = data.bookId || 'book-focus-architecture';
      const title = data.title || 'The Attention Advantage';
      const author = data.author || (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG && window.__LIREA_MICRO_CATALOG[bookId] && window.__LIREA_MICRO_CATALOG[bookId].author) || 'Masterwork Author';
      const price = data.price || '₹399.00';
      const format = data.format || 'Unabridged Masterpiece Edition';
      const dateStr = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      const timeStr = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });

      container.innerHTML = `
        <div class="receipt-machine-wrapper" style="
          position: relative;
          width: 100%;
          max-width: 410px;
          display: flex;
          flex-direction: column;
          align-items: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        ">
          <!-- Close Button -->
          <button type="button" onclick="LireaReceiptPrinter.close()" style="
            position: absolute;
            top: -46px;
            right: 0;
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.15);
            color: #f1f5f9;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 18px;
            transition: all 0.2s ease;
          " onmouseover="this.style.background='rgba(255,255,255,0.2)'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">&times;</button>

          <!-- 1. Printer Machine Enclosure -->
          <div class="printer-machine" style="
            position: relative;
            width: 100%;
            background: linear-gradient(180deg, #27272a 0%, #18181b 100%);
            border: 1px solid #3f3f46;
            border-radius: 1.5rem;
            padding: 0.85rem 0.85rem 2.2rem 0.85rem;
            box-shadow: 0 24px 48px -12px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12), inset 0 -1px 0 rgba(0,0,0,0.5);
            z-index: 20;
          ">
            <!-- Header with Brand & Power Indicator -->
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 0.5rem 0.6rem 0.5rem;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 8px #22c55e;"></span>
                <span style="font-size: 0.72rem; font-weight: 700; letter-spacing: 0.12em; color: #a1a1aa; text-transform: uppercase;">Liréa Thermal Press · TP-90</span>
              </div>
              <span style="font-size: 0.68rem; color: #71717a; font-family: monospace;">ONLINE</span>
            </div>

            <!-- OLED Status Screen -->
            <div id="printer-oled-screen" style="
              background: #09090b;
              border: 1px solid #27272a;
              border-radius: 0.85rem;
              padding: 0.85rem 1rem;
              display: flex;
              align-items: center;
              gap: 12px;
              box-shadow: inset 0 2px 8px rgba(0,0,0,0.9);
            ">
              <span id="printer-oled-icon" style="display: grid; place-items: center; width: 22px; height: 22px; color: #c5a059;">
                <svg style="animation: spin 1s linear infinite;" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
                  <path d="M12 2a10 10 0 0 1 10 10"></path>
                </svg>
              </span>
              <div style="min-width: 0; flex: 1;">
                <div id="printer-oled-title" style="font-size: 0.85rem; font-weight: 600; color: #f4f4f5; line-height: 1.2;">Processing Order...</div>
                <div id="printer-oled-sub" style="font-size: 0.72rem; color: #a1a1aa; margin-top: 2px;">Authenticating Razorpay payment signature</div>
              </div>
            </div>

            <!-- Paper Dispenser Slot (Dark Mechanical Slit) -->
            <div style="
              position: absolute;
              left: 1.5rem;
              right: 1.5rem;
              bottom: 0.8rem;
              height: 8px;
              background: #09090b;
              border-radius: 4px;
              box-shadow: inset 0 2px 6px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.06);
              z-index: 30;
            "></div>
          </div>

          <!-- 2. Paper Output Chute (Feeds down out of the slit) -->
          <div style="
            position: relative;
            z-index: 10;
            margin-top: -12px;
            width: 88%;
            max-width: 360px;
            overflow: hidden;
            padding: 0 6px 16px 6px;
          ">
            <!-- Shadow above paper inside slot -->
            <div style="
              position: absolute;
              top: 0;
              left: 12px;
              right: 12px;
              height: 12px;
              background: linear-gradient(180deg, rgba(0,0,0,0.8) 0%, transparent 100%);
              z-index: 25;
              pointer-events: none;
            "></div>

            <!-- The Physical Paper Article -->
            <article id="receipt-paper-roll" style="
              position: relative;
              background: #fbf9f4;
              color: #18181b;
              padding: 1.5rem 1.4rem 2rem 1.4rem;
              font-family: 'SF Mono', Monaco, Inconsolata, 'Roboto Mono', monospace;
              clip-path: ${receiptClipPath};
              -webkit-clip-path: ${receiptClipPath};
              box-shadow: 0 12px 30px rgba(0,0,0,0.35);
              transform: translateY(calc(-100% + 4px));
              will-change: transform;
            ">
              <!-- Header -->
              <div style="text-align: center; border-bottom: 1px dashed #d4d4d8; padding-bottom: 1rem; margin-bottom: 1rem;">
                <div style="font-size: 1.15rem; font-weight: 800; letter-spacing: 0.12em; color: #09090b; font-family: 'Playfair Display', serif;">LIRÉA BOOKS</div>
                <div style="font-size: 0.68rem; letter-spacing: 0.08em; text-transform: uppercase; color: #71717a; margin-top: 3px;">Sanctuary Archive · Official Receipt</div>
                <div style="font-size: 0.65rem; color: #a1a1aa; margin-top: 4px;">Verified Razorpay Merchant Token</div>
              </div>

              <!-- Metadata -->
              <div style="font-size: 0.72rem; line-height: 1.6; margin-bottom: 1rem; color: #3f3f46;">
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #71717a;">DATE:</span>
                  <span>${dateStr} ${timeStr}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #71717a;">TXN ID:</span>
                  <span style="font-weight: 600;">${orderId}</span>
                </div>
                <div style="display: flex; justify-content: space-between;">
                  <span style="color: #71717a;">SANCTUARY ID:</span>
                  <span>${bookId}</span>
                </div>
              </div>

              <!-- Item Breakdown Table -->
              <div style="border-top: 1px dashed #d4d4d8; border-bottom: 1px dashed #d4d4d8; padding: 0.85rem 0; margin-bottom: 1rem;">
                <div style="font-size: 0.85rem; font-weight: 700; color: #09090b; line-height: 1.3;">${title}</div>
                <div style="font-size: 0.72rem; color: #71717a; margin-top: 2px;">By ${author}</div>
                <div style="font-size: 0.68rem; color: #a1a1aa; margin-top: 2px;">Format: ${format}</div>
                <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 8px; font-weight: 700; font-size: 0.95rem; color: #09090b;">
                  <span>AMOUNT PAID</span>
                  <span style="font-size: 1.05rem; color: #047857;">${price}</span>
                </div>
              </div>

              <!-- Ex-Libris Seal & Barcode -->
              <div style="text-align: center; margin-bottom: 1.25rem;">
                <div style="display: inline-block; padding: 4px 10px; border: 1px solid #c5a059; border-radius: 4px; font-size: 0.65rem; font-weight: 700; color: #876729; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 10px;">
                  ✦ EX-LIBRIS LICENSED COPY ✦
                </div>
                <!-- SVG Barcode -->
                <svg width="220" height="42" viewBox="0 0 220 42" fill="#18181b" style="margin: 0 auto; display: block;">
                  <rect x="0" y="0" width="3" height="34"/>
                  <rect x="5" y="0" width="2" height="34"/>
                  <rect x="10" y="0" width="4" height="34"/>
                  <rect x="16" y="0" width="1" height="34"/>
                  <rect x="20" y="0" width="3" height="34"/>
                  <rect x="25" y="0" width="2" height="34"/>
                  <rect x="30" y="0" width="5" height="34"/>
                  <rect x="38" y="0" width="2" height="34"/>
                  <rect x="42" y="0" width="4" height="34"/>
                  <rect x="48" y="0" width="1" height="34"/>
                  <rect x="52" y="0" width="3" height="34"/>
                  <rect x="58" y="0" width="4" height="34"/>
                  <rect x="65" y="0" width="2" height="34"/>
                  <rect x="70" y="0" width="3" height="34"/>
                  <rect x="76" y="0" width="1" height="34"/>
                  <rect x="80" y="0" width="5" height="34"/>
                  <rect x="88" y="0" width="2" height="34"/>
                  <rect x="92" y="0" width="3" height="34"/>
                  <rect x="98" y="0" width="2" height="34"/>
                  <rect x="103" y="0" width="4" height="34"/>
                  <rect x="110" y="0" width="1" height="34"/>
                  <rect x="114" y="0" width="3" height="34"/>
                  <rect x="120" y="0" width="5" height="34"/>
                  <rect x="128" y="0" width="2" height="34"/>
                  <rect x="133" y="0" width="3" height="34"/>
                  <rect x="138" y="0" width="1" height="34"/>
                  <rect x="142" y="0" width="4" height="34"/>
                  <rect x="148" y="0" width="2" height="34"/>
                  <rect x="153" y="0" width="3" height="34"/>
                  <rect x="158" y="0" width="5" height="34"/>
                  <rect x="166" y="0" width="2" height="34"/>
                  <rect x="171" y="0" width="4" height="34"/>
                  <rect x="178" y="0" width="1" height="34"/>
                  <rect x="182" y="0" width="3" height="34"/>
                  <rect x="188" y="0" width="2" height="34"/>
                  <rect x="193" y="0" width="4" height="34"/>
                  <rect x="200" y="0" width="2" height="34"/>
                  <rect x="205" y="0" width="3" height="34"/>
                  <rect x="212" y="0" width="2" height="34"/>
                  <rect x="216" y="0" width="4" height="34"/>
                  <text x="110" y="42" font-size="8" font-family="monospace" text-anchor="middle" letter-spacing="4">* ${orderId} *</text>
                </svg>
              </div>

              <!-- Tactile Action Buttons on Receipt -->
              <div style="display: flex; flex-direction: column; gap: 10px; align-items: stretch; margin-top: 1rem;">
                <!-- 1. Tactile Button: Open Reader -->
                <button type="button" class="btn-tactile btn-tactile-gold tactile-md" style="width: 100%; display: grid;" onclick="window.location.href='/book.html?id=' + encodeURIComponent('${bookId}');">
                  <span class="tactile-base"></span>
                  <span class="tactile-face" style="width: 100%;">
                    <span>Open in Sanctuary Reader</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 6px;"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                  </span>
                </button>

                <!-- 2. Tactile Button: Print / Save -->
                <button type="button" class="btn-tactile btn-tactile-obsidian tactile-sm" style="width: 100%; display: grid;" onclick="window.print();">
                  <span class="tactile-base"></span>
                  <span class="tactile-face" style="width: 100%;">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                    <span>Print / Save Receipt</span>
                  </span>
                </button>
              </div>
            </article>
          </div>
        </div>
      `;

      // Show modal
      container.style.display = 'flex';
      setTimeout(() => {
        container.style.opacity = '1';
      }, 20);

      // Stage 1: Processing (0ms - 900ms)
      const paper = document.getElementById('receipt-paper-roll');
      const oledTitle = document.getElementById('printer-oled-title');
      const oledSub = document.getElementById('printer-oled-sub');
      const oledIcon = document.getElementById('printer-oled-icon');

      setTimeout(() => {
        // Stage 2: Printing (900ms - 2700ms)
        if (oledTitle) oledTitle.textContent = 'Printing Your Receipt...';
        if (oledSub) oledSub.textContent = 'Dispensing physical Ex-Libris keepsake';

        // Play stepped ticks during feed
        let ticks = 0;
        const tickInterval = setInterval(() => {
          playMechanicalTick();
          ticks++;
          if (ticks > 8) clearInterval(tickInterval);
        }, 180);

        // Execute stepped ratchet animation
        if (paper && paper.animate) {
          const anim = paper.animate(printingKeyframes, {
            duration: 1800,
            fill: 'forwards',
            easing: 'linear'
          });

          anim.onfinish = () => {
            clearInterval(tickInterval);
            // Stage 3: Complete
            paper.style.transform = 'translateY(0%)';
            if (oledTitle) {
              oledTitle.textContent = 'Order Complete';
              oledTitle.style.color = '#4ade80';
            }
            if (oledSub) oledSub.textContent = 'Added to your Sanctuary Library';
            if (oledIcon) {
              oledIcon.style.color = '#22c55e';
              oledIcon.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
            }
          };
        } else if (paper) {
          paper.style.transform = 'translateY(0%)';
        }
      }, 800);
    },

    close: function() {
      const container = document.getElementById('lirea-receipt-printer-modal');
      if (container) {
        container.style.opacity = '0';
        setTimeout(() => {
          container.style.display = 'none';
        }, 300);
      }
    }
  };

  // Expose globally
  window.LireaReceiptPrinter = LireaReceiptPrinter;

  // Add keyframe spinner helper style
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @media print {
      body * { visibility: hidden !important; }
      #lirea-receipt-printer-modal, #lirea-receipt-printer-modal * { visibility: visible !important; }
      #lirea-receipt-printer-modal { position: absolute !important; left: 0 !important; top: 0 !important; background: transparent !important; }
      .printer-machine { display: none !important; }
      #receipt-paper-roll { box-shadow: none !important; clip-path: none !important; }
    }
  `;
  document.head.appendChild(style);

  console.log('✦ Liréa Tactile Receipt Printer Initialized');
})();
