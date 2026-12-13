const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

if (!fs.existsSync(DIST)) {
  console.error('Missing dist/');
  process.exit(1);
}

// Redirect /bestsellers cleanly to the native in-app Liréa Bestsellers view (/?bestsellers)
const redirectHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/?bestsellers"><title>Bestsellers — Liréa Books</title><script>location.replace("/?bestsellers");</script></head><body></body></html>';
fs.mkdirSync(path.join(DIST, 'bestsellers'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'bestsellers', 'index.html'), redirectHtml);
fs.writeFileSync(path.join(DIST, 'bestsellers.html'), redirectHtml);

fs.writeFileSync(
  path.join(DIST, 'site.webmanifest'),
  JSON.stringify({ name: 'Liréa Books', short_name: 'Liréa', start_url: '/', display: 'standalone' })
);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

console.log('[postbuild] Configured native /bestsellers -> /?bestsellers redirect in dist/ (zero Shutabug assets).');
