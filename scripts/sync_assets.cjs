const fs = require('fs');
const path = require('path');

function syncDir(src, dest, extFilter) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const files = fs.readdirSync(src).filter(f => !extFilter || extFilter(f));
  let count = 0;
  files.forEach(f => {
    const srcFile = path.join(src, f);
    const destFile = path.join(dest, f);
    if (!fs.existsSync(destFile) || fs.statSync(srcFile).mtimeMs > fs.statSync(destFile).mtimeMs) {
      fs.copyFileSync(srcFile, destFile);
      count++;
    }
  });
  return { total: files.length, synced: count };
}

console.log('Synchronizing assets before build...');
const booksSync = syncDir('books', 'public/books', f => f.endsWith('.json') || f.endsWith('.js'));
const coversSync = syncDir('covers', 'public/covers', f => f.endsWith('.svg') || f.endsWith('.jpg') || f.endsWith('.png'));

console.log(`Books: ${booksSync.total} files (${booksSync.synced} updated to public/books)`);
console.log(`Covers: ${coversSync.total} files (${coversSync.synced} updated to public/covers)`);

// Sync root legal files to public
['privacy.html', 'terms.html'].forEach(f => {
  if (fs.existsSync(f)) fs.copyFileSync(f, path.join('public', f));
});
console.log('Legal files synchronized to public/');
