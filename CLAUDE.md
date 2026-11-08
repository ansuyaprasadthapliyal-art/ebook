# CLAUDE.md — Liréa Books Persistent Architecture & Project Memory
**Single Source of Truth for AI Agents, Developers, and System Automations**
*Last Updated: November 2026 | Head Commit: f33df7f | Head Catalog Count: 632 Genuine Titles*

---

## 1. Project Overview & Brand Vision
- **Product Name**: Liréa Books
- **Tagline**: Sanctuary & Publishing — Digital Bibliophile Bookstore & Reader
- **Founder & Flagship Author**: Shivam Thapliyal (*The Attention Advantage*, SKU `LIR-FOUNDER-01`)
- **Brand Aesthetic**: Editorial luxury, dark sanctuary palette (`#090d16`, `#111827`, `#10b981`, gold foil accents), Bookerly serif and Playfair Display typography.
- **Strict Brand Rule**: **NO childish emojis on buttons or UI labels**, NO vibe-coded buzzwords ("whispersync", "cloud nodes", "cyber matrix"). Keep all interfaces clean, professional, and literary.

---

## 2. Catalog Truth & Critical Numbers (Never Hallucinate or Modify Without Verification)
- **Total Genuine Books**: Exactly **632 genuine, full-length, unabridged titles** (novels, novellas, complete collections > 3,000 words).
- **Stubs & Micro-Pamphlets**: **0**. All 280 micro-stubs (<3,000 words, teasers) were permanently purged.
- **Duplicates**: **0**. 160 duplicate book groups merged into canonical master editions; 220 duplicates removed.
- **Transparent Redirects**: `books/alias_map.json` contains 220 alias redirects embedded into `window.__LIREA_BOOK_ALIASES` so legacy URLs transparently route with 0 broken links.
- **Catalog Synchronization**:
  - Storefront catalog: `books/*.json` (632 genuine book files)
  - Admin catalog: `src/admin/real_books_catalog.json` (632 verified editions)
  - Micro pre-hydration payload: `books/pdp_catalog_micro.json` & `books/pdp_catalog_micro.js` (632 books for 0ms instant render)
  - Admin KPI displays: **632 Verified Editions** (all legacy `401` and `269` hardcoded strings have been purged).

---

## 3. Technology Stack
- **Frontend Core**: Vanilla ES Modules, Vite 6 build engine, HTML5, CSS3 tactile styles.
- **Typography & 3D**: Google Fonts (Playfair Display, Plus Jakarta Sans), Amazon Bookerly, Three.js 3D reader canvas.
- **Backend Server**: Node.js Express (`server.js`) on port 3000.
- **Database & Auth**: Supabase PostgreSQL (`supabase/migrations/`) for profiles, reading progress, and order persistence.
- **Payment Gateway**: Razorpay Web Checkout (`api/razorpay-service.js`, `/api/create-order`, `/api/verify-payment`) with HMAC-SHA256 signature verification.
- **Static Assets & CDN**: Prebuild asset synchronizer (`scripts/sync_assets.cjs`) syncing `books/` and `covers/` to `public/` and `dist/`.

---

## 4. End-to-End System Architecture

```
                                ┌──────────────────────────────────────────────┐
                                │            PostgreSQL / JSON Vault           │
                                │           (632 Genuine Books Catalog)        │
                                └──────────────────────┬───────────────────────┘
                                                       │
                                ┌──────────────────────▼───────────────────────┐
                                │          Backend Gateway (server.js)         │
                                │  • GET/PUT /api/catalog (CRUD 632 books)     │
                                │  • POST /api/telemetry/heartbeat (Device/Pg) │
                                │  • POST /api/create-order (Price Lockdown)   │
                                │  • POST /api/admin/login (Server Auth Gate)  │
                                └───────────────▲──────────────▲───────────────┘
                                                │              │
                   ┌────────────────────────────┴─┐          ┌─┴────────────────────────────┐
                   │                              │          │                              │
┌──────────────────┴────────────────────────┐     │  ┌───────┴──────────────────────────────┴┐
│         Admin Operations Dashboard        │     │  │          Storefront & In-Browser      │
│                (admin.html)               │     │  │             Reading Sanctuary         │
│ • Gated behind Zero-DOM-Leak Server Gate  │     │  │       (book.html, reader.html)        │
│ • 632 Verified Books Grid & Editor        │     │  │ • 0ms Frame-0 Pre-Hydration (632)     │
│ • Live Reader Telemetry Table             │     │  │ • Instant Cover Preload in <head>     │
│ • Dynamic KPIs bound to ALL_BOOKS.length  │     │  │ • Normalized 250-word virtual pages   │
└───────────────────────────────────────────┘     │  └───────────────────────────────────────┘
```

---

