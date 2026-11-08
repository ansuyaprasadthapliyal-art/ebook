# ANTIGRAVITY.md — Liréa Books Autonomous Agent Intelligence & Architecture Memory
**The Definitive Single Source of Truth for Google Antigravity & Pair-Programming Agents**
*Author & Founder: Shivam Thapliyal | Repository: EBOOK | Head Catalog Count: 632 Genuine Titles*

---

> [!IMPORTANT]
> **AGENT PRE-FLIGHT DIRECTIVE**: Whenever starting any task, conversation, refactoring, or feature in this repository, **Antigravity must read this file first**. It encapsulates all verified architectural decisions, security boundaries, and catalog counts. Never contradict or deviate from the rules established here.

---

## 1. Project Vision & Brand Philosophy
- **Product Name**: Liréa Books (Sanctuary & Publishing)
- **Founder & Flagship Author**: Shivam Thapliyal (*The Attention Advantage*, SKU `LIR-FOUNDER-01`)
- **Brand Purpose**: A distraction-free, tactile, luxury digital bookstore and reading sanctuary for serious readers, scholars, and bibliophiles.
- **Visual Design Identity**: 
  - Rich dark sanctuary palette (`#090d16` background, `#111827` cards, `#10b981` emerald accents, gold foil geometry).
  - Editorial typography: Amazon Bookerly (serif body text), Playfair Display (editorial headings), Plus Jakarta Sans (clean UI interface).
- **Core Aesthetic Rule**: **STRICTLY NO CHILDISH EMOJIS ON BUTTONS OR LABELS**. No vibe-coded buzzwords ("whispersync", "cloud nodes", "cyber matrix"). Keep all interfaces clean, minimalist, professional, and literary.

---

## 2. Catalog Truth & Mathematical Verification (Never Hallucinate)
The library is 100% audited, cleaned, deduplicated, and verified:

| Metric | Verified Value | Rule / Context |
| :--- | :--- | :--- |
| **Total Genuine Books** | **632 Complete Works** | Novels, novellas, and complete short story collections (>3,000 words). |
| **Incomplete Stubs** | **0 Stubs Remaining** | All 280 micro-stubs (<3,000 words, opening teasers) were permanently purged. |
| **Duplicate Titles** | **0 Duplicates** | 160 duplicate groups unified into master editions; 220 redundant duplicates deleted. |
| **Alias Redirects** | **220 Active Aliases** | In `books/alias_map.json`, embedded into `window.__LIREA_BOOK_ALIASES` for 0ms redirect. |
| **Admin Catalog** | **632 Verified Editions** | `src/admin/real_books_catalog.json` matches the store library 1-to-1. |
| **Micro-Catalog** | **632 Pre-Hydrated Books** | `books/pdp_catalog_micro.json` & `books/pdp_catalog_micro.js` for instant 0ms PDP paint. |
| **Admin UI Counters** | **632 Verified** | All legacy `401` and `269` strings have been completely removed. |

---

## 3. Technology Stack & Runtime Architecture
- **Frontend Engine**: Vanilla ES Modules, Vite 6 build tool, HTML5, CSS3 tactile styles, Three.js 3D tactile book engine.
- **Backend Gateway**: Node.js Express (`server.js`) running on port 3000.
- **Database Layer**: Supabase PostgreSQL (`supabase/migrations/`) storing `profiles`, `orders`, `reading_progress`, and `reading_sessions`.
- **Payment Processing**: Razorpay Web Gateway (`api/razorpay-service.js`, `/api/create-order`, `/api/verify-payment`) with HMAC-SHA256 signature verification.
- **Asset Pipeline**: `scripts/sync_assets.cjs` automatically synchronizes `books/` and `covers/` to `public/` and `dist/` before each build.

---

## 4. End-to-End System Data Flow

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

## 5. Security Policies & Zero-Trust Governance
1. **Zero-DOM-Leak Admin Gate**:
   - `server.js` intercepts all requests to `/admin` and `/admin.html`.
   - Validates the `lirea_admin_token` cookie or Bearer token before serving any HTML.
   - If unauthorized, returns HTTP 401 with a pristine security challenge gate. Zero dashboard HTML is transmitted.
   - `admin.html` contains an immediate `<head>` script setting `visibility: hidden` and redirecting if local session validation fails.
2. **Server-Side Authentication**:
   - No credentials or password hashes in client-side code (`src/admin/adminAuth.js`).
   - `POST /api/admin/login` verifies keys using timing-safe comparisons (`crypto.timingSafeEqual`).
