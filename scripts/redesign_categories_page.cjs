const fs = require('fs');

let html = fs.readFileSync('categories.html', 'utf8');

// 1. Replace the card and grid CSS in categories.html with the luxury Gallery Pedestal Frame styles
const oldGridStylesStart = '    /* Folio Book Showcase Grid */';
const oldGridStylesEnd = '    /* Load More Button */';

const idxStart = html.indexOf(oldGridStylesStart);
const idxEnd = html.indexOf(oldGridStylesEnd);

if (idxStart === -1 || idxEnd === -1) {
  console.error('Could not find grid styles boundaries in categories.html');
  process.exit(1);
}

const newPedestalStyles = `    /* ========================================================
       GALLERY PEDESTAL SHOWCASE & NATIVE READER ARCHITECTURE
       ======================================================== */
    .folio-books-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 28px 24px;
      margin-bottom: 48px;
    }

    @media (max-width: 1100px) {
      .folio-books-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 24px 20px;
      }
    }

    @media (max-width: 768px) {
      .folio-books-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 20px 14px;
      }
    }

    @media (max-width: 360px) {
      .folio-books-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 14px 10px;
      }
    }

    /* Luxury Pedestal Book Card (Surfeit Reference Theme) */
    .folio-book-card {
      background: transparent;
      border: none;
      border-radius: 16px;
      padding: 0;
      display: flex;
      flex-direction: column;
      position: relative;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .folio-book-card:hover {
      transform: translateY(-6px);
    }

    /* Soft Neutral Floating Gallery Pedestal Frame */
    .folio-pedestal-frame {
      width: 100%;
      aspect-ratio: 4 / 5;
      background: #f4f5f7;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(226, 232, 240, 0.6);
      transition: background 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
    }

    .folio-book-card:hover .folio-pedestal-frame {
      background: #eef1f5;
      border-color: rgba(180, 83, 9, 0.25);
      box-shadow: 0 14px 30px rgba(15, 23, 42, 0.08);
    }

    /* Floating Book Cover with 3D Spine Shadow */
    .folio-pedestal-cover {
      max-height: 82%;
      max-width: 80%;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 3px 6px 6px 3px;
      box-shadow: 6px 10px 22px -3px rgba(15, 23, 42, 0.28), 2px 4px 8px -2px rgba(15, 23, 42, 0.15), -1px 0 3px rgba(0, 0, 0, 0.1);
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      display: block;
    }

    .folio-book-card:hover .folio-pedestal-cover {
      transform: scale(1.05) translateY(-3px) rotate(0.5deg);
    }

    /* Classy Crimson Bookmark Ribbon Badge */
    .folio-pedestal-ribbon {
      position: absolute;
      top: 0;
      right: 16px;
      width: 16px;
      height: 28px;
      background: #dc2626;
      clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
      z-index: 4;
      transition: height 0.25s ease;
    }

    .folio-book-card:hover .folio-pedestal-ribbon {
      height: 32px;
      background: #b91c1c;
    }

    /* Free Ribbon Variant */
    .folio-pedestal-ribbon.ribbon-free {
      background: #059669;
    }
    .folio-book-card:hover .folio-pedestal-ribbon.ribbon-free {
      background: #047857;
    }

    /* Minimal Editorial Details Stack */
    .folio-pedestal-meta {
      padding: 12px 4px 6px 4px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }

    .folio-pedestal-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.02rem;
      font-weight: 700;
      color: var(--text-title);
      line-height: 1.35;
      margin: 0 0 3px 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 2.7em;
      transition: color 0.2s ease;
    }

    .folio-book-card:hover .folio-pedestal-title {
      color: var(--accent-gold-dark);
    }

    .folio-pedestal-collection {
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #64748b;
      margin: 0 0 2px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .folio-pedestal-author {
      font-size: 0.85rem;
      color: #334155;
      margin: 0 0 8px 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .folio-pedestal-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: auto;
      padding-top: 4px;
      border-top: 1px solid rgba(226, 232, 240, 0.6);
    }

    .folio-pedestal-price {
      font-size: 0.96rem;
      font-weight: 800;
      color: #0f172a;
    }

    .folio-pedestal-price.free {
      color: #059669;
    }

    .folio-pedestal-rating {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-size: 0.78rem;
      font-weight: 700;
      color: #b45309;
      background: rgba(180, 83, 9, 0.08);
      padding: 2px 6px;
      border-radius: 6px;
    }

    /* Sub-Category Visual Showcase Strip (Reference 1) */
    .category-visual-strip {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      padding: 8px 4px 18px 4px;
      margin-bottom: 28px;
    }

    .category-visual-strip::-webkit-scrollbar {
      display: none;
    }

    .category-visual-card {
      flex: 0 0 auto;
      width: 110px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 10px 8px;
      text-align: center;
      cursor: pointer;
      transition: all 0.22s ease;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .category-visual-card:hover {
      border-color: var(--accent-gold);
      transform: translateY(-3px);
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.06);
    }

    .category-visual-card.active {
      background: #0f172a;
      border-color: #0f172a;
      color: #ffffff;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
    }

    .category-visual-thumb {
      width: 44px;
      height: 60px;
      object-fit: cover;
      border-radius: 4px;
      box-shadow: 2px 4px 8px rgba(0, 0, 0, 0.2);
    }

    .category-visual-name {
      font-size: 0.78rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .category-visual-card.active .category-visual-name {
      color: #ffffff;
    }
`;

html = html.substring(0, idxStart) + newPedestalStyles + '\n    ' + html.substring(idxEnd);