## 5. Security & Threat Defense Architecture
1. **Zero-DOM-Leak Admin Gate**:
   - `server.js` intercepts all requests to `/admin` and `/admin.html`.
   - Checks for valid `lirea_admin_token` cookie or Bearer token before serving any HTML.
   - If unauthorized, returns HTTP 401 with a pristine security gate form. Zero dashboard DOM is ever leaked.
   - `admin.html` contains an immediate `<head>` shield that hides the document and redirects if local token validation fails.
2. **Server-Side Authentication**:
   - No passwords or hashes in client JavaScript.
   - `POST /api/admin/login` performs timing-safe verification (`crypto.timingSafeEqual`) against environment keys.
3. **Checkout Price Lockdown**:
   - `/api/create-order` ignores client-passed prices. It looks up the immutable catalog price for the `bookId` from `pdp_catalog_micro.json` (e.g., `bestseller-26 = 19900 paise`).
4. **API Key Isolation**:
   - `RAZORPAY_KEY_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` reside exclusively in server `.env`.
   - Never expose private keys in frontend bundles.

---

## 6. Reader Telemetry & Hardware Detection
- **Normalized Virtual Pages**:
  - Standard publishing metric: **1 page = 250 words**.
  - `page = Math.ceil(currentWordOffset / 250)`.
  - Ensures Page 15 is the exact same paragraph on iPhone, iPad, or 4K desktop.
- **Two-Tier Synchronization**:
  - **Local Memory**: 0–5ms save to `localStorage` (`lirea_pos_{bookId}`) on every scroll/flip.
  - **Server Sync**: Debounced heartbeat to `POST /api/telemetry/heartbeat` every 5 seconds.
  - **Admin Stream**: `GET /api/admin/live-readers` returns active sessions in real time (<250ms latency).
- **Device Detection**: `detectDevice()` parses form factor (Mobile/Tablet/Desktop), OS, browser, and screen geometry.

---

## 7. Key File Registry

| Path | Purpose | Key Responsibilities |
| :--- | :--- | :--- |
| [`server.js`](file:///c:/Users/story/Downloads/EBOOK/server.js) | Backend API & Gateway | Admin route gate, Razorpay order/verify, telemetry heartbeat, live reader analytics, catalog CRUD. |
| [`book.html`](file:///c:/Users/story/Downloads/EBOOK/book.html) | Product Detail Page (PDP) | Frame-0 prehydration, eager cover preload, deferred 35MB catalogs, buy box, sample preview. |
| [`admin.html`](file:///c:/Users/story/Downloads/EBOOK/admin.html) | Admin Operations Panel | 632 verified editions grid, live book editor, dynamic sales/reading KPIs, zero-DOM-leak shield. |
| [`src/admin/admin.js`](file:///c:/Users/story/Downloads/EBOOK/src/admin/admin.js) | Admin Client Logic | Renders 632 books grid, live search/filtering, modal editor, dynamic tooltip binding. |
| [`src/admin/adminAuth.js`](file:///c:/Users/story/Downloads/EBOOK/src/admin/adminAuth.js) | Admin Gate Client | Calls `POST /api/admin/login`, manages session storage, dispatches auth events. |
| [`src/admin/real_books_catalog.json`](file:///c:/Users/story/Downloads/EBOOK/src/admin/real_books_catalog.json) | Admin Catalog Registry | Exactly 632 verified editions with SKU, ISBN, covers, and categories. |
| [`books/pdp_catalog_micro.json`](file:///c:/Users/story/Downloads/EBOOK/books/pdp_catalog_micro.json) | Micro-Catalog Data | Lightweight prehydration records for all 632 books. |
| [`books/pdp_catalog_micro.js`](file:///c:/Users/story/Downloads/EBOOK/books/pdp_catalog_micro.js) | Synchronous Pre-Hydrator | Injected in `<head>` of `book.html` for 0ms initial paint. |
| [`books/alias_map.json`](file:///c:/Users/story/Downloads/EBOOK/books/alias_map.json) | URL Alias Redirects | Maps 220 merged duplicate book IDs to canonical master editions. |
| [`src/tracking/index.js`](file:///c:/Users/story/Downloads/EBOOK/src/tracking/index.js) | Reader Telemetry Emitter | Tracks reading speed (WPM), detects client hardware, dispatches debounced heartbeats. |
| [`api/razorpay-service.js`](file:///c:/Users/story/Downloads/EBOOK/api/razorpay-service.js) | Razorpay Service | Server-side order creation and cryptographic HMAC signature validation. |

---

## 8. Development & Verification Workflow

### Pre-Commit Checklist (Mandatory)
1. **Catalog Integrity Test**:
   ```powershell
   node test/admin_catalog_test.cjs
   ```
   *Must pass 14/14 tests.*
2. **PDP Pre-Hydration Test**:
   ```powershell
   node scratch/verify_pdp_dist.cjs
   ```
   *Must pass 6/6 tests.*
3. **Production Build Compilation**:
   ```powershell
   npm run build
   ```
   *Must compile with 0 errors.*
4. **Update This File (`CLAUDE.md`)**:
   *Always update `CLAUDE.md` whenever adding endpoints, altering catalog counts, or modifying architectural policies.*
