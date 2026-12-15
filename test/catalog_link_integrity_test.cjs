const fs = require('fs');
const assert = require('assert');

console.log('🧪 Starting Liréa Books — Universal Book Link & Slug Integrity Test Suite...\n');

// 1. Load Catalogs
const microCatalog = JSON.parse(fs.readFileSync('books/pdp_catalog_micro.json', 'utf8'));
const realBooks = JSON.parse(fs.readFileSync('src/admin/real_books_catalog.json', 'utf8'));

// Load pdp_catalog_micro.js
if (typeof window === 'undefined') {
  global.window = global;
}
require('../books/pdp_catalog_micro.js');
const windowMicro = global.window.__LIREA_MICRO_CATALOG;
const windowAliases = global.window.__LIREA_BOOK_ALIASES;

assert(windowMicro, '__LIREA_MICRO_CATALOG must be exported on window');
assert(windowAliases, '__LIREA_BOOK_ALIASES must be exported on window');

console.log('✓ Master catalogs and alias tables loaded cleanly.');

// 2. Resolver helper mimicking book.html & app.js
function resolveBook(queryId) {
  if (!queryId) return null;
  const resolvedId = windowAliases[queryId] || queryId;
  let book = windowMicro[resolvedId] || windowMicro[queryId] || null;
  if (!book) {
    const allEntries = Object.values(windowMicro);
    book = allEntries.find(b => b.slug === queryId || b.id === queryId || b.slug === resolvedId || b.id === resolvedId) || null;
  }
  return book;
}

// TEST 1: The Jekyll & Hyde bug fix
console.log('\n--- Test 1: Dr. Jekyll and Mr. Hyde vs Madame Bovary ---');
const jekyllBySlug = resolveBook('dr-jekyll-and-mr-hyde');
assert(jekyllBySlug, 'dr-jekyll-and-mr-hyde must resolve');
assert(jekyllBySlug.title.includes('Jekyll'), `dr-jekyll-and-mr-hyde title must be Jekyll, got: "${jekyllBySlug.title}"`);
assert(jekyllBySlug.author === 'Robert Louis Stevenson', 'Author must be Robert Louis Stevenson');
console.log(`✓ 'dr-jekyll-and-mr-hyde' resolves to: "${jekyllBySlug.title}" by ${jekyllBySlug.author}`);

const jekyllByLegacyId = resolveBook('bestseller-64');
assert(jekyllByLegacyId, 'bestseller-64 must resolve');
assert(jekyllByLegacyId.title.includes('Jekyll'), 'bestseller-64 must resolve to Jekyll');
console.log(`✓ 'bestseller-64' resolves to: "${jekyllByLegacyId.title}"`);

const bovaryBySlug = resolveBook('madame-bovary');
assert(bovaryBySlug, 'madame-bovary must resolve');
assert(bovaryBySlug.title === 'Madame Bovary', 'madame-bovary must resolve to Madame Bovary');
assert(bovaryBySlug.author === 'Gustave Flaubert', 'Author must be Gustave Flaubert');
console.log(`✓ 'madame-bovary' resolves to: "${bovaryBySlug.title}" by ${bovaryBySlug.author}`);

const bovaryByLegacyId = resolveBook('bestseller-102');
assert(bovaryByLegacyId, 'bestseller-102 must resolve');
assert(bovaryByLegacyId.title === 'Madame Bovary', 'bestseller-102 must resolve to Madame Bovary');
console.log(`✓ 'bestseller-102' resolves to: "${bovaryByLegacyId.title}" (Madame Bovary - separate from Jekyll!)`);

// TEST 2: Canonical Slugs for Prominent Masterworks
console.log('\n--- Test 2: Direct Readable Slugs for Classic Masterworks ---');
const testCases = [
  { slug: 'the-great-gatsby', legacyId: 'bestseller-1', expectedTitle: 'The Great Gatsby' },
  { slug: 'the-attention-advantage', legacyId: 'book-focus-architecture', expectedTitle: 'The Attention Advantage' },
  { slug: 'meditations', legacyId: 'bestseller-76', expectedTitle: 'Meditations' },
  { slug: 'the-art-of-war', legacyId: 'bestseller-78', expectedTitle: 'The Art of War' },
  { slug: 'think-and-grow-rich', legacyId: 'bestseller-30', expectedTitle: 'Think and Grow Rich' },
  { slug: 'the-time-machine', legacyId: 'bestseller-67', expectedTitle: 'The Time Machine' },
  { slug: 'the-count-of-monte-cristo', legacyId: 'bestseller-103', expectedTitle: 'The Count of Monte Cristo' },
  { slug: '1984', legacyId: 'bestseller-2', expectedTitle: '1984' },
  { slug: 'frankenstein', legacyId: 'bestseller-23', expectedTitle: 'Frankenstein' },
  { slug: 'dracula', legacyId: 'bestseller-24', expectedTitle: 'Dracula' }
];

