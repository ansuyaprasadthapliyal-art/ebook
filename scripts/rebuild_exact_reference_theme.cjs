const fs = require('fs');

let cat = fs.readFileSync('categories.html', 'utf8');

// Replace background color with pure white #ffffff
cat = cat.replace(/--bg-surface:\s*#[a-f0-9]+;/g, '--bg-surface: #ffffff;');
cat = cat.replace(/--bg-parchment:\s*#[a-f0-9]+;/g, '--bg-parchment: #ffffff;');
cat = cat.replace(/body\s*\{[^}]*background:[^;]+;/i, 'body {\n      background: #ffffff;');

// Define the Exact Reference Styles
const exactReferenceStyles = `
    /* ========================================================
       EXACT SURFEIT (DESKTOP) & MOBILE BOOKSTORE REFERENCE THEME
       ======================================================== */
    body {
      background: #ffffff !important;
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    .categories-main {
      max-width: 1320px;
      margin: 0 auto;
      padding: 0 32px 80px 32px;
      background: #ffffff;
    }

    /* DESKTOP HERO: Split Category Heading + Right Sub-Category Visual Shelf */
    .gallery-hero-section {
      display: flex;
      flex-direction: column;
      margin-top: 24px;
      margin-bottom: 24px;
    }

    .gallery-hero-inner {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 32px;
      padding-bottom: 28px;
    }

    .gallery-hero-left {
      flex-shrink: 0;
    }

    .gallery-hero-title {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 4.5rem;
      font-weight: 800;
      letter-spacing: -0.04em;
      color: #0f172a;
      margin: 0;
      line-height: 1;
      text-transform: capitalize;
    }

    .gallery-hero-right {
      flex: 1;
      display: flex;
      justify-content: flex-end;
      overflow-x: auto;
      padding-bottom: 4px;
      scrollbar-width: none;
    }
    .gallery-hero-right::-webkit-scrollbar { display: none; }

    .gallery-subcat-shelf {
      display: flex;
      gap: 16px;
      align-items: flex-start;
    }

    .subcat-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      text-decoration: none;
      background: transparent;
      border: none;
      padding: 0;
      outline: none;
    }

    .subcat-fanned-box {
      width: 86px;
      height: 98px;
      background: #f4f5f7;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      transition: all 0.22s ease;
    }

    .subcat-block:hover .subcat-fanned-box {
      background: #e9ecef;
      transform: translateY(-3px);
    }

    .subcat-block.active .subcat-fanned-box {
      box-shadow: 0 0 0 2px #0f172a;
      background: #eef1f5;
    }

    .subcat-cover {
      position: absolute;
      height: 76%;
      max-width: 52px;
      object-fit: contain;
      box-shadow: 1px 4px 10px rgba(0, 0, 0, 0.16);
      border-radius: 2px;
      transition: transform 0.22s ease;
    }

    .subcat-cover-1 {
      left: 12px;
      top: 13px;
      z-index: 1;
      transform: rotate(-5deg);
    }

    .subcat-cover-2 {
      right: 12px;
      top: 10px;
      z-index: 2;
      transform: rotate(4deg);
    }

    .subcat-block:hover .subcat-cover-1 {
      transform: rotate(-8deg) translateX(-2px);
    }
    .subcat-block:hover .subcat-cover-2 {
      transform: rotate(7deg) translateX(2px);
    }

    .subcat-name {
      margin-top: 8px;
      font-size: 0.8rem;
      font-weight: 600;
      color: #64748b;
      transition: color 0.2s ease;
      letter-spacing: -0.01em;
    }

    .subcat-block.active .subcat-name,
    .subcat-block:hover .subcat-name {
      color: #0f172a;
      font-weight: 700;
    }

    /* Minimal Underlined Filter & Sort Bar (Image 1) */
    .gallery-filter-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #e2e8f0;
      padding: 14px 0 16px 0;
      margin-bottom: 36px;
    }

    .gallery-filter-left {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .gallery-filter-label {
      background: transparent;
      border: none;
      font-size: 0.95rem;
      font-weight: 700;
      color: #0f172a;
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 4px;
      padding: 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .gallery-search-inline {
      display: inline-flex;
      align-items: center;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 4px 12px;
      gap: 6px;
    }

    .gallery-search-inline input {
      border: none;
      outline: none;
      background: transparent;
      font-size: 0.82rem;
      width: 170px;
      color: #0f172a;
    }

    .gallery-filter-right {
      font-size: 0.88rem;
      font-weight: 600;
      color: #64748b;
    }

    /* DESKTOP 4-COLUMN GALLERY GRID (IMAGE 1) */
    .folio-books-grid {
      display: grid !important;
      grid-template-columns: repeat(4, 1fr) !important;
      gap: 36px 28px !important;
      margin-bottom: 60px;
    }

    .folio-book-card {
      background: transparent !important;
      border: none !important;
      border-radius: 0 !important;
      padding: 0 !important;
      display: flex;
      flex-direction: column;
      position: relative;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }

    /* Clean Neutral Pedestal Rectangle Frame (Image 1) */
    .folio-pedestal-frame {
      width: 100%;
      aspect-ratio: 4 / 5;
      background: #f4f5f7;
      border-radius: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      border: none !important;
      transition: background 0.22s ease, transform 0.22s ease;
    }

    .folio-book-card:hover .folio-pedestal-frame {
      background: #eef0f3;
      transform: translateY(-4px);
    }

    .folio-pedestal-cover {
      max-height: 80%;
      max-width: 80%;
      width: auto;
      height: auto;
      object-fit: contain;
      box-shadow: 4px 12px 24px -2px rgba(15, 23, 42, 0.22), 1px 3px 8px -1px rgba(15, 23, 42, 0.12);
      border-radius: 2px 4px 4px 2px;
      transition: transform 0.25s ease;
    }

    .folio-book-card:hover .folio-pedestal-cover {
      transform: scale(1.04);
    }

    /* Classy Hanging Bookmark Ribbon (Reference 2) */
    .folio-pedestal-ribbon {
      position: absolute;
      top: 0;
      right: 14px;
      width: 14px;
      height: 25px;
      background: #dc2626;
      clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
      z-index: 4;
      transition: height 0.2s ease;
    }

    .folio-book-card:hover .folio-pedestal-ribbon {
      height: 28px;
    }

    .folio-pedestal-ribbon.ribbon-free {
      background: #059669;
    }

    /* Desktop Editorial Typography Stack (Image 1) */
    .folio-pedestal-meta {
      padding: 14px 2px 0 2px;
      display: flex;
      flex-direction: column;
    }

    .folio-pedestal-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.05rem;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.3;
      margin: 0 0 3px 0;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
      letter-spacing: -0.01em;
    }

    .folio-pedestal-collection {
      font-size: 0.8rem;
      font-weight: 500;
      color: #64748b;
      margin: 0 0 2px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .folio-pedestal-author {
      font-size: 0.8rem;
      font-weight: 500;
      color: #64748b;
      margin: 0 0 5px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .folio-pedestal-price {
      font-size: 0.95rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }

    .folio-pedestal-price.free {
      color: #059669;
    }

    /* MOBILE APP LAYOUT & THEME (IMAGE 2) */
    .mobile-app-container {
      display: none;
    }

    .mobile-bottom-nav {
      display: none;
    }

    @media (max-width: 768px) {
      .gallery-hero-section {
        display: none !important;
      }

      .categories-main {
        padding: 0 16px 84px 16px !important;
      }

      .mobile-app-container {
        display: block !important;
        padding-top: 14px;
        margin-bottom: 20px;
      }

      .mobile-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 20px;
      }

      .mobile-menu-icon {
        background: transparent;
        border: none;
        padding: 4px;
        color: #0f172a;
        cursor: pointer;
      }

      .mobile-avatar-circle img {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      .mobile-search-prompt {
        font-size: 1.55rem;
        font-weight: 800;
        line-height: 1.25;
        letter-spacing: -0.02em;
        color: #0f172a;
        margin: 0 0 16px 0;
      }

      .mobile-search-bar {
        display: flex;
        align-items: center;
        background: #ffffff;
        border: 1px solid #e2e8f0;
        border-radius: 14px;
        padding: 4px 6px 4px 14px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
        margin-bottom: 24px;
      }

      .mobile-search-input {
        flex: 1;
        border: none;
        outline: none;
        font-size: 0.95rem;
        background: transparent;
        color: #0f172a;
        padding: 8px 4px;
      }

      .mobile-search-btn {
        width: 40px;
        height: 40px;
        background: #1e293b;
        border: none;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: #ffffff;
        flex-shrink: 0;
      }

      .mobile-cat-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }

      .mobile-cat-title {
        font-size: 1.15rem;
        font-weight: 800;
        color: #0f172a;
        letter-spacing: -0.01em;
      }

      .mobile-see-all {
        font-size: 0.84rem;
        font-weight: 600;
        color: #94a3b8;
        cursor: pointer;
      }

      .mobile-cat-pills {
        display: flex;
        gap: 10px;
        overflow-x: auto;
        padding-bottom: 6px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .mobile-cat-pills::-webkit-scrollbar { display: none; }

      .mobile-pill {
        padding: 9px 20px;
        border-radius: 20px;
        border: none;
        font-size: 0.88rem;
        font-weight: 600;
        background: #f1f5f9;
        color: #475569;
        white-space: nowrap;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .mobile-pill.active {
        background: #1e293b;
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(30, 41, 59, 0.2);
      }

      /* Mobile 2-Column Grid (Image 2) */
      .folio-books-grid {
        grid-template-columns: repeat(2, 1fr) !important;
        gap: 18px 14px !important;
      }

      .folio-pedestal-frame {
        border-radius: 18px !important;
        background: #f4f5f7 !important;
      }

      .folio-pedestal-collection,
      .folio-pedestal-author {
        display: none !important;
      }

      .folio-mobile-meta-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
        margin-bottom: 3px;
      }

      .folio-pedestal-title {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        font-size: 0.96rem !important;
        font-weight: 800 !important;
        color: #0f172a !important;
        margin: 0 !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        flex: 1;
      }

      .folio-pedestal-rating {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 0.76rem;
        font-weight: 700;
        color: #dc2626;
        white-space: nowrap;
        flex-shrink: 0;
      }

      .folio-pedestal-price {
        font-size: 0.86rem !important;
        font-weight: 600 !important;
        color: #94a3b8 !important;
      }

      /* Fixed Mobile Bottom Nav (Image 2) */
      .mobile-bottom-nav {
        display: flex !important;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 64px;
        background: #ffffff;
        border-top: 1px solid #f1f5f9;
        justify-content: space-around;
        align-items: center;
        z-index: 1000;
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.04);
        padding-bottom: env(safe-area-inset-bottom, 0px);
      }

      .mobile-nav-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        font-size: 0.7rem;
        font-weight: 600;
        color: #94a3b8;
        text-decoration: none;
      }

      .mobile-nav-item.active {
        color: #0f172a;
      }
    }
`;

// Insert the CSS into <style> before </head>
cat = cat.replace('</head>', `<style>${exactReferenceStyles}</style>\n</head>`);

// Build the new Main Content HTML
const mainContentReplacement = `
  <main class="categories-main">
    <!-- ========================================================
         DESKTOP HERO SECTION (IMAGE 1: SURFEIT REFERENCE)
         ======================================================== -->
    <section class="gallery-hero-section">
      <div class="gallery-hero-inner">
        <div class="gallery-hero-left">
          <h1 class="gallery-hero-title" id="activeCategoryHeading">Fiction</h1>
        </div>
        <div class="gallery-hero-right">
          <div class="gallery-subcat-shelf" id="gallerySubcatShelf">
            <button type="button" class="subcat-block active" data-category="all" aria-label="All Categories">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/the-attention-advantage.jpg" alt="All 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/meditations.jpg" alt="All 2">
              </div>
              <span class="subcat-name">All</span>
            </button>
            <button type="button" class="subcat-block" data-category="classics" aria-label="Classics">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-paid-5.jpg" alt="Classic 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/book-free-11.jpg" alt="Classic 2">
              </div>
              <span class="subcat-name">Classic</span>
            </button>
            <button type="button" class="subcat-block" data-category="philosophy" aria-label="Philosophy">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-paid-15.jpg" alt="Philosophy 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/book-paid-2.jpg" alt="Philosophy 2">
              </div>
              <span class="subcat-name">Philosophy</span>
            </button>
            <button type="button" class="subcat-block" data-category="gothic" aria-label="Thriller">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-paid-4.jpg" alt="Gothic 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/book-free-9.jpg" alt="Gothic 2">
              </div>
              <span class="subcat-name">Thriller</span>
            </button>
            <button type="button" class="subcat-block" data-category="scifi" aria-label="Sci-Fi">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-free-10.jpg" alt="Sci-Fi 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/book-free-12.jpg" alt="Sci-Fi 2">
              </div>
              <span class="subcat-name">Sci-Fi</span>
            </button>
            <button type="button" class="subcat-block" data-category="strategy" aria-label="Strategy">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-paid-2.jpg" alt="Strategy 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/book-focus-architecture.jpg" alt="Strategy 2">
              </div>
              <span class="subcat-name">Strategy</span>
            </button>
            <button type="button" class="subcat-block" data-category="illustrated" aria-label="Fine Art">
              <div class="subcat-fanned-box">
                <img class="subcat-cover subcat-cover-1" src="/covers/book-free-12.jpg" alt="Fine Art 1">
                <img class="subcat-cover subcat-cover-2" src="/covers/scene-3-silk-dUGvv1YZ.jpg" alt="Fine Art 2">
              </div>
              <span class="subcat-name">Fine Art</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Minimal Underlined Filter & Sort Bar (Image 1) -->
      <div class="gallery-filter-bar">
        <div class="gallery-filter-left">
          <button type="button" class="gallery-filter-label" id="galleryFilterBtn">
            <span>Filter & Sort</span>
          </button>
          <div class="gallery-search-inline">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="search" id="sanctuary-search-input" placeholder="Search titles..." autocomplete="off">
          </div>
        </div>
        <div class="gallery-filter-right">
          <span class="gallery-items-count"><strong id="sanctuary-shown-count" style="color: #0f172a;">648</strong> Items</span>
        </div>
      </div>
    </section>

    <!-- ========================================================
         MOBILE BOOKSTORE APP SECTION (IMAGE 2 REFERENCE)
         ======================================================== -->
    <div class="mobile-app-container">
      <div class="mobile-top-bar">
        <button type="button" class="mobile-menu-icon" aria-label="Menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
        </button>
        <a href="/profile.html" class="mobile-avatar-circle">
          <img src="/assets/avatar-02-DVQcWAAk.png" alt="Profile">
        </a>
      </div>

      <div class="mobile-search-block">
        <h2 class="mobile-search-prompt">Search For You<br>Books Right Here</h2>
        <div class="mobile-search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="search" id="mobile-search-input" class="mobile-search-input" placeholder="Search for a book" autocomplete="off">
          <button type="button" class="mobile-search-btn" id="mobileSearchBtn" aria-label="Search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
        </div>
      </div>

      <div class="mobile-categories-row">
        <div class="mobile-cat-header">
          <span class="mobile-cat-title">Categories</span>
          <span class="mobile-see-all" id="mobileSeeAllBtn">See All</span>
        </div>
        <div class="mobile-cat-pills" id="mobileCatPills">
          <button type="button" class="mobile-pill active" data-category="all">All</button>
          <button type="button" class="mobile-pill" data-category="classics">Classic</button>
          <button type="button" class="mobile-pill" data-category="philosophy">Philosophy</button>
          <button type="button" class="mobile-pill" data-category="gothic">Thriller</button>
          <button type="button" class="mobile-pill" data-category="scifi">Sci-Fi</button>
          <button type="button" class="mobile-pill" data-category="strategy">Strategy</button>
          <button type="button" class="mobile-pill" data-category="illustrated">Fine Art</button>
        </div>
      </div>
    </div>

    <!-- 4-Column (Desktop) & 2-Column (Mobile) Books Grid -->
    <div class="folio-books-grid" id="sanctuary-books-grid">
      <!-- Dynamically Populated with Exact Reference Cards -->
    </div>

    <!-- Hidden compatibility elements to prevent JS errors -->
    <div style="display:none;" id="sanctuary-filter-pills"></div>
    <select style="display:none;" id="sanctuary-sort-select"><option value="curated">Curated</option></select>
    <div style="display:none;" id="sanctuary-total-count">648</div>

    <!-- Load More Button -->
    <div class="sanctuary-load-more-wrap" style="text-align: center; margin-top: 30px;">
      <button type="button" id="sanctuary-load-more-btn" class="sanctuary-load-more-btn" style="background: #1e293b; color: white; border: none; padding: 12px 28px; border-radius: 24px; font-weight: 600; cursor: pointer;">
        Load More Masterworks
      </button>
    </div>
  </main>

  <!-- Fixed Mobile Bottom Navigation Bar (Image 2) -->
  <nav class="mobile-bottom-nav">
    <a href="/index.html" class="mobile-nav-item">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
      <span>Home</span>
    </a>
    <a href="/categories.html" class="mobile-nav-item active">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
      <span>Libraries</span>
    </a>
    <a href="/?view=favorites" class="mobile-nav-item">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      <span>Favorite</span>
    </a>
    <a href="/profile.html" class="mobile-nav-item">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      <span>Profile</span>
    </a>
  </nav>
`;

// Replace the main section between <main class="categories-main"> and </main>
const mainStart = cat.indexOf('<main class="categories-main">');
const mainEnd = cat.indexOf('</main>') + 7;
if (mainStart !== -1 && mainEnd !== -1) {
  cat = cat.slice(0, mainStart) + mainContentReplacement + cat.slice(mainEnd);
  console.log('Replaced main content with exact reference structure!');
} else {
  console.error('Could not locate main tag in categories.html');
  process.exit(1);
}

// Now update the renderCard function inside <script>
const newRenderCard = `
      function renderCard(b) {
        var card = document.createElement('div');
        card.className = 'folio-book-card';
        card.setAttribute('role', 'article');
        card.setAttribute('aria-label', b.title + ' by ' + b.author);
        card.setAttribute('data-book-id', b.id);
        card.setAttribute('data-category', (b.category || '').toLowerCase());
        card.setAttribute('data-tier', b.tier || (b.price === 'FREE' ? 'free' : 'paid'));

        var coverSrc = b.cover || '/covers/book-focus-architecture.jpg';
        var isFree = (b.price === 'FREE' || b.tier === 'free' || b.price === '₹0.00');
        var priceFormatted = isFree ? 'Free' : escapeHtml(b.price || '₹179');
        var ribbonClass = isFree ? 'folio-pedestal-ribbon ribbon-free' : 'folio-pedestal-ribbon';
        var catName = b.category || 'Vintage Classics';
        var ratingVal = b.rating ? b.rating.toFixed(1) : '4.6';

        card.innerHTML = 
          '<div class="folio-pedestal-frame">' +
            '<div class="' + ribbonClass + '" aria-hidden="true"></div>' +
            '<img class="folio-pedestal-cover" loading="lazy" decoding="async" src="' + escapeHtml(coverSrc) + '" alt="' + escapeHtml(b.title) + '" onerror="this.onerror=null;this.src=\\'/covers/book-focus-architecture.jpg\\';">' +
          '</div>' +
          '<div class="folio-pedestal-meta">' +
            '<div class="folio-mobile-meta-row">' +
              '<h3 class="folio-pedestal-title">' + escapeHtml(b.title) + '</h3>' +
              '<span class="folio-pedestal-rating">★ ' + ratingVal + '</span>' +
            '</div>' +
            '<div class="folio-pedestal-collection">' + escapeHtml(catName) + '</div>' +
            '<div class="folio-pedestal-author">' + escapeHtml(b.author) + '</div>' +
            '<div class="folio-pedestal-price' + (isFree ? ' free' : '') + '">' + priceFormatted + '</div>' +
          '</div>';

        card.addEventListener('click', function() {
          try {
            sessionStorage.setItem('lirea_pdp_preview', JSON.stringify({
              id: b.slug || b.id,
              canonicalId: b.id,
              title: b.title,
              author: b.author,
              cover: b.cover,
              category: b.category,
              price: b.price || (b.tier === 'free' ? 'FREE' : '₹179'),
              tier: b.tier || (b.price === 'FREE' ? 'free' : 'paid')
            }));
          } catch (_) {}
          var targetSlug = b.slug || b.id;
          window.location.href = '/book.html?id=' + encodeURIComponent(targetSlug);
        });

        return card;
      }
`;

// Replace renderCard in JavaScript
const rcStart = cat.indexOf('function renderCard(b) {');
const rcEnd = cat.indexOf('function applyFilters() {');
if (rcStart !== -1 && rcEnd !== -1) {
  cat = cat.slice(0, rcStart) + newRenderCard + '\n      ' + cat.slice(rcEnd);
  console.log('Replaced renderCard function!');
} else {
  console.error('Could not locate renderCard in categories.html');
  process.exit(1);
}

// Wire up the Subcategory blocks click handlers and title update in JS
const subcatWireup = `
      // Category selection and Title update matching Image 1
      function setCategory(catKey, catLabel) {
        currentCategory = catKey;
        
        // Update Desktop Big Title
        var titleEl = document.getElementById('activeCategoryHeading');
        if (titleEl) {
          titleEl.textContent = catLabel || (catKey === 'all' ? 'Fiction' : catKey.charAt(0).toUpperCase() + catKey.slice(1));
        }

        // Update Desktop Subcat Shelf Active State
        document.querySelectorAll('.subcat-block').forEach(function(btn) {
          btn.classList.toggle('active', btn.getAttribute('data-category') === catKey);
        });

        // Update Mobile Pills Active State
        document.querySelectorAll('.mobile-pill').forEach(function(pill) {
          pill.classList.toggle('active', pill.getAttribute('data-category') === catKey);
        });

        applyFilters();
      }

      // Attach Desktop Subcat Clicks
      document.querySelectorAll('.subcat-block').forEach(function(btn) {
        btn.addEventListener('click', function() {
          var k = btn.getAttribute('data-category');
          var name = btn.querySelector('.subcat-name') ? btn.querySelector('.subcat-name').textContent : k;
          setCategory(k, name);
        });
      });

      // Attach Mobile Pills Clicks
      document.querySelectorAll('.mobile-pill').forEach(function(pill) {
        pill.addEventListener('click', function() {
          var k = pill.getAttribute('data-category');
          var name = pill.textContent;
          setCategory(k, name);
        });
      });

      // Mobile search input sync with desktop search input
      var mInput = document.getElementById('mobile-search-input');
      var dInput = document.getElementById('sanctuary-search-input');
      if (mInput && dInput) {
        mInput.addEventListener('input', function() {
          dInput.value = mInput.value;
          currentSearch = mInput.value.trim().toLowerCase();
          applyFilters();
        });
      }
`;

// Insert the wireup right after initListeners in categories.html
const initIdx = cat.indexOf('function initListeners() {');
if (initIdx !== -1) {
  const insertPoint = cat.indexOf('{', initIdx) + 1;
  cat = cat.slice(0, insertPoint) + subcatWireup + cat.slice(insertPoint);
  console.log('Inserted category wireup and title sync logic!');
}

fs.writeFileSync('categories.html', cat, 'utf8');
console.log('Successfully updated categories.html with Exact Reference Theme!');
