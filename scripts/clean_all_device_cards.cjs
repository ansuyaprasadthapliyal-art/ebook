const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

// 1. In renderCatalogBookCard (around line 3015)
// Replace multi-button clutter with a clean single action button across ALL devices
const oldActionGroup1 = `<div class="book-card-action-group">
            \${isPaid && !owned
              ? \`
                <button type="button" class="book-card-sample-btn kindle-sample-btn btn-read-sample" data-action="sample" title="Read Free Sample">Read Sample</button>
                <button type="button" class="book-card-cart-btn kindle-cart-btn" data-action="cart">Add to Cart</button>
                <button type="button" class="book-card-buy-btn kindle-buy-1click-btn" data-action="buy" title="Buy now with 1-Click">Buy now with 1-Click</button>
              \`
              : \`<button type="button" class="book-card-cart-btn kindle-read-now-btn btn-read-sample" data-action="read">Read Now</button>\`
            }
          </div>`;

const newActionGroup1 = `<div class="book-card-action-group" style="width:100%;">
            \${isPaid && !owned
              ? \`<button type="button" class="book-card-buy-btn kindle-buy-1click-btn" data-action="details" title="View Edition & Read Sample" style="width:100%; justify-content:center; text-align:center;">View Edition</button>\`
              : \`<button type="button" class="book-card-cart-btn kindle-read-now-btn btn-read-sample" data-action="read" style="width:100%; justify-content:center; text-align:center;">Read Now</button>\`
            }
          </div>`;

if (appJs.includes(oldActionGroup1)) {
  appJs = appJs.replace(oldActionGroup1, newActionGroup1);
  console.log('1. Updated catalog card action group.');
} else {
  console.error('Failed to find oldActionGroup1');
}

// 2. In Recommendations Carousel (around line 14645)
const oldRecActions = `<div class="kindle-rec-actions" style="margin-top:6px;">
            \${book.isPaid && !book.isOwned
              ? \`
                <button type="button" class="kindle-rec-buy-btn kindle-buy-1click-btn btn-read-sample" data-action="buy" data-book-id="\${escapeHTML(book.id)}" title="Buy now with 1-Click">Buy 1-Click</button>
                <button type="button" class="kindle-rec-sample-btn kindle-sample-btn btn-read-sample" data-action="sample" data-book-id="\${escapeHTML(book.id)}">Read Sample</button>
              \`
              : \`<button type="button" class="kindle-rec-read-now-btn kindle-read-now-btn btn-read-sample" data-action="read" data-book-id="\${escapeHTML(book.id)}" style="width:100%; text-align:center;">Read Now</button>\`
            }
          </div>`;

const newRecActions = `<div class="kindle-rec-actions" style="margin-top:6px; width:100%;">
            \${book.isPaid && !book.isOwned
              ? \`<button type="button" class="kindle-rec-buy-btn kindle-buy-1click-btn" data-action="details" data-book-id="\${escapeHTML(book.id)}" title="View Edition & Read Sample" style="width:100%; text-align:center; justify-content:center;">View Edition</button>\`
              : \`<button type="button" class="kindle-rec-read-now-btn kindle-read-now-btn btn-read-sample" data-action="read" data-book-id="\${escapeHTML(book.id)}" style="width:100%; text-align:center; justify-content:center;">Read Now</button>\`
            }
          </div>`;

if (appJs.includes(oldRecActions)) {
  appJs = appJs.replace(oldRecActions, newRecActions);
  console.log('2. Updated recommendations card action group.');
} else {
  console.error('Failed to find oldRecActions');
}

// 3. Ensure clicking data-action="details" routes to /book.html?id=...
const clickHandlerSnippet = `document.addEventListener('click', (e) => {
    const detailsBtn = e.target.closest('[data-action="details"]');
    if (detailsBtn) {
      e.stopPropagation();
      e.preventDefault();
      const card = detailsBtn.closest('[data-book-id]');
      const bookId = detailsBtn.getAttribute('data-book-id') || (card && card.getAttribute('data-book-id'));
      if (bookId) {
        window.location.href = '/book.html?id=' + encodeURIComponent(bookId);
      }
      return;
    }
  }, true);`;

appJs = clickHandlerSnippet + '\n' + appJs;

fs.writeFileSync('app.js', appJs, 'utf8');
console.log('Successfully updated app.js for all devices!');
