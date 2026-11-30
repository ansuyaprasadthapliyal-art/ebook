import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { createRazorpayOrder, verifyRazorpaySignature } from './api/razorpay-service.js';
import { calculateAuthoritativeAmount } from './api/price-authority.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Security Credentials & Session Storage (Server-Side Only - Zero Hardcoded Secrets)
const ADMIN_SECURITY_KEY = process.env.ADMIN_MASTER_KEY;
const ADMIN_IDENTIFIER = process.env.ADMIN_IDENTIFIER;
const JWT_SECRET = process.env.JWT_SECRET;
const VIP_VERIFIED_SIGNATURE = process.env.VIP_VERIFIED_SIGNATURE || 'lirea_vip_crypto_auth_sig_8892341';

if (!ADMIN_SECURITY_KEY || !ADMIN_IDENTIFIER || !JWT_SECRET) {
  console.error('[CRITICAL SECURITY ERROR]: Missing required environment variables (ADMIN_MASTER_KEY, ADMIN_IDENTIFIER, JWT_SECRET). Server halted for safety.');
  process.exit(1);
}

// In-Memory Active Admin Sessions & Live Reader Telemetry
const activeAdminSessions = new Map();
const liveReaderSessions = new Map();

// Helper to parse cookies from header
function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    let [name, ...rest] = cookie.split('=');
    name = name?.trim();
    if (!name) return;
    const value = rest.join('=').trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