// 2. Inject the Visual Category Showcase Strip right above sanctuary-controls-bar
const controlsBarTarget = '    <!-- Controls Bar: Search & Result Counter & Sort -->';
const visualStripHtml = `    <!-- Visual Category Shelf Strip (Reference Theme) -->
    <div class="category-visual-strip" id="category-visual-strip" aria-label="Visual Category Selector">
      <div class="category-visual-card active" data-cat="all">
        <img class="category-visual-thumb" src="/covers/book-focus-architecture.jpg" alt="All">
        <span class="category-visual-name">All</span>
      </div>
      <div class="category-visual-card" data-cat="classics">
        <img class="category-visual-thumb" src="/covers/book-paid-5.jpg" alt="Classics">
        <span class="category-visual-name">Classics</span>
      </div>
      <div class="category-visual-card" data-cat="philosophy">
        <img class="category-visual-thumb" src="/covers/book-paid-15.jpg" alt="Philosophy">
        <span class="category-visual-name">Philosophy</span>
      </div>
      <div class="category-visual-card" data-cat="gothic">
        <img class="category-visual-thumb" src="/covers/book-paid-4.jpg" alt="Gothic">
        <span class="category-visual-name">Gothic</span>
      </div>
      <div class="category-visual-card" data-cat="scifi">
        <img class="category-visual-thumb" src="/covers/book-free-10.jpg" alt="Sci-Fi">
        <span class="category-visual-name">Sci-Fi</span>
      </div>
      <div class="category-visual-card" data-cat="strategy">
        <img class="category-visual-thumb" src="/covers/book-paid-2.jpg" alt="Strategy">
        <span class="category-visual-name">Strategy</span>
      </div>
      <div class="category-visual-card" data-cat="illustrated">
        <img class="category-visual-thumb" src="/covers/book-free-12.jpg" alt="Fine Art">
        <span class="category-visual-name">Fine Art</span>
      </div>
    </div>\n\n` + controlsBarTarget;

if (html.includes(controlsBarTarget)) {
  html = html.replace(controlsBarTarget, visualStripHtml);
}

// 3. Update the JavaScript renderCard function to output the Gallery Pedestal markup
const oldRenderCardStart = '      function renderCard(b) {';
const oldRenderCardEnd = '        card.addEventListener(\'click\', function() {';

const rStart = html.indexOf(oldRenderCardStart);
const rEnd = html.indexOf(oldRenderCardEnd);

if (rStart === -1 || rEnd === -1) {
  console.error('Could not find renderCard in categories.html');
  process.exit(1);
}

const newRenderCard = `      function renderCard(b) {
        var card = document.createElement('div');
        card.className = 'folio-book-card';
        card.setAttribute('role', 'article');
        card.setAttribute('aria-label', b.title + ' by ' + b.author);
        card.setAttribute('data-book-id', b.id);
        card.setAttribute('data-category', (b.category || '').toLowerCase());
        card.setAttribute('data-tier', b.tier || (b.price === 'FREE' ? 'free' : 'paid'));

        var coverSrc = b.cover || '/covers/book-focus-architecture.jpg';
        var isFree = (b.price === 'FREE' || b.tier === 'free' || b.price === '₹0.00');
        var priceFormatted = isFree ? 'FREE' : escapeHtml(b.price || '₹149.00');
        var ribbonClass = isFree ? 'folio-pedestal-ribbon ribbon-free' : 'folio-pedestal-ribbon';
        var catName = b.category || 'Masterwork';
        var ratingVal = b.rating ? b.rating.toFixed(1) : '4.8';

        card.innerHTML = 
          '<div class="folio-pedestal-frame">' +
            '<div class="' + ribbonClass + '" aria-hidden="true" title="' + (isFree ? 'Free Reading' : 'Collector Edition') + '"></div>' +
            '<img class="folio-pedestal-cover" loading="lazy" decoding="async" src="' + escapeHtml(coverSrc) + '" alt="' + escapeHtml(b.title) + ' Cover" onerror="this.onerror=null;this.src=\\'/covers/book-focus-architecture.jpg\\';">' +
          '</div>' +
          '<div class="folio-pedestal-meta">' +
            '<h3 class="folio-pedestal-title">' + escapeHtml(b.title) + '</h3>' +
            '<div class="folio-pedestal-collection">' + escapeHtml(catName) + ' &bull; UNABRIDGED</div>' +
            '<div class="folio-pedestal-author">' + escapeHtml(b.author) + '</div>' +
            '<div class="folio-pedestal-bottom">' +
              '<span class="folio-pedestal-price' + (isFree ? ' free' : '') + '">' + priceFormatted + '</span>' +
              '<span class="folio-pedestal-rating">★ ' + ratingVal + '</span>' +
            '</div>' +
          '</div>';\n\n`;

html = html.substring(0, rStart) + newRenderCard + '  ' + html.substring(rEnd);

// 4. Connect the visual category strip to the category filter
const scriptConnect = `
      // Connect Visual Category Shelf Strip
      var visualStrip = document.getElementById('category-visual-strip');
      if (visualStrip) {
        visualStrip.addEventListener('click', function(e) {
          var targetCard = e.target.closest('.category-visual-card');
          if (!targetCard) return;
          var cat = targetCard.getAttribute('data-cat') || 'all';
          currentCategory = cat;
          displayedCount = 100;

          // Update active card
          document.querySelectorAll('.category-visual-card').forEach(function(el) {
            el.classList.toggle('active', el === targetCard);
          });

          // Sync with text pills
          document.querySelectorAll('.sanctuary-pill').forEach(function(pill) {
            pill.classList.toggle('active', pill.getAttribute('data-category') === cat);
          });

          applyFilters();
        });
      }
`;

html = html.replace('      // 4. Initial Load', scriptConnect + '\n      // 4. Initial Load');

fs.writeFileSync('categories.html', html, 'utf8');
console.log('✅ Successfully redesigned categories.html with Gallery Pedestal & Visual Strip!');