3. **Checkout Price Lockdown**:
   - `/api/create-order` ignores any client-passed `amount`. It looks up the immutable price for the `bookId` from the catalog (e.g., `bestseller-26 = 19900 paise`).
4. **Secret Key Isolation**:
   - `RAZORPAY_KEY_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` reside exclusively in server `.env`. Never expose them in browser bundles.

---

## 6. Reader Telemetry & Hardware Detection
- **Normalized Virtual Pages**:
  - 1 Normalized Page = 250 words.
  - `page = Math.ceil(currentWordOffset / 250)`.
  - Ensures Page 15 is the exact same paragraph across mobile, tablet, and 4K displays.
- **Two-Tier Synchronization**:
  - **Tier 1 (Instant Local State)**: 0–5ms save to `localStorage` (`lirea_pos_{bookId}`) on every flip.
  - **Tier 2 (Debounced Backend Sync)**: Sends `POST /api/telemetry/heartbeat` every 5 seconds.
  - **Tier 3 (Admin Live Stream)**: `GET /api/admin/live-readers` streams active readers in real time (<250ms latency).
- **Device Detection**: `detectDevice()` identifies device type (Mobile/Tablet/Desktop), OS (iOS/Android/macOS/Windows), browser, and screen geometry.

---

## 7. Master File & Symbol Registry

| File Path | Role | Key Functionality |
| :--- | :--- | :--- |
| [`server.js`](file:///c:/Users/story/Downloads/EBOOK/server.js) | Full-Stack Gateway | Zero-DOM-Leak gate, `/api/catalog`, `/api/telemetry`, `/api/create-order`, `/api/admin/login`. |
| [`book.html`](file:///c:/Users/story/Downloads/EBOOK/book.html) | Product Description Page | Frame-0 pre-hydration, synchronous `<head>` cover preload, deferred 35MB catalogs, buy box. |
| [`admin.html`](file:///c:/Users/story/Downloads/EBOOK/admin.html) | Admin Operations Panel | 632 verified editions grid, live cover editor, dynamic KPIs, zero-DOM-leak shield. |
| [`src/admin/admin.js`](file:///c:/Users/story/Downloads/EBOOK/src/admin/admin.js) | Admin UI Controller | Renders 632 book cards, live category filtering, modal editor, dynamic tooltips. |
| [`src/admin/adminAuth.js`](file:///c:/Users/story/Downloads/EBOOK/src/admin/adminAuth.js) | Admin Gate Client | Dispatches login to `POST /api/admin/login`, validates session tokens. |
| [`src/admin/real_books_catalog.json`](file:///c:/Users/story/Downloads/EBOOK/src/admin/real_books_catalog.json) | Admin Catalog Database | 632 verified editions with ISBN, SKU, verified covers, and categories. |
| [`books/pdp_catalog_micro.json`](file:///c:/Users/story/Downloads/EBOOK/books/pdp_catalog_micro.json) | Micro-Catalog Payload | Compact pre-hydration records for all 632 books. |
| [`books/pdp_catalog_micro.js`](file:///c:/Users/story/Downloads/EBOOK/books/pdp_catalog_micro.js) | Injected Pre-Hydrator | Loaded in `<head>` of `book.html` for 0ms initial render. |
| [`books/alias_map.json`](file:///c:/Users/story/Downloads/EBOOK/books/alias_map.json) | Alias Redirect Map | 220 transparent redirects mapping old IDs to canonical master editions. |
| [`src/tracking/index.js`](file:///c:/Users/story/Downloads/EBOOK/src/tracking/index.js) | Reader Telemetry Engine | WPM calculation, device detection, debounced heartbeat dispatcher. |
| [`api/razorpay-service.js`](file:///c:/Users/story/Downloads/EBOOK/api/razorpay-service.js) | Payment Engine | Server-side Razorpay order creation and HMAC signature validation. |

---

## 8. Automated Pre-Commit & Verification Protocol
Before pushing any commit to `origin/main`, Antigravity must execute and verify:
```powershell
# 1. Catalog Integrity Test (14/14 must PASS)
node test/admin_catalog_test.cjs

# 2. PDP Pre-Hydration & Cover Speed Test (6/6 must PASS)
node scratch/verify_pdp_dist.cjs

# 3. Production Build Compilation (Must complete with 0 errors)
npm run build
```
