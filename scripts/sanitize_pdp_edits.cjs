const fs = require('fs');

let html = fs.readFileSync('book.html', 'utf8');

const target = `        // Check user session edits & custom local edits
        try {
          var raw = sessionStorage.getItem('lirea_pdp_preview');
          if (raw) {
            var parsed = JSON.parse(raw);
            if (!id || parsed.id === id) {
              book = Object.assign({}, book || {}, parsed);
            }
          }
        } catch (_) {}

        try {
          var rawEdits = localStorage.getItem('lirea_book_edits_v1');
          if (rawEdits) {
            var allEdits = JSON.parse(rawEdits);
            if (allEdits && allEdits[id]) {
              book = Object.assign({}, book || {}, allEdits[id]);
            }
          }
        } catch (_) {}`;

const replacement = `        // Check user session edits & custom local edits (Anti-Tamper Sanitized)
        var originalPrice = book ? book.price : null;
        var originalTier = book ? book.tier : null;
        var originalIsFree = book ? book.isFree : null;
        try {
          var raw = sessionStorage.getItem('lirea_pdp_preview');
          if (raw) {
            var parsed = JSON.parse(raw);
            if (!id || parsed.id === id) {
              delete parsed.price;
              delete parsed.tier;
              delete parsed.isFree;
              book = Object.assign({}, book || {}, parsed);
            }
          }
        } catch (_) {}

        try {
          var rawEdits = localStorage.getItem('lirea_book_edits_v1');
          if (rawEdits) {
            var allEdits = JSON.parse(rawEdits);
            if (allEdits && allEdits[id]) {
              var safeEdit = Object.assign({}, allEdits[id]);
              delete safeEdit.price;
              delete safeEdit.tier;
              delete safeEdit.isFree;
              book = Object.assign({}, book || {}, safeEdit);
            }
          }
        } catch (_) {}

        // Enforce immutable price & tier authority
        if (book) {
          if (originalPrice) book.price = originalPrice;
          if (originalTier) book.tier = originalTier;
          if (originalIsFree !== null) book.isFree = originalIsFree;
        }`;

if (!html.includes(target)) {
  console.error('Target not found in book.html');
  process.exit(1);
}

html = html.replace(target, replacement);
fs.writeFileSync('book.html', html, 'utf8');
console.log('✅ Successfully sanitized book.html to prevent price tampering via localStorage/sessionStorage.');