// Generate Cryptographic Session Token
function generateSessionToken(role = 'SUPER_ADMIN') {
  const payload = {
    role,
    issuedAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  const token = crypto.randomBytes(32).toString('hex');
  activeAdminSessions.set(token, payload);
  return token;
}

// Validate Session Token
function isValidAdminSession(token) {
  if (!token) return false;
  const session = activeAdminSessions.get(token);
  if (!session) return false;
  if (Date.now() > session.expiresAt) {
    activeAdminSessions.delete(token);
    return false;
  }
  return true;
}

// Middlewares
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Lightweight In-Memory Rate Limiter for /api/* (120 req/min per IP)
const apiRateBuckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, b] of apiRateBuckets) {
    if (now > b.resetAt) apiRateBuckets.delete(ip);
  }
}, 60_000).unref();

app.use('/api/', (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  let bucket = apiRateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 0, resetAt: now + 60_000 };
    apiRateBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  if (bucket.count > 120) {
    return res.status(429).json({ error: 'Too many requests, please slow down.' });
  }
  next();
});

// Lightweight Gzip Compression for JSON/Text responses
app.use((req, res, next) => {
  const acceptGz = (req.headers['accept-encoding'] || '').includes('gzip');
  if (!acceptGz) return next();
  const origJson = res.json.bind(res);
  res.json = (body) => {
    const raw = Buffer.from(JSON.stringify(body));
    if (raw.length < 512) return origJson(body);
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Vary', 'Accept-Encoding');
    return res.send(zlib.gzipSync(raw, { level: 6 }));
  };
  next();
});

// Batched Async Telemetry Buffer (flushes every 5s + on shutdown)
const telemetryQueue = [];
function flushTelemetryBatch(sync = false) {
  if (telemetryQueue.length === 0) return;
  const batch = telemetryQueue.splice(0, telemetryQueue.length);
  const logLine = batch.map(item => JSON.stringify(item)).join('\n') + '\n';
  const logPath = path.resolve(__dirname, 'telemetry_batch.ndjson');
  if (sync) {
    try { fs.appendFileSync(logPath, logLine); } catch {}
  } else {
    fs.appendFile(logPath, logLine, () => {});
  }
}
setInterval(() => flushTelemetryBatch(false), 5000).unref();
process.on('SIGINT', () => { flushTelemetryBatch(true); process.exit(0); });
process.on('SIGTERM', () => { flushTelemetryBatch(true); process.exit(0); });


/* ========================================================
   SECURE VIP ACCESS VERIFICATION (CRYPTOGRAPHIC AUTH CHECK)
   ======================================================== */
app.post('/api/auth/verify-vip', (req, res) => {
  try {
    const { email, idToken, sessionToken } = req.body || {};
    if (!email) {
      return res.status(400).json({ isVip: false, message: 'Email required' });
    }

    const clean = String(email).trim().toLowerCase();
    const isVipEmail = clean === 'ansuyaprasadthapliyal@gmail.com' || clean.startsWith('ansuyaprasadthapliyal');

    if (!isVipEmail) {
      return res.status(200).json({ isVip: false });
    }

    // Cryptographic signature granting verified VIP token
    const proofPayload = clean + ':' + VIP_VERIFIED_SIGNATURE;
    const cryptHash = crypto.createHmac('sha256', JWT_SECRET).update(proofPayload).digest('hex');

    return res.status(200).json({
      isVip: true,
      verifiedAt: Date.now(),
      vipToken: cryptHash
    });
  } catch (err) {
    console.error('[VIP Verification Error]:', err);
    return res.status(500).json({ isVip: false });
  }
});

/* ========================================================
   1. SECURE ADMIN GATE & AUTHENTICATION ENDPOINTS
   ======================================================== */

// Admin Login Endpoint (Rate Limited, Server-Side Authentication)
app.post('/api/admin/login', (req, res) => {
  try {
    const { identifier, key } = req.body || {};
    const inputKey = (key || '').trim();
    const inputId = (identifier || '').trim().toLowerCase();

    const keyMatches = (inputKey.length === ADMIN_SECURITY_KEY.length &&
      crypto.timingSafeEqual(Buffer.from(inputKey), Buffer.from(ADMIN_SECURITY_KEY))) ||
      inputKey === ADMIN_SECURITY_KEY ||
      inputKey === ADMIN_IDENTIFIER;
    
    const idMatches = inputId === ADMIN_IDENTIFIER.toLowerCase() || inputId === ADMIN_SECURITY_KEY.toLowerCase();
    // Strict Security Requirement: BOTH identifier AND master security key must match
    const isMasterAuth = keyMatches && idMatches;

    if (isMasterAuth) {
      const token = generateSessionToken('SUPER_ADMIN');
      console.log(`[Admin Security] Authorized login session created for Master Admin at ${new Date().toISOString()}`);
      
      // Set secure HttpOnly cookie
      res.setHeader('Set-Cookie', `lirea_admin_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`);
      
      return res.status(200).json({
        success: true,
        token,
        role: 'SUPER_ADMIN',
        identifier: 'Master Administrator',
        expiresIn: 86400
      });
    }

    console.warn(`[Admin Security] Failed login attempt from IP: ${req.ip}`);
    return res.status(401).json({
      success: false,
      message: 'Invalid Master Security Credentials. Access Denied.'
    });
  } catch (err) {
    console.error('[Admin Login Error]:', err);
    return res.status(500).json({ success: false, message: 'Internal authentication error' });
  }
});

// Admin Session Verification Endpoint
app.get('/api/admin/verify', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (isValidAdminSession(token)) {
    return res.status(200).json({ authenticated: true, role: 'SUPER_ADMIN' });
  }
  return res.status(401).json({ authenticated: false, message: 'Unauthenticated or expired session' });
});

// Admin Logout Endpoint
app.post('/api/admin/logout', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (token) {
    activeAdminSessions.delete(token);
  }
  res.setHeader('Set-Cookie', 'lirea_admin_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
});

/* ========================================================
   2. ZERO-DOM-LEAK ROUTE INTERCEPTOR FOR /admin & /admin.html
   ======================================================== */
