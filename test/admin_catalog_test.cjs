const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('====================================================');
console.log('🧪 RUNNING COMPREHENSIVE LIRÉA CATALOG & ROUTE TESTS');
console.log('====================================================');

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

// TEST 1: Check admin.html modal structure
const adminHtml = fs.readFileSync('admin.html', 'utf8');
assert(adminHtml.includes('id="admin-edit-book-modal"'), 'admin.html contains #admin-edit-book-modal');
assert(adminHtml.includes('id="edit-cover-url-input"'), 'admin.html contains cover URL input');
assert(adminHtml.includes('id="edit-book-title-input"'), 'admin.html contains title input');
assert(adminHtml.includes('id="admin-edit-save-btn"'), 'admin.html contains save button');

// TEST 2: Check bestseller-2 (1984) and bestseller-3 (The Prophet) covers
const b2Cover = fs.existsSync('public/covers/bestseller-2.jpg');
assert(b2Cover, 'public/covers/bestseller-2.jpg exists on disk');
const b2Size = b2Cover ? fs.statSync('public/covers/bestseller-2.jpg').size : 0;
assert(b2Size > 30000, `bestseller-2.jpg is a high-res cover (${b2Size} bytes, not SparkNotes 17KB)`);

const b3Cover = fs.existsSync('public/covers/bestseller-3.jpg');
assert(b3Cover, 'public/covers/bestseller-3.jpg exists on disk');
const b3Size = b3Cover ? fs.statSync('public/covers/bestseller-3.jpg').size : 0;
assert(b3Size > 20000, `bestseller-3.jpg is a high-res cover (${b3Size} bytes)`);

// TEST 3: Check real_books_catalog.json
const adminBooks = JSON.parse(fs.readFileSync('src/admin/real_books_catalog.json', 'utf8'));
const b2Admin = adminBooks.find(b => b.id === 'bestseller-2');
assert(b2Admin && b2Admin.title === '1984' && (b2Admin.cover.includes('bestseller-2') || b2Admin.cover.includes('1984')), 'real_books_catalog.json has 1984 pointing to valid cover');

const b3Admin = adminBooks.find(b => b.id === 'bestseller-3');
assert(b3Admin && b3Admin.title === 'The Prophet' && (b3Admin.cover.includes('bestseller-3') || b3Admin.cover.includes('prophet')), 'real_books_catalog.json has The Prophet pointing to valid cover');

// TEST 4: Check bestsellers_100_catalog.js
const b100Content = fs.readFileSync('books/bestsellers_100_catalog.js', 'utf8');
assert(b100Content.includes('"bestseller-2"') && b100Content.includes('1984'), 'bestsellers_100_catalog.js contains 1984');
assert(b100Content.includes('"bestseller-3"') && b100Content.includes('The Prophet'), 'bestsellers_100_catalog.js contains The Prophet');

// TEST 5: Check book.html PDP integration
const bookHtml = fs.readFileSync('book.html', 'utf8');
assert(bookHtml.includes('lirea_book_edits_v1'), 'book.html listens to lirea_book_edits_v1 for real-time admin sync');

// TEST 6: Check home-category-controller.js
const homeController = fs.readFileSync('src/components/home-category-controller.js', 'utf8');
assert(!homeController.includes('dorian-gray.svg') && !homeController.includes('time-machine.svg'), 'home-category-controller has no broken SVG overrides');

console.log('====================================================');
console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log('====================================================');

if (failed > 0) process.exit(1);
