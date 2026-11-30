const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 4180;
const ROOT = path.resolve(__dirname, '..', 'shutabug_site');
const ROOT_PROJECT = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.webmanifest']);
const ASSET_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.js', '.css', '.map', '.json', '.webmanifest']);

// In-Memory LRU Asset Cache (50 MB cap)
const MAX_CACHE_BYTES = 50 * 1024 * 1024;
const assetCache = new Map();
let cacheBytes = 0;

function setCachedAsset(key, entry) {
  const size = entry.raw.length + (entry.gz ? entry.gz.length : 0);
  if (size > 15 * 1024 * 1024) return; // skip huge single blobs
  if (assetCache.has(key)) {
    const prev = assetCache.get(key);
    cacheBytes -= prev.size;
    assetCache.delete(key);
  }
  while (cacheBytes + size > MAX_CACHE_BYTES && assetCache.size > 0) {
    const oldestKey = assetCache.keys().next().value;
    const oldest = assetCache.get(oldestKey);
    cacheBytes -= oldest.size;
    assetCache.delete(oldestKey);
  }
  entry.size = size;
  assetCache.set(key, entry);
  cacheBytes += size;
}

function getCacheControl(reqPath, ext) {
  if (reqPath.includes('/_next/static/immutable/') || reqPath.startsWith('/covers/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (ext === '.html' || reqPath === '/books_meta.json') {
    return 'no-cache';
  }
  return 'public, max-age=3600';
}

const FX_JSON = Buffer.from(JSON.stringify({
  rates: { USD: 1, GBP: 0.79, EUR: 0.92, NGN: 1550, INR: 84, ZAR: 18, KES: 129, SAR: 3.75, CAD: 1.38 }
}));
const USER_JSON = Buffer.from(JSON.stringify({ user: null, ok: true }));
const MANIFEST_JSON = Buffer.from(JSON.stringify({
  name: 'Liréa Books Gallery', short_name: 'Liréa', start_url: '/', display: 'standalone'
}));

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  let reqPath = req.url.split('?')[0];
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';

  if (reqPath === '/api/pricing/fx-rates') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
    res.end(FX_JSON);
    return;
  }
  if (reqPath.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(USER_JSON);
    return;
  }
  if (reqPath === '/site.webmanifest') {
    res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    res.end(MANIFEST_JSON);
    return;
  }

  let filePath = path.join(ROOT, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const publicAlt = path.join(ROOT_PROJECT, 'public', reqPath);
    const rootAlt = path.join(ROOT_PROJECT, reqPath);
    if (fs.existsSync(publicAlt) && !fs.statSync(publicAlt).isDirectory()) {
      filePath = publicAlt;
    } else if (fs.existsSync(rootAlt) && !fs.statSync(rootAlt).isDirectory()) {
      filePath = rootAlt;
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  if (ASSET_EXTS.has(ext) && !fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const indexPath = path.join(filePath, 'index.html');
    filePath = fs.existsSync(indexPath) ? indexPath : path.join(ROOT, 'index.html');
  }

  const finalExt = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[finalExt] || 'application/octet-stream';
  const cacheControl = getCacheControl(reqPath, finalExt);
  const acceptGz = (req.headers['accept-encoding'] || '').includes('gzip');

  fs.stat(filePath, (statErr, stats) => {
    if (statErr) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    let cached = assetCache.get(filePath);
    if (cached && cached.mtimeMs === stats.mtimeMs) {
      // LRU refresh
      assetCache.delete(filePath);
      assetCache.set(filePath, cached);
      if (req.headers['if-none-match'] === cached.etag) {
        res.writeHead(304, { 'ETag': cached.etag, 'Cache-Control': cacheControl });
        res.end();
        return;
      }
      const headers = { 'Content-Type': contentType, 'ETag': cached.etag, 'Cache-Control': cacheControl, 'Vary': 'Accept-Encoding' };
      if (acceptGz && cached.gz) {
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(200, headers);
        res.end(cached.gz);
      } else {
        res.writeHead(200, headers);
        res.end(cached.raw);
      }
      return;
    }

    fs.readFile(filePath, (err, raw) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }
      const etag = '"' + crypto.createHash('md5').update(raw).digest('hex').slice(0, 16) + '"';
      const gz = (COMPRESSIBLE_EXTS.has(finalExt) && raw.length > 512) ? zlib.gzipSync(raw, { level: 6 }) : null;
      setCachedAsset(filePath, { raw, gz, etag, mtimeMs: stats.mtimeMs });

      if (req.headers['if-none-match'] === etag) {
        res.writeHead(304, { 'ETag': etag, 'Cache-Control': cacheControl });
        res.end();
        return;
      }
      const headers = { 'Content-Type': contentType, 'ETag': etag, 'Cache-Control': cacheControl, 'Vary': 'Accept-Encoding' };
      if (acceptGz && gz) {
        headers['Content-Encoding'] = 'gzip';
        res.writeHead(200, headers);
        res.end(gz);
      } else {
        res.writeHead(200, headers);
        res.end(raw);
      }
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Shutabug Clone Server (RAM+Gzip+ETag) running live at http://localhost:${PORT}/`);
});