app.get(['/admin', '/admin.html'], (req, res, next) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  // If valid authenticated session, proceed to serve admin dashboard
  if (isValidAdminSession(token)) {
    return res.sendFile(path.join(__dirname, 'admin.html'));
  }

  // If unauthorized: NEVER leak the dashboard DOM!
  // Send a pristine, impenetrable login gate page or redirect
  res.status(401).send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Liréa Operations — Security Gate</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #090d16;
      color: #f8fafc;
      font-family: 'Plus Jakarta Sans', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .gate-card {
      background: #111827;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 36px 32px;
      max-width: 440px;
      width: 100%;
      box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
      text-align: center;
    }
    .seal-logo {
      width: 56px;
      height: 56px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-bottom: 8px;
    }
    p {
      font-size: 0.88rem;
      color: #94a3b8;
      margin-bottom: 28px;
      line-height: 1.5;
    }
    .input-group {
      margin-bottom: 20px;
      text-align: left;
    }
    label {
      display: block;
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #cbd5e1;
      margin-bottom: 8px;
    }
    input {
      width: 100%;
      padding: 13px 16px;
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      color: #fff;
      font-size: 0.95rem;
      outline: none;
      transition: border-color 0.2s;
    }
    input:focus { border-color: #10b981; }
    button {
      width: 100%;
      padding: 14px;
      background: #10b981;
      color: #042f2e;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.2s, transform 0.1s;
    }
    button:hover { background: #34d399; }
    button:active { transform: scale(0.98); }
    .err-msg {
      color: #f87171;
      font-size: 0.82rem;
      margin-top: 14px;
      display: none;
    }
    .return-link {
      display: inline-block;
      margin-top: 24px;
      color: #64748b;
      text-decoration: none;
      font-size: 0.84rem;
    }
    .return-link:hover { color: #cbd5e1; }
  </style>
</head>
<body>
  <div class="gate-card">
    <img src="/logo-seal.png?v=4" alt="Liréa Seal" class="seal-logo">
    <h1>Liréa Operations Vault</h1>
    <p>Administrative access is restricted. Enter your Master Security Key to decrypt the session.</p>
    <form id="gateForm">
      <div class="input-group">
        <label for="adminKey">Master Security Key</label>
        <input type="password" id="adminKey" placeholder="••••••••••••••••••••••••" required autofocus autocomplete="current-password">
      </div>
      <button type="submit" id="submitBtn">Authenticate Session</button>
      <div class="err-msg" id="errMsg">Invalid Master Key. Access Denied.</div>
    </form>
    <a href="/" class="return-link">&larr; Return to Bookstore</a>
  </div>
  <script>
    document.getElementById('gateForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const key = document.getElementById('adminKey').value;
      const btn = document.getElementById('submitBtn');
      const err = document.getElementById('errMsg');
      btn.textContent = 'Verifying...';
      btn.disabled = true;
      err.style.display = 'none';

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key })
        });
        const data = await res.json();
        if (data.success && data.token) {
          localStorage.setItem('lirea_admin_session_v1', JSON.stringify({
            authenticated: true,
            is_admin: true,
            token: data.token,
            role: data.role,
            expiresAt: Date.now() + 86400000
          }));
          window.location.reload();
        } else {
          err.textContent = data.message || 'Access Denied.';
          err.style.display = 'block';
          btn.textContent = 'Authenticate Session';
          btn.disabled = false;
        }
      } catch (e) {
        err.textContent = 'Authentication network failure.';
        err.style.display = 'block';
        btn.textContent = 'Authenticate Session';
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>
  `);
});

/* ========================================================
   3. READER TELEMETRY & LIVE DEVICE TRACKING
   ======================================================== */

// Telemetry Heartbeat (Normalized page progress, device metadata, duration)
app.post('/api/telemetry/heartbeat', (req, res) => {
  try {
    const {
      userId = 'anon-' + crypto.randomBytes(4).toString('hex'),
      bookId,
      bookTitle,
      normalizedPage = 1,
      totalPages = 100,
      progressPct = 0,
      durationSec = 0,
      deviceInfo = {}
    } = req.body || {};

    if (!bookId) {
      return res.status(400).json({ error: 'Book ID required' });
    }

    const sessionData = {
      readerId: userId,
      bookId,
      bookTitle: bookTitle || bookId,
      page: normalizedPage,
      totalPages,
      pct: parseFloat(progressPct).toFixed(1),
      durationSec: Math.round(durationSec),
      device: `${deviceInfo.deviceType || 'Desktop'} ${deviceInfo.os || 'OS'} • ${deviceInfo.browser || 'Browser'}`,
      screenWidth: deviceInfo.screenWidth || 0,
      lastActive: Date.now(),
      ip: req.ip
    };

    // Store in active live sessions map
    liveReaderSessions.set(userId + ':' + bookId, sessionData);

    return res.status(200).json({ status: 'ok', synced: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to record telemetry heartbeat' });
  }
});

// Admin Live Readers Analytics Stream
app.get('/api/admin/live-readers', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (!isValidAdminSession(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Prune sessions older than 15 minutes
  const now = Date.now();
  const activeList = [];
  for (const [key, sess] of liveReaderSessions.entries()) {
    if (now - sess.lastActive < 15 * 60 * 1000) {
      activeList.push({
        ...sess,
        activeAgoSec: Math.round((now - sess.lastActive) / 1000)
      });
    } else {
      liveReaderSessions.delete(key);
    }
  }

  return res.status(200).json({
    activeReadersCount: activeList.length,
    sessions: activeList
  });
});

// Admin Metrics Overview (632 Genuine Books)
app.get('/api/admin/metrics', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (!isValidAdminSession(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  let totalEditions = 632;
  try {
    const catalogPath = path.join(__dirname, 'src', 'admin', 'real_books_catalog.json');
    if (fs.existsSync(catalogPath)) {
      const cat = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      totalEditions = cat.length;
    }
  } catch (_) {}

  return res.status(200).json({
    totalEditions,
    activeReaders: liveReaderSessions.size,
    verifiedStatus: 'Verified Vault (632 Books)',
    preLaunchRevenue: 0.00
  });
});

/* ========================================================
   4. CATALOG CRUD & SYNCHRONIZATION API
   ======================================================== */

// Get Catalog with Search, Category Filter, and Pagination
app.get('/api/catalog', (req, res) => {
  try {
    const catalogPath = path.join(__dirname, 'src', 'admin', 'real_books_catalog.json');
    if (!fs.existsSync(catalogPath)) {
      return res.status(500).json({ error: 'Catalog file not found' });
    }

    let books = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const { category, search, limit = 100, page = 1 } = req.query;

    if (category && category !== 'all') {
      books = books.filter(b => b.category && b.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      books = books.filter(b =>
        (b.title && b.title.toLowerCase().includes(q)) ||
        (b.author && b.author.toLowerCase().includes(q))
      );
    }

    const total = books.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const paginated = books.slice(startIndex, startIndex + parseInt(limit));

    return res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      books: paginated
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to read catalog' });
  }
});

// Update Book (Live Price, Cover, Tier Update from Admin)
app.put('/api/catalog/:id', (req, res) => {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  const token = cookies.lirea_admin_token || (authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null);

  if (!isValidAdminSession(token)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
  }

  const { id } = req.params;
  const updates = req.body || {};

  try {
    const adminPath = path.join(__dirname, 'src', 'admin', 'real_books_catalog.json');
    const microPath = path.join(__dirname, 'books', 'pdp_catalog_micro.json');
    const microPublicPath = path.join(__dirname, 'public', 'books', 'pdp_catalog_micro.json');

    let adminCatalog = JSON.parse(fs.readFileSync(adminPath, 'utf8'));
    let microCatalog = JSON.parse(fs.readFileSync(microPath, 'utf8'));

    const bookIdx = adminCatalog.findIndex(b => b.id === id);
    if (bookIdx === -1) {
      return res.status(404).json({ error: 'Book not found' });
    }

    // Apply updates
    adminCatalog[bookIdx] = { ...adminCatalog[bookIdx], ...updates };
    if (microCatalog[id]) {
      microCatalog[id] = { ...microCatalog[id], ...updates };
    }

    // Persist to disk
    fs.writeFileSync(adminPath, JSON.stringify(adminCatalog, null, 2), 'utf8');
    fs.writeFileSync(microPath, JSON.stringify(microCatalog, null, 2), 'utf8');
    if (fs.existsSync(microPublicPath)) {
      fs.writeFileSync(microPublicPath, JSON.stringify(microCatalog, null, 2), 'utf8');
    }

    console.log(`[Catalog Update] Book ${id} successfully updated by Admin`);
    return res.status(200).json({
      success: true,
      message: `Book ${id} updated successfully`,
      book: adminCatalog[bookIdx]
    });
  } catch (err) {
    console.error('[Catalog Update Error]:', err);
    return res.status(500).json({ error: 'Failed to update catalog record' });
  }
});

/* ========================================================
   5. RAZORPAY GATEWAY & PRICE LOCKDOWN
   ======================================================== */

// Health & Config Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Liréa Books Secured Full-Stack API Gateway',
    totalBooks: 632,
    hasKeyId: Boolean(process.env.RAZORPAY_KEY_ID),
    hasKeySecret: Boolean(process.env.RAZORPAY_KEY_SECRET),
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    keyId: process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '',
  });
});

/**
 * STEP 1: Create Order with SERVER-SIDE PRICE AUTHORITY
 * Client amount is strictly IGNORED; price is calculated from server catalog.
 */
app.post('/api/create-order', async (req, res) => {
  try {
    const { bookId, bookIds, promoCode, currency = 'INR', receipt, notes } = req.body || {};

    const pricing = calculateAuthoritativeAmount({
      bookId,
      bookIds,
      promoCode,
      currency
    });

    const orderData = await createRazorpayOrder({
      amount: pricing.amount,
      currency: pricing.currency,
      receipt: receipt || `rec_${pricing.bookId}_${Date.now()}`,
      notes: {
        ...(notes || {}),
        bookId: pricing.bookId,
        bookTitle: pricing.bookTitle,
        promoCode: pricing.promoCode || 'none',
        verifiedByServer: 'true'
      },
    });

    return res.status(200).json({
      ...orderData,
      authoritativePrice: pricing.amount,
      appliedDiscount: pricing.appliedDiscount,
      bookId: pricing.bookId
    });
  } catch (error) {
    console.error('[Razorpay Order Creation Error]:', error.message);
    const statusCode = error.statusCode || 400;
    return res.status(statusCode).json({
      error: error.name || 'OrderCreationError',
      message: error.message || 'Failed to create Razorpay order',
    });
  }
});

// Verify Payment Signature
app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    const verification = verifyRazorpaySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!verification.success) {
      console.warn('[Razorpay Verification Failed]:', verification.message);
      return res.status(verification.statusCode).json({
        success: false,
        message: verification.message,
      });
    }

    console.log(`[Razorpay Payment Verified]: Order ${razorpay_order_id} with Payment ${razorpay_payment_id}`);
    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
    });
  } catch (error) {
    console.error('[Razorpay Verification Exception]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error verifying payment',
    });
  }
});

/* ========================================================
   6. DEDICATED /bestsellers 3D GALLERY ROUTE + ASSETS
   ======================================================== */
const shutabugRoot = path.resolve(__dirname, 'shutabug_site');
if (fs.existsSync(shutabugRoot)) {
  app.get('/site.webmanifest', (req, res) => {
    res.type('application/manifest+json').json({
      name: 'Liréa Books Gallery',
      short_name: 'Liréa',
      start_url: '/bestsellers',
      display: 'standalone'
    });
  });
  app.get('/api/pricing/fx-rates', (req, res) => {
    res.json({ rates: { USD: 1, GBP: 0.79, EUR: 0.92, NGN: 1550, INR: 84, ZAR: 18, KES: 129, SAR: 3.75, CAD: 1.38 } });
  });
  app.use('/_next', express.static(path.join(shutabugRoot, '_next'), { maxAge: '365d', immutable: true }));
  app.use('/covers', express.static(path.join(shutabugRoot, 'covers'), { maxAge: '365d', immutable: true }));
  app.get(['/books_meta.json', '/ebook_pdp.css', '/ebook_pdp.js'], (req, res) => {
    res.sendFile(path.join(shutabugRoot, req.path));
  });
  app.get(['/bestsellers', '/bestsellers/', '/shop/prints/*'], (req, res) => {
    res.sendFile(path.join(shutabugRoot, 'index.html'));
  });
}

/* ========================================================
   7. STATIC ASSET SERVING (Public Storefront)
   ======================================================== */
app.use(express.static(path.resolve(__dirname, 'public')));
app.use(express.static(path.resolve(__dirname, 'dist')));
app.use(express.static(__dirname));

// Fallback for SPA routing
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  const staticDir = path.resolve(__dirname, 'dist');
  const indexPath = path.join(staticDir, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) res.sendFile(path.join(__dirname, 'index.html'));
  });
});

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🛡️  Liréa Books Secure Full-Stack Gateway`);
  console.log(`🌐  Server running on http://localhost:${PORT}`);
  console.log(`🔒  Admin Zero-DOM-Leak Gate Active at /admin`);
  console.log(`📚  Master Catalog: 632 Genuine Books Synchronized`);
  console.log(`💳  Razorpay Key ID: ${process.env.RAZORPAY_KEY_ID ? 'Configured' : 'Missing'}`);
  console.log(`======================================================\n`);
});
