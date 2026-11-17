const fs = require('fs');

let book = fs.readFileSync('book.html', 'utf8');

const mobilePdpExactStyles = `
    /* ========================================================
       EXACT MOBILE PDP STYLES (IMAGE 2 RIGHT SCREEN: DISCOVER YOUR BOOK)
       ======================================================== */
    .pdp-mobile-top-bar {
      display: none;
    }

    @media (max-width: 768px) {
      body {
        background: #ffffff !important;
      }
      .lirea-navbar,
      .pdp-breadcrumbs {
        display: none !important;
      }

      /* Clean Top Nav (Image 2: Discover your book) */
      .pdp-mobile-top-bar {
        display: flex !important;
        align-items: center;
        justify-content: space-between;
        padding: 14px 16px;
        background: #ffffff;
        position: sticky;
        top: 0;
        z-index: 100;
      }
      .pdp-mobile-back-btn {
        background: transparent;
        border: none;
        color: #0f172a;
        cursor: pointer;
        padding: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .pdp-mobile-nav-title {
        font-size: 1.1rem;
        font-weight: 700;
        color: #0f172a;
        margin: 0;
      }
      .pdp-mobile-top-space {
        width: 32px;
      }

      /* Hero Stage (Image 2) */
      .pdp-container {
        padding: 0 16px 100px 16px !important;
        max-width: 100% !important;
      }
      .pdp-hero {
        display: flex !important;
        flex-direction: column !important;
        gap: 0 !important;
        margin-bottom: 24px !important;
      }
      .pdp-cover-col {
        width: 100% !important;
        margin-bottom: 20px !important;
      }
      .pdp-cover-wrapper {
        background: #eaecf0 !important;
        border-radius: 28px !important;
        padding: 40px 24px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-shadow: none !important;
        border: none !important;
        position: relative;
        min-height: 320px;
      }
      .pdp-cover-img {
        max-height: 290px !important;
        width: auto !important;
        border-radius: 4px 10px 10px 4px !important;
        box-shadow: 8px 18px 36px rgba(15, 23, 42, 0.28) !important;
      }
      .pdp-cover-actions {
        display: none !important;
      }

      /* Details & Typography */
      .pdp-details-col {
        padding: 0 !important;
      }
      .pdp-title {
        font-size: 1.65rem !important;
        font-weight: 800 !important;
        color: #0f172a !important;
        line-height: 1.25 !important;
        margin: 0 0 6px 0 !important;
      }
      .pdp-author-line {
        margin-bottom: 12px !important;
      }

      /* Category Tags (Image 2) */
      .pdp-chips-row {
        display: flex !important;
        gap: 10px !important;
        margin-bottom: 20px !important;
        overflow-x: auto;
        padding-bottom: 4px;
      }
      .pdp-chip {
        background: #f1f5f9 !important;
        border: none !important;
        border-radius: 12px !important;
        padding: 8px 18px !important;
        font-size: 0.88rem !important;
        font-weight: 600 !important;
        color: #334155 !important;
      }
      .chip-rating,
      .chip-badge {
        display: none !important;
      }

      .pdp-stats-bar {
        display: none !important;
      }

      /* Description Section (Image 2) */
      .pdp-section-title {
        font-size: 1.15rem !important;
        font-weight: 800 !important;
        color: #0f172a !important;
        margin: 0 0 10px 0 !important;
      }
      .pdp-desc-text {
        font-size: 0.95rem !important;
        line-height: 1.65 !important;
        color: #64748b !important;
      }

      /* Sticky Purchase Now Button (Image 2) */
      .pdp-buybox-card {
        position: fixed !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        background: #ffffff !important;
        border-radius: 0 !important;
        border: none !important;
        border-top: 1px solid #f1f5f9 !important;
        padding: 14px 20px !important;
        z-index: 1000 !important;
        box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.05) !important;
      }
      .pdp-pricing-row,
      .pdp-buy-note,
      .pdp-reading-perks,
      .pdp-btn-sample-inline,
      .pdp-btn-gift {
        display: none !important;
      }
      .pdp-btn-primary {
        width: 100% !important;
        background: #1e293b !important;
        color: #ffffff !important;
        border-radius: 16px !important;
        padding: 16px !important;
        font-size: 1.08rem !important;
        font-weight: 700 !important;
        border: none !important;
        box-shadow: 0 4px 16px rgba(30, 41, 59, 0.25) !important;
      }
    }
`;

// Insert the CSS before </head>
book = book.replace('</head>', `<style>${mobilePdpExactStyles}</style>\n</head>`);

// Add the Mobile Top Bar directly before <main class="pdp-container">
const topBarHtml = `
  <!-- Mobile App Top Bar (Image 2: Discover your book) -->
  <div class="pdp-mobile-top-bar">
    <button type="button" class="pdp-mobile-back-btn" onclick="window.history.length > 1 ? window.history.back() : window.location.href='/categories.html';" aria-label="Go Back">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
    </button>
    <h2 class="pdp-mobile-nav-title">Discover your book</h2>
    <div class="pdp-mobile-top-space"></div>
  </div>
`;

if (!book.includes('class="pdp-mobile-top-bar"')) {
  book = book.replace('<main class="pdp-container">', topBarHtml + '\n  <main class="pdp-container">');
  console.log('Inserted Mobile PDP Top Bar');
}

fs.writeFileSync('book.html', book, 'utf8');
console.log('Successfully updated book.html with Exact Reference Mobile PDP Theme!');
