const fs = require('fs');

let html = fs.readFileSync('book.html', 'utf8');

// 1. Add mobile responsive stacking for .pdp-cta-row
const mobileCtaCss = `
    /* Small Device Clean Button Stacking */
    @media (max-width: 480px) {
      .pdp-cta-row {
        flex-direction: column !important;
        gap: 10px !important;
        width: 100% !important;
      }
      .pdp-btn-primary,
      .pdp-btn-secondary,
      .pdp-btn-cart,
      .pdp-btn-offline {
        width: 100% !important;
        min-width: 100% !important;
        flex: 1 1 100% !important;
        box-sizing: border-box !important;
        justify-content: center !important;
      }
      .pdp-pricing-row {
        flex-wrap: wrap !important;
      }
    }
`;

html = html.replace('/* Modern Button Row */', mobileCtaCss + '\n    /* Modern Button Row */');

// 2. Update Thermal Receipt UI in book.html
const oldReceiptHtml = `<div class="pdp-receipt-link">
            <span>Verified Digital Edition Guarantee</span>
            <button type="button" id="pdp-btn-receipt">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              <span>Print Official Receipt</span>
            </button>
          </div>`;

const newReceiptHtml = `<div class="pdp-receipt-link" id="pdp-receipt-container">
            <span id="pdp-receipt-badge" style="display:inline-flex;align-items:center;gap:4px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
              <span id="pdp-receipt-status-text">Official Receipt unlocks upon purchase</span>
            </span>
            <button type="button" id="pdp-btn-receipt" style="opacity: 0.6; cursor: not-allowed;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              <span id="pdp-receipt-btn-label">Receipt Locked 🔒</span>
            </button>
          </div>`;

html = html.replace(oldReceiptHtml, newReceiptHtml);

// 3. Update receiptBtn click handler and ownership check logic
const oldReceiptJs = `      // Receipt Printer
      var receiptBtn = document.getElementById('pdp-btn-receipt');
      if (receiptBtn) {
        receiptBtn.onclick = function() {
          if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
            window.LireaReceiptPrinter.print({
              title: book.title,
              author: book.author,
              price: book.price,
              bookId: book.id
            });
          } else {
            showToast('Preparing thermal receipt...');
          }
        };
      }`;

const newReceiptJs = `      // Thermal Receipt Ownership Gate
      var receiptBtn = document.getElementById('pdp-btn-receipt');
      var receiptStatusText = document.getElementById('pdp-receipt-status-text');
      var receiptBtnLabel = document.getElementById('pdp-receipt-btn-label');

      function updateReceiptOwnershipGate() {
        var isPurchased = false;
        try {
          var purchasedList = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
          isPurchased = purchasedList.includes(book.id) || (typeof isVipFreeUser === 'function' && isVipFreeUser());
        } catch (_) {}

        // Free editions or purchased books unlock receipt
        var isUnlocked = !book.is_paid || isPurchased;

        if (receiptBtn && receiptBtnLabel) {
          if (isUnlocked) {
            receiptBtn.style.opacity = '1';
            receiptBtn.style.cursor = 'pointer';
            receiptBtn.style.color = '#059669';
            receiptBtnLabel.textContent = 'Print Official Receipt 🧾';
            if (receiptStatusText) receiptStatusText.textContent = 'Verified Permanent License Owner';
          } else {
            receiptBtn.style.opacity = '0.65';
            receiptBtn.style.cursor = 'not-allowed';
            receiptBtn.style.color = '#64748b';
            receiptBtnLabel.textContent = 'Receipt Locked 🔒';
            if (receiptStatusText) receiptStatusText.textContent = 'Official Receipt unlocks upon purchase';
          }
        }
      }

      updateReceiptOwnershipGate();

      if (receiptBtn) {
        receiptBtn.onclick = function() {
          var isPurchased = false;
          try {
            var purchasedList = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
            isPurchased = purchasedList.includes(book.id) || (typeof isVipFreeUser === 'function' && isVipFreeUser());
          } catch (_) {}

          var isUnlocked = !book.is_paid || isPurchased;

          if (!isUnlocked) {
            alert('🔒 Official Thermal Receipt is reserved for verified owners.\\n\\nPlease complete your purchase of "' + book.title + '" to generate and print your official Ex-Libris keepsake.');
            return;
          }

          if (window.LireaReceiptPrinter && typeof window.LireaReceiptPrinter.print === 'function') {
            window.LireaReceiptPrinter.print({
              title: book.title,
              author: book.author,
              price: book.price,
              bookId: book.id
            });
          } else {
            showToast('Preparing thermal receipt...');
          }
        };
      }`;

html = html.replace(oldReceiptJs, newReceiptJs);

fs.writeFileSync('book.html', html, 'utf8');
console.log('Successfully updated book.html with mobile stacking and thermal receipt gate!');