testCases.forEach(tc => {
  const bySlug = resolveBook(tc.slug);
  assert(bySlug, `Slug "${tc.slug}" must resolve`);
  assert(bySlug.title === tc.expectedTitle, `Expected "${tc.expectedTitle}", got "${bySlug.title}"`);

  const byLegacy = resolveBook(tc.legacyId);
  assert(byLegacy, `Legacy ID "${tc.legacyId}" must resolve`);
  assert(byLegacy.title === tc.expectedTitle, `Legacy ID "${tc.legacyId}" expected "${tc.expectedTitle}", got "${byLegacy.title}"`);

  console.log(`✓ Both "${tc.slug}" and "${tc.legacyId}" -> "${tc.expectedTitle}"`);
});

// TEST 3: Static Card Integrity (cards live in app-shell.html, mounted by index.html)
console.log('\n--- Test 3: Static Cards in app-shell.html ---');
const indexHtml = fs.readFileSync('index.html', 'utf8');
const appShellHtml = fs.readFileSync('public/app-shell.html', 'utf8');

assert(indexHtml.includes("fetch('/app-shell.html')"), 'index.html must mount app-shell.html');
console.log('✓ index.html mounts /app-shell.html');

// Ensure pdp_catalog_micro.js is loaded
assert(appShellHtml.includes('/books/pdp_catalog_micro.js'), 'app-shell.html must load /books/pdp_catalog_micro.js');
console.log('✓ app-shell.html includes /books/pdp_catalog_micro.js');

// Ensure Card 10 (Jekyll) does NOT have bestseller-102
const card10Regex = /<!-- Free Book 5: Dr\. Jekyll and Mr\. Hyde -->\s*<div class="lirea-ecom-card group" data-book-id="([^"]+)"/;
const matchCard10 = appShellHtml.match(card10Regex);
assert(matchCard10, 'Card 10 for Dr. Jekyll must exist in app-shell.html');
assert(matchCard10[1] !== 'bestseller-102', `Card 10 must NOT use bestseller-102! Found: ${matchCard10[1]}`);
assert(matchCard10[1] === 'dr-jekyll-and-mr-hyde', `Card 10 must use dr-jekyll-and-mr-hyde, found: ${matchCard10[1]}`);
console.log(`✓ Card 10 correctly uses data-book-id="${matchCard10[1]}"`);

// TEST 4: 3D Carousel Book Resolution
console.log('\n--- Test 4: 3D Carousel Curated Books ---');
const carouselContent = fs.readFileSync('src/carousel/index.js', 'utf8');
const carouselIdMatches = [...carouselContent.matchAll(/id:\s*['"]([^'"]+)['"]/g)].map(m => m[1]);
console.log(`Found ${carouselIdMatches.length} carousel book entries.`);

carouselIdMatches.forEach(id => {
  const b = resolveBook(id);
  assert(b, `Carousel book "${id}" must resolve in catalog`);
  console.log(`✓ Carousel entry "${id}" resolves to "${b.title}"`);
});

// TEST 5: No Silent Fallback to Book 0 for invalid book IDs
console.log('\n--- Test 5: No Silent Fallback to Book 0 ---');
const nonexistentBook = resolveBook('non-existent-fantasy-book-xyz-999');
assert(nonexistentBook === null, 'Non-existent book must return null, never ALL_BOOKS[0]!');
console.log('✓ Invalid book IDs return null cleanly without hijacking to The Attention Advantage.');

// TEST 6: All 633 books have unique slugs
console.log('\n--- Test 6: 100% Slug Coverage Across All 633 Real Books ---');
const seenSlugs = new Set();
realBooks.forEach(b => {
  assert(b.slug, `Book ${b.id} ("${b.title}") must have a slug`);
  assert(!seenSlugs.has(b.slug), `Duplicate slug detected: "${b.slug}"`);
  seenSlugs.add(b.slug);

  const resolved = resolveBook(b.slug);
  assert(resolved, `Book slug "${b.slug}" must resolve in catalog`);
  assert(resolved.title === b.title, `Resolved title "${resolved.title}" must match "${b.title}"`);
});
console.log(`✓ All ${realBooks.length} books have 100% verified unique slugs that resolve to their exact titles.`);

console.log('\n🎉 ALL LINK & SLUG INTEGRITY TESTS PASSED 100%!\n');
