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

// Sync root legal and style files to public (minify style.css via esbuild)
['privacy.html', 'terms.html', 'logo-seal.png', 'logo-seal-sm.webp'].forEach(f => {
  if (fs.existsSync(f)) fs.copyFileSync(f, path.join('public', f));
});
if (fs.existsSync('style.css')) {
  let cssOut = fs.readFileSync('style.css', 'utf8');
  try {
    const esbuild = require('esbuild');
    cssOut = esbuild.transformSync(cssOut, { loader: 'css', minify: true }).code;
  } catch (e) {
    console.warn('esbuild CSS minification skipped:', e.message);
  }
  fs.writeFileSync(path.join('public', 'style.css'), cssOut);
}
console.log('Legal, minified style, and logo assets synchronized to public/');

// Automatically update Service Worker cache name with build timestamp for instant cache-busting
const swPath = 'sw.js';
if (fs.existsSync(swPath)) {
  let swContent = fs.readFileSync(swPath, 'utf8');
  const buildId = Date.now().toString(36);
  swContent = swContent.replace(/const CACHE_NAME = ['"]lirea-sanctuary-[^'"]+['"];/, `const CACHE_NAME = 'lirea-sanctuary-${buildId}';`);
  fs.writeFileSync(swPath, swContent, 'utf8');
  if (!fs.existsSync('public')) fs.mkdirSync('public', { recursive: true });
  fs.writeFileSync(path.join('public', 'sw.js'), swContent, 'utf8');
  console.log(`Service Worker updated with build tag: lirea-sanctuary-${buildId}`);
}
