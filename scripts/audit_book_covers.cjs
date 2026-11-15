const fs = require('fs');

// Check all catalogs
const microCode = fs.readFileSync('public/books/pdp_catalog_micro.js', 'utf8');
const fakeWindow = {};
const fn = new Function('window', microCode);
fn(fakeWindow);

const catalog = fakeWindow.__LIREA_MICRO_CATALOG || {};
const bookKeys = Object.keys(catalog);
console.log('Total books in __LIREA_MICRO_CATALOG:', bookKeys.length);

let missingCovers = 0;
let existingCovers = 0;
const report = [];

bookKeys.forEach(id => {
  const b = catalog[id];
  let coverPath = b.cover || b.cover_image || `covers/${id}.jpg`;
  if (coverPath.startsWith('/')) coverPath = coverPath.slice(1);
  
  const publicPath = 'public/' + coverPath;
  const exists = fs.existsSync(publicPath) || fs.existsSync(coverPath);
  if (exists) {
    existingCovers++;
  } else {
    missingCovers++;
    report.push({ id, title: b.title, author: b.author, coverPath });
  }
});

console.log('Cover check results:');
console.log('Existing covers:', existingCovers);
console.log('Missing/broken covers:', missingCovers);
if (report.length > 0) {
  console.log('Sample missing covers:', report.slice(0, 10));
}
