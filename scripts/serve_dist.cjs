const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 4173;
const DIST = path.join(__dirname, '..', 'dist');
const SHUTABUG = path.join(__dirname, '..', 'shutabug_site');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=UTF-8'
};

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0];

  if (reqPath === '/api/pricing/fx-rates') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
    res.end(JSON.stringify({ rates: { USD: 1, GBP: 0.79, EUR: 0.92, NGN: 1550, INR: 84, ZAR: 18, KES: 129, SAR: 3.75, CAD: 1.38 } }));
    return;
  }
  if (reqPath.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=UTF-8' });
    res.end(JSON.stringify({ user: null, ok: true }));
    return;
  }
  if (reqPath === '/site.webmanifest') {
    res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=UTF-8' });
    res.end(JSON.stringify({ name: 'Liréa Books Gallery', short_name: 'Liréa', start_url: '/bestsellers', display: 'standalone' }));
    return;
  }

  let filePath;
  if (reqPath === '/bestsellers' || reqPath === '/bestsellers/' || reqPath.startsWith('/shop/prints/')) {
    filePath = path.join(SHUTABUG, 'index.html');
  } else if (
    reqPath.startsWith('/_next/') ||
    reqPath === '/books_meta.json' ||
    reqPath === '/ebook_pdp.css' ||
    reqPath === '/ebook_pdp.js' ||
    (reqPath.startsWith('/covers/') && fs.existsSync(path.join(SHUTABUG, reqPath)))
  ) {
    filePath = path.join(SHUTABUG, reqPath);
  } else {
    if (reqPath === '/') reqPath = '/index.html';
    filePath = path.join(DIST, reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      const pubPath = path.join(PUBLIC_DIR, reqPath);
      if (fs.existsSync(pubPath) && !fs.statSync(pubPath).isDirectory()) {
        filePath = pubPath;
      } else {
        filePath = path.join(DIST, 'index.html');
      }
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Dist server running on http://localhost:${PORT}`);
});
