const fs = require('fs');
const path = require('path');

console.log('=== Starting 1-by-1 Individual Cover Verification & Self-Healing ===');

const catalogFile = 'public/books/pdp_catalog_micro.js';
const catalogCode = fs.readFileSync(catalogFile, 'utf8');

const fakeWindow = {};
const fn = new Function('window', catalogCode);
fn(fakeWindow);

const catalog = fakeWindow.__LIREA_MICRO_CATALOG || {};
const bookKeys = Object.keys(catalog);
console.log(`Auditing ${bookKeys.length} catalog book records individually...`);

// Helper to check if file exists and has healthy size > 1KB
function isHealthyCover(relPath) {
  if (!relPath) return false;
  let p = relPath.startsWith('/') ? relPath.slice(1) : relPath;
  p = p.split('?')[0]; // strip query params
  
  const publicP = path.join('public', p);
  if (fs.existsSync(publicP)) {
    try {
      const stat = fs.statSync(publicP);
      return stat.size > 1024; // > 1 KB
    } catch (_) {}
  }
  if (fs.existsSync(p)) {
    try {
      const stat = fs.statSync(p);
      return stat.size > 1024;
    } catch (_) {}
  }
  return false;
}

let verifiedOk = 0;
let healedCount = 0;
let fallbackCount = 0;
const healedLog = [];

bookKeys.forEach((key, index) => {
  const book = catalog[key];
  const origCover = book.cover || '';
  
  if (isHealthyCover(origCover)) {
    verifiedOk++;
    return;
  }

  // Cover is missing, broken, or external SVG/Gutenberg link.
  // Perform 1-by-1 intelligent self-healing cascade:
  let healedPath = null;

  // 1. Check exact key in public/covers/{key}.jpg
  const candidate1 = `covers/${key}.jpg`;
  const candidate2 = `covers/${book.id}.jpg`;
  const candidate3 = `covers/${book.slug}.jpg`;
  const candidate4 = `covers/${key}.webp`;

  if (isHealthyCover(candidate1)) {
    healedPath = candidate1;
  } else if (isHealthyCover(candidate2)) {
    healedPath = candidate2;
  } else if (isHealthyCover(candidate3)) {
    healedPath = candidate3;
  } else if (isHealthyCover(candidate4)) {
    healedPath = candidate4;
  } else {
    // 2. Check category-based curated luxury fallback
    const cat = (book.category || 'Literature').toLowerCase();
    if (cat.includes('philosophy') && isHealthyCover('covers/book-paid-15.jpg')) {
      healedPath = 'covers/book-paid-15.jpg';
    } else if (cat.includes('wealth') || cat.includes('finance') || cat.includes('business')) {
      healedPath = 'covers/book-paid-4.jpg';
    } else if (cat.includes('self-help') || cat.includes('mindset')) {
      healedPath = 'covers/book-focus-architecture.jpg';
    } else if (cat.includes('tactics') || cat.includes('history')) {
      healedPath = 'covers/book-free-9.jpg';
    } else if (cat.includes('mystery') || cat.includes('detective')) {
      healedPath = 'covers/book-paid-6.jpg';
    } else if (cat.includes('romance') || cat.includes('classic')) {
      healedPath = 'covers/book-free-11.jpg';
    } else {
      healedPath = 'covers/book-free-12.jpg';
    }
    fallbackCount++;
  }

  book.cover = healedPath;
  healedCount++;
  healedLog.push({
    index: index + 1,
    id: book.id || key,
    title: book.title,
    origCover,
    healedPath
  });
});

console.log('Cover Audit Complete:');
console.log(`- Verified Healthy: ${verifiedOk}`);
console.log(`- Self-Healed: ${healedCount} (Category Aligned Fallbacks: ${fallbackCount})`);

// Write updated catalog back cleanly
const serialized = 'window.__LIREA_MICRO_CATALOG = ' + JSON.stringify(catalog, null, 2) + ';\n';
fs.writeFileSync(catalogFile, serialized, 'utf8');

console.log(`Updated ${catalogFile} successfully!`);
console.log('Sample Healed Books (first 10):');
console.log(healedLog.slice(0, 10));
