/**
 * Liréa Books — Home Storefront Category Controller
 * Powers dynamic category shelves, "View All" expanders, and category pill navigation on desktop.
 */

export function initHomeCategories() {
  if (typeof document === 'undefined') return;

  function getAllBooks() {
    const books = [];
    const seen = new Set();

    const add = (b, defaultTier) => {
      if (!b || !b.id || seen.has(b.id)) return;
      seen.add(b.id);

      const isFree = (b.tier === 'free' || b.price === 'FREE' || b.isPaid === false) && b.id !== 'book-focus-architecture' && b.id !== 'bestseller-76';
      const tier = isFree ? 'free' : 'paid';

      let priceCurrent = 'FREE';
      let priceOrig = '₹249';
      let savePill = 'Save 100%';

      if (!isFree) {
        if (typeof b.price === 'number') {
          priceCurrent = '₹' + b.price;
          priceOrig = '₹' + (b.origPrice || Math.round(b.price * 2));
          const diff = (b.origPrice || (b.price * 2)) - b.price;
          savePill = `Save ₹${diff} (50%)`;
        } else if (typeof b.price === 'string' && b.price.startsWith('₹')) {
          priceCurrent = b.price.split('.')[0];
          priceOrig = '₹299';
          savePill = 'Save ₹150 (50%)';
        } else if (b.id === 'book-focus-architecture') {
          priceCurrent = '₹399';
          priceOrig = '₹799';
          savePill = 'Save ₹400 (50%)';
        } else {
          priceCurrent = '₹149';
          priceOrig = '₹299';
          savePill = 'Save ₹150 (50%)';
        }
      }

      const title = b.title || 'Untitled Book';
      let author = b.cleanAuthor || b.author || 'Author';
      author = author.replace(/\s*\(\d+.*?\)$/, '');

      let cover = b.coverUrl || b.cover || '/logo-seal.svg?v=3';
      if (b.id === 'book-focus-architecture') cover = '/covers/book-focus-architecture.jpg?v=prev2';
      if (b.id === 'bestseller-76' || /meditations/i.test(title)) cover = '/covers/meditations.jpg';
      if (b.id === 'bestseller-2' || /^1984$/i.test(title) || title.includes('1984')) cover = '/covers/orwell-1984.svg';
      if (b.id === 'bestseller-66' || /war of the worlds/i.test(title)) cover = '/covers/wells-the-war-of-the-worlds.svg';
      if (b.id === 'bestseller-67' || /time machine/i.test(title)) cover = '/covers/wells-the-time-machine.svg';
      if (b.id === 'bestseller-1' || /great gatsby/i.test(title)) cover = '/covers/fitzgerald-great-gatsby.svg';
      if (b.id === 'bestseller-26' || /science of getting rich/i.test(title)) cover = '/covers/bestseller-26.svg';
      if (b.id === 'bestseller-27' || /the crowd/i.test(title)) cover = '/covers/bestseller-27.svg';
      if (b.id === 'bestseller-28' || /master key system/i.test(title)) cover = '/covers/bestseller-28.svg';
      if (b.id === 'bestseller-29' || /human nature and conduct/i.test(title)) cover = '/covers/bestseller-29.svg';
      if (b.id === 'bestseller-37' || /self-reliance/i.test(title)) cover = '/covers/bestseller-37.svg';
      if (b.id === 'bestseller-38' || /sadhana/i.test(title)) cover = '/covers/bestseller-38.svg';
      if (b.id === 'bestseller-39' || /enchiridion/i.test(title)) cover = '/covers/bestseller-39.svg';
      if (b.id === 'bestseller-40' || /letters from a stoic/i.test(title)) cover = '/covers/bestseller-40.svg';
      if (b.id === 'bestseller-41' || /discourses of epictetus/i.test(title)) cover = '/covers/bestseller-41.svg';
      if (b.id === 'bestseller-42' || /worldly wisdom/i.test(title)) cover = '/covers/bestseller-42.svg';
      if (b.id === 'bestseller-43' || /character building thought power/i.test(title)) cover = '/covers/bestseller-43.svg';
      if (b.id === 'bestseller-45' || /hidden power/i.test(title)) cover = '/covers/bestseller-45.svg';
      if (b.id === 'bestseller-46' || /creative process in the individual/i.test(title)) cover = '/covers/bestseller-46.svg';
      if (b.id === 'bestseller-18' || /war and peace/i.test(title)) cover = '/covers/tolstoy-war-and-peace.svg';
      if (b.id === 'bestseller-19' || /anna karenina/i.test(title)) cover = '/covers/tolstoy-anna-karenina.svg';
      if (b.id === 'bestseller-15' || /the trial/i.test(title)) cover = '/covers/bestseller-15.svg';
      if (b.id === 'bestseller-17' || /brothers karamazov/i.test(title)) cover = '/covers/bestseller-17.svg';
      if (b.id === 'bestseller-5' || /animal farm/i.test(title)) cover = '/covers/bestseller-5.svg';
      if (b.id === 'bestseller-16' || /crime and punishment/i.test(title)) cover = '/covers/dostoevsky-crime-and-punishment.svg';
      if (b.id === 'bestseller-79' || /the republic/i.test(title)) cover = '/covers/plato-the-republic.svg';
      if (b.id === 'bestseller-80' || /the prince/i.test(title)) cover = '/covers/machiavelli-the-prince.svg';
      if (b.id === 'bestseller-81' || /five rings/i.test(title)) cover = '/covers/musashi-the-book-of-five-rings.svg';
      if (b.id === 'bestseller-23' || /frankenstein/i.test(title)) cover = '/covers/shelley-frankenstein.svg';
      if (b.id === 'bestseller-24' || /dracula/i.test(title)) cover = '/covers/stoker-dracula.svg';
      if (b.id === 'bestseller-22' || /dorian gray/i.test(title)) cover = '/covers/wilde-the-picture-of-dorian-gray.svg';
      if (b.id === 'bestseller-85' || /siddhartha/i.test(title)) cover = '/covers/hesse-siddhartha.svg';
      if (b.id === 'bestseller-90' || /walden/i.test(title)) cover = '/covers/thoreau-walden.svg';
      if (b.id === 'bestseller-47' || /richest man in babylon/i.test(title)) cover = '/covers/clason-the-richest-man-in-babylon.svg';
      if (b.id === 'bestseller-64' || /jekyll/i.test(title)) cover = '/covers/stevenson-dr-jekyll-and-mr-hyde.svg';
      if (b.id === 'bestseller-54' || /hound of the baskervilles/i.test(title)) cover = '/covers/doyle-hound-baskervilles.svg';
      if (cover.includes('book-free-43.jpg')) {
        cover = /war of the worlds/i.test(title) ? '/covers/wells-the-war-of-the-worlds.svg' : '/covers/orwell-1984.svg';
      }
      if (cover.includes('book-free-21.jpg')) cover = '/covers/meditations.jpg';
      if (!cover.startsWith('/') && !cover.startsWith('http')) cover = '/' + cover;

      const category = b.genreLabel || b.category || (isFree ? 'Classic Literature' : 'Premier Bestseller');
      const badge = isFree ? '100% FREE' : (b.discount ? b.discount + ' OFF' : (b.badge || '50% OFF'));

      books.push({
        id: b.id,
        title: title,
        author: author,
        category: category,
        cover: cover,
        rating: (parseFloat(b.rating) || 4.9).toFixed(1),
        reviews: b.reviews || '2,450',
        tier: tier,
        priceCurrent: priceCurrent,
        priceOrig: priceOrig,
        savePill: savePill,
        badge: badge,
        desc: b.desc || b.subtitle || (title + ' by ' + author)
      });
    };

    // 1. Founder Masterpiece
    add({
      id: 'book-focus-architecture',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      category: 'Psychology & Focus',
      cover: '/covers/book-focus-architecture.jpg?v=prev2',
      rating: 5.0,
      tier: 'paid',
      price: 399,
      origPrice: 799,
      badge: 'FOUNDER EDITION',
      desc: 'Reclaim your focus, master your biological prime time, and build cognitive sovereignty.'
    });

    // 2. Catalogs
    if (typeof window !== 'undefined') {
      if (window.PAID_BOOKS_CATALOG && Array.isArray(window.PAID_BOOKS_CATALOG)) {
        window.PAID_BOOKS_CATALOG.forEach(b => add(b, 'paid'));
      }
      if (window.FREE_BOOKS_CATALOG && Array.isArray(window.FREE_BOOKS_CATALOG)) {
        window.FREE_BOOKS_CATALOG.forEach(b => add(b, 'free'));
      }
      if (window.BESTSELLER_100_BOOKS && Array.isArray(window.BESTSELLER_100_BOOKS)) {
        window.BESTSELLER_100_BOOKS.forEach(b => add(b, b.tier || 'paid'));
      }
      if (window.TRENDING_100_BOOKS && Array.isArray(window.TRENDING_100_BOOKS)) {
        window.TRENDING_100_BOOKS.forEach(b => add(b, 'free'));
      }
      if (window.NEW_100_BESTSELLERS_CATALOG && Array.isArray(window.NEW_100_BESTSELLERS_CATALOG)) {
        window.NEW_100_BESTSELLERS_CATALOG.forEach(b => add(b, 'paid'));
      }
      if (window.TITAN_AUTHORS_CATALOG && Array.isArray(window.TITAN_AUTHORS_CATALOG)) {
        window.TITAN_AUTHORS_CATALOG.forEach(b => add(b, 'free'));
      }
      if (window.ILLUSTRATED_100_BOOKS && Array.isArray(window.ILLUSTRATED_100_BOOKS)) {
        window.ILLUSTRATED_100_BOOKS.forEach(b => add(b, 'free'));
      }
    }

    return books;
  }

  function getBooksByCategory(catKey, allBooks) {
    if (catKey === 'all') return allBooks;
    if (catKey === 'free') return allBooks.filter(b => b.tier === 'free');
    if (catKey === 'deals' || catKey === 'bestseller') {
      return allBooks.filter(b => b.tier === 'paid' || /deal|bestseller/i.test(b.badge) || b.id.startsWith('bestseller-'));
    }

    return allBooks.filter(b => {
      const text = ((b.category || '') + ' ' + (b.title || '') + ' ' + (b.desc || '')).toLowerCase();
      if (catKey === 'psychology') return /psycholog|mindset|focus|habit|brain|self-help|wealth|behavio|think and grow/i.test(text);
      if (catKey === 'philosophy') return /philosoph|stoic|wisdom|ethics|aurelius|seneca|nietzsche|plato|spinoza|epictetus/i.test(text);
      if (catKey === 'classics') return /classic|literat|fiction|drama|novel|epic|giants|dumas|tolstoy|dostoevsky|gatsby|monte cristo/i.test(text);
      if (catKey === 'strategy') return /strategy|power|war|tactic|military|leadership|geopolitic|sun tzu|machiavelli/i.test(text);
      if (catKey === 'scifi') return /sci-fi|science fiction|speculative|cosmic|space|time machine|wells|verne|frankenstein/i.test(text);
      if (catKey === 'mystery') return /mystery|thriller|noir|detective|holmes|crime|horror|gothic|jekyll|poe/i.test(text);
      return text.includes(catKey.toLowerCase());
    });
  }

  function renderCard(b) {
    const isFree = b.tier === 'free';
    const badgeStyle = isFree ? 'background:#059669;color:#fff;' : (b.id === 'book-focus-architecture' ? 'background:#7c3aed;color:#fff;' : '');
    const priceCurrentStyle = isFree ? 'color:#059669;font-weight:800;' : '';
    const savePillStyle = isFree ? 'background:#ecfdf5;color:#047857;' : '';
    const previewData = encodeURIComponent(JSON.stringify({
      id: b.id,
      title: b.title,
      author: b.author,
      cover: b.cover,
      category: b.category,
      price: b.priceCurrent || (isFree ? 'FREE' : '₹149.00'),
      tier: b.tier || (isFree ? 'free' : 'paid')
    }));

    return `
      <div class="lirea-ecom-card group" data-book-id="${b.id}" data-preview-enc="${previewData}" onclick="if (window.__lireaNavigateFromEnc) window.__lireaNavigateFromEnc(this); else window.location.href='/book.html?id=' + encodeURIComponent('${b.id}');">
        <div class="lirea-ecom-card-badge ${isFree ? 'lirea-ecom-badge-free' : 'lirea-ecom-badge-discount'}" style="${badgeStyle}">
          ${b.badge}
        </div>
        <div class="lirea-ecom-cover-container">
          <img src="${b.cover}" alt="${b.title}" class="lirea-ecom-cover-img" loading="lazy" decoding="async" onerror="this.src='/covers/cover-fallback.svg'" />
        </div>
        <div class="lirea-ecom-card-info">
          <span class="lirea-ecom-category-label">${b.category}</span>
          <h3 class="lirea-ecom-book-title" title="${b.title}">${b.title}</h3>
          <p class="lirea-ecom-book-author">${b.author}</p>
          <div class="lirea-ecom-rating-row">
            <span class="lirea-ecom-stars">★★★★★</span>
            <span class="lirea-ecom-rating-num">${b.rating}</span>
            <span class="lirea-ecom-reviews-num">(${b.reviews})</span>
          </div>
          <div class="lirea-ecom-price-row">
            <div class="lirea-ecom-price-group">
              <span class="lirea-ecom-price-current" style="${priceCurrentStyle}">${b.priceCurrent}</span>
              <span class="lirea-ecom-price-orig">${b.priceOrig}</span>
            </div>
            <span class="lirea-ecom-save-pill" style="${savePillStyle}">${b.savePill}</span>
          </div>
          ${isFree ? `
            <button type="button" class="lirea-ecom-btn-read" onclick="event.stopPropagation(); window.location.href='/?book=' + encodeURIComponent('${b.id}');">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
              <span>Read Free</span>
            </button>
          ` : `
            <div class="lirea-ecom-btn-row">
              <button type="button" class="lirea-ecom-btn-bag" onclick="event.stopPropagation(); if (window.__lireaNavigateFromEnc) window.__lireaNavigateFromEnc(this.closest('.lirea-ecom-card')); else window.location.href='/book.html?id=' + encodeURIComponent('${b.id}');">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                <span>Buy Edition</span>
              </button>
              <button type="button" class="lirea-ecom-btn-preview" onclick="event.stopPropagation(); if(typeof openBookInReader==='function')openBookInReader('${b.id}', 1); else window.location.href='/?book=' + encodeURIComponent('${b.id}');">
                <span>Preview</span>
              </button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  const SECTIONS = [
    { cat: 'deals', gridId: 'ph-deals-grid', sectionId: 'ph-deals-section', label: 'Deals', initialCount: 5, expandedCount: 30 },
    { cat: 'free', gridId: 'lirea-ecom-free-grid', sectionId: 'ph-free-books-section', label: 'Free Masterworks', initialCount: 5, expandedCount: 30 },
    { cat: 'psychology', gridId: 'ph-psychology-grid', sectionId: 'ph-psychology-section', label: 'Psychology', initialCount: 5, expandedCount: 30 },
    { cat: 'philosophy', gridId: 'ph-philosophy-grid', sectionId: 'ph-philosophy-section', label: 'Philosophy', initialCount: 5, expandedCount: 30 },
    { cat: 'classics', gridId: 'ph-classics-grid', sectionId: 'ph-classics-section', label: 'Classics', initialCount: 5, expandedCount: 30 },
    { cat: 'strategy', gridId: 'ph-strategy-grid', sectionId: 'ph-strategy-section', label: 'Strategy', initialCount: 5, expandedCount: 30 },
    { cat: 'scifi', gridId: 'ph-scifi-grid', sectionId: 'ph-scifi-section', label: 'Sci-Fi', initialCount: 5, expandedCount: 30 },
    { cat: 'mystery', gridId: 'ph-mystery-grid', sectionId: 'ph-mystery-section', label: 'Mystery', initialCount: 5, expandedCount: 30 }
  ];

  const expandedState = {};

  function populateGrids() {
    const allBooks = getAllBooks();
    if (!allBooks.length) return;

    SECTIONS.forEach(s => {
      const grid = document.getElementById(s.gridId);
      if (!grid) return;

      const booksInCat = getBooksByCategory(s.cat, allBooks);
      const isExpanded = expandedState[s.cat] === true;
      const count = isExpanded ? s.expandedCount : s.initialCount;
      const displayBooks = booksInCat.slice(0, count);

      grid.innerHTML = displayBooks.map(renderCard).join('');

      // Update section button label
      const sec = document.getElementById(s.sectionId);
      if (sec) {
        const btn = sec.querySelector('.lirea-ecom-view-all');
        if (btn) {
          const textSpan = btn.querySelector('span');
          if (textSpan) {
            textSpan.textContent = isExpanded 
              ? 'Show Less ↑' 
              : `View All (${booksInCat.length}) →`;
          }
        }
      }
    });
  }

  function setupViewAllButtons() {
    const allBooks = getAllBooks();

    SECTIONS.forEach(s => {
      const sec = document.getElementById(s.sectionId);
      if (!sec) return;
      const btn = sec.querySelector('.lirea-ecom-view-all');
      if (!btn) return;

      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        expandedState[s.cat] = !expandedState[s.cat];
        populateGrids();

        const grid = document.getElementById(s.gridId);
        if (grid && expandedState[s.cat]) {
          grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
    });
  }

  function setupCategoryPills() {
    const pills = document.querySelectorAll('#lirea-ecom-cat-pills .lirea-ecom-pill');
    if (!pills.length) return;

    pills.forEach(pill => {
      pill.onclick = (e) => {
        e.preventDefault();
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        const cat = pill.getAttribute('data-cat') || 'all';
        if (cat === 'all') {
          SECTIONS.forEach(s => {
            const sec = document.getElementById(s.sectionId);
            if (sec) sec.style.display = 'block';
          });
          const first = document.getElementById('ph-deals-section');
          if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          // Find matching section and scroll to it + expand it
          const match = SECTIONS.find(s => s.cat === cat);
          if (match) {
            SECTIONS.forEach(s => {
              const sec = document.getElementById(s.sectionId);
              if (sec) sec.style.display = (s.cat === cat) ? 'block' : 'none';
            });
            expandedState[cat] = true;
            populateGrids();
            const target = document.getElementById(match.sectionId);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      };
    });
  }

  function setupTopCategoryCards() {
    const cards = document.querySelectorAll('.lirea-ecom-cat-card');
    cards.forEach(card => {
      card.onclick = (e) => {
        e.preventDefault();
        const cat = card.getAttribute('data-cat') || 'all';
        const pill = document.querySelector(`#lirea-ecom-cat-pills .lirea-ecom-pill[data-cat="${cat}"]`);
        if (pill) {
          pill.click();
        } else {
          const match = SECTIONS.find(s => s.cat === cat);
          if (match) {
            const target = document.getElementById(match.sectionId);
            if (target) {
              expandedState[cat] = true;
              populateGrids();
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        }
      };
    });
  }

  function run() {
    populateGrids();
    setupViewAllButtons();
    setupCategoryPills();
    setupTopCategoryCards();
  }

  run();
  setTimeout(run, 300);
  setTimeout(run, 1000);
  window.addEventListener('load', run, { once: true });
}
