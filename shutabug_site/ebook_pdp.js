(function () {
  var booksMeta = null;
  var activeBook = null;
  var selectedEdition = 'ebook';
  var bagCount = 0;
  var isEmbedded = false;
  try { isEmbedded = window.self !== window.top || window.location.search.indexOf('embedded=1') !== -1; } catch (e) {}
  var isQueryGallery = isEmbedded || window.location.search.indexOf('bestsellers') !== -1;
  var galleryBasePath = isQueryGallery
    ? '/?bestsellers'
    : (window.location.pathname.indexOf('/shop/prints/') === 0 ? '/bestsellers' : (window.location.pathname || '/bestsellers'));
  function setTabTitle(t) {
    document.title = t;
    if (isEmbedded) { try { window.parent.document.title = t; } catch (e) {} }
  }
  function pushGalleryUrl(url) {
    try {
      if (isEmbedded && window.parent && window.parent.history) {
        window.parent.history.pushState({ lireaPdp: url }, '', url);
      } else {
        history.pushState({ lireaPdp: url }, '', url);
      }
    } catch (e) {}
  }

  function loadMeta() {
    if (booksMeta) return Promise.resolve(booksMeta);
    return fetch('/books_meta.json')
      .then(function (r) { return r.json(); })
      .then(function (data) { booksMeta = data || {}; return booksMeta; })
      .catch(function () { booksMeta = {}; return booksMeta; });
  }

  function buildOverlay() {
    var existing = document.getElementById('lirea-pdp-overlay');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'lirea-pdp-overlay';
    el.className = 'lirea-pdp-overlay';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = [
      '<div class="lirea-pdp-sheet" role="dialog" aria-modal="true" aria-labelledby="lirea-pdp-title">',
      '  <div class="lirea-pdp-header">',
      '    <button type="button" class="lirea-pdp-back" id="lirea-pdp-close-btn">← Back to Gallery</button>',
      '    <div class="lirea-pdp-header-right">',
      '      <button type="button" class="lirea-pdp-pill-btn" id="lirea-pdp-search-btn">Search Books</button>',
      '    </div>',
      '  </div>',
      '  <div class="lirea-pdp-body">',
      '    <div class="lirea-pdp-visual">',
      '      <div class="lirea-pdp-thumbs" id="lirea-pdp-thumbs">',
      '        <button type="button" class="lirea-pdp-thumb is-active" data-view="cover"><img id="lirea-pdp-thumb-img" alt="Cover"></button>',
      '        <button type="button" class="lirea-pdp-thumb" data-view="3d">3D</button>',
      '        <button type="button" class="lirea-pdp-thumb" data-view="sample">Sample</button>',
      '      </div>',
      '      <div class="lirea-pdp-stage" id="lirea-pdp-stage">',
      '        <div class="lirea-pdp-cover-card" id="lirea-pdp-cover-card"><img id="lirea-pdp-hero-img" alt="Book cover"></div>',
      '        <div class="lirea-pdp-sample-box" id="lirea-pdp-sample-box"></div>',
      '        <div class="lirea-pdp-float-actions">',
      '          <button type="button" class="lirea-pdp-icon-circle" id="lirea-pdp-save-btn" aria-label="Save Book" title="Save to Library">♡</button>',
      '          <button type="button" class="lirea-pdp-icon-circle" id="lirea-pdp-share-btn" aria-label="Share Book" title="Copy Link">↗</button>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="lirea-pdp-details">',
      '      <div class="lirea-pdp-meta-top">',
      '        <span class="lirea-pdp-author" id="lirea-pdp-author"></span>',
      '        <span class="lirea-pdp-rating"><span class="star">★★★★★</span> <span id="lirea-pdp-rating-val">4.9</span> <span class="count" id="lirea-pdp-reviews-val"></span></span>',
      '      </div>',
      '      <h1 class="lirea-pdp-title" id="lirea-pdp-title"></h1>',
      '      <div class="lirea-pdp-spec-grid">',
      '        <div class="lirea-pdp-spec-card"><span class="lirea-pdp-spec-label">Pages</span><span class="lirea-pdp-spec-val" id="lirea-spec-pages"></span><span class="lirea-pdp-spec-sub" id="lirea-spec-readtime"></span></div>',
      '        <div class="lirea-pdp-spec-card"><span class="lirea-pdp-spec-label">Book Type</span><span class="lirea-pdp-spec-val" id="lirea-spec-genre"></span><span class="lirea-pdp-spec-sub" id="lirea-spec-subgenre"></span></div>',
      '        <div class="lirea-pdp-spec-card"><span class="lirea-pdp-spec-label">Format</span><span class="lirea-pdp-spec-val" id="lirea-spec-format"></span><span class="lirea-pdp-spec-sub">DRM-Free Instant</span></div>',
      '      </div>',
      '      <div class="lirea-pdp-sync-strip">',
      '        <span>📱 Instant Sync: Phone, Tablet &amp; Laptop • Offline Ready</span>',
      '        <button type="button" class="lirea-pdp-sample-link" id="lirea-pdp-look-inside">Look Inside</button>',
      '      </div>',
      '      <div class="lirea-pdp-editions" id="lirea-pdp-editions">',
      '        <button type="button" class="lirea-pdp-edition-btn is-active" data-ed="ebook"><span class="lirea-pdp-edition-name">Digital eBook</span><span class="lirea-pdp-edition-meta">EPUB + PDF</span></button>',
      '        <button type="button" class="lirea-pdp-edition-btn" data-ed="audio"><span class="lirea-pdp-edition-name">Whispersync Audio</span><span class="lirea-pdp-edition-meta">Spatial Narration</span></button>',
      '        <button type="button" class="lirea-pdp-edition-btn" data-ed="bundle"><span class="lirea-pdp-edition-name">eBook + Audio</span><span class="lirea-pdp-edition-meta">Full Sanctuary</span></button>',
      '      </div>',
      '      <div class="lirea-pdp-cta-dock">',
      '        <div class="lirea-pdp-price-row"><span class="lirea-pdp-price" id="lirea-pdp-price"></span><span class="lirea-pdp-instant-tag">⚡ Instant Digital Unlock — No Shipping</span></div>',
      '        <div class="lirea-pdp-cta-row">',
      '          <button type="button" class="lirea-pdp-btn-bag" id="lirea-pdp-add-bag">Add to Bag</button>',
      '          <button type="button" class="lirea-pdp-btn-buy" id="lirea-pdp-buy-now">Read / Buy Now</button>',
      '        </div>',
      '      </div>',
      '      <div class="lirea-pdp-accordions">',
      '        <details class="lirea-pdp-acc" open><summary><span>Synopsis &amp; Overview</span><span>+</span></summary><div class="lirea-pdp-acc-body" id="lirea-pdp-synopsis"></div></details>',
      '        <details class="lirea-pdp-acc"><summary><span>Device Compatibility &amp; Offline Sync</span><span>+</span></summary><div class="lirea-pdp-acc-body">Reads cleanly on Phone, Tablet, and Laptop with automatic chapter sync, adjustable typography, sepia/dark sanctuary themes, and zero shipping wait.</div></details>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(el);

    // Stop wheel/touch events from scrolling the 3D gallery behind the modal
    el.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });
    el.addEventListener('click', function (e) { if (e.target === el) closePDP(); });

    el.querySelector('#lirea-pdp-close-btn').addEventListener('click', closePDP);
    el.querySelector('#lirea-pdp-search-btn').addEventListener('click', function () {
      window.location.href = '/categories.html';
    });

    // Thumbnail switcher (Cover / 3D / Sample)
    var thumbs = el.querySelectorAll('.lirea-pdp-thumb');
    var stage = el.querySelector('#lirea-pdp-stage');
    var card = el.querySelector('#lirea-pdp-cover-card');
    function setStageView(mode) {
      thumbs.forEach(function (t) { t.classList.toggle('is-active', t.getAttribute('data-view') === mode); });
      stage.classList.toggle('show-sample', mode === 'sample');
      card.classList.toggle('is-3d', mode === '3d');
    }
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { setStageView(t.getAttribute('data-view')); });
    });
    el.querySelector('#lirea-pdp-look-inside').addEventListener('click', function () { setStageView('sample'); });

    // Edition switcher
    el.querySelectorAll('.lirea-pdp-edition-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        el.querySelectorAll('.lirea-pdp-edition-btn').forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        selectedEdition = btn.getAttribute('data-ed');
        updatePriceDisplay();
      });
    });

    // Save & Share
    var saveBtn = el.querySelector('#lirea-pdp-save-btn');
    saveBtn.addEventListener('click', function () {
      var saved = saveBtn.classList.toggle('is-saved');
      saveBtn.textContent = saved ? '♥' : '♡';
    });
    var shareBtn = el.querySelector('#lirea-pdp-share-btn');
    shareBtn.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(window.location.href).catch(function () {});
      shareBtn.textContent = '✓';
      setTimeout(function () { shareBtn.textContent = '↗'; }, 1200);
    });

    // Bag & Buy/Read Now
    el.querySelector('#lirea-pdp-add-bag').addEventListener('click', function () {
      bagCount += 1;
      var badge = document.getElementById('cart-badge-count');
      if (badge) { badge.textContent = String(bagCount); badge.style.display = 'inline-flex'; }
      var btn = el.querySelector('#lirea-pdp-add-bag');
      btn.textContent = 'Added to Bag ✓';
      setTimeout(function () { btn.textContent = 'Add to Bag'; }, 1400);
    });
    el.querySelector('#lirea-pdp-buy-now').addEventListener('click', function () {
      var base = Number((activeBook && activeBook.price) || 0);
      var bookKey = (activeBook && (activeBook.id || activeBook.slug || activeBook.title)) || 'book';
      if (base === 0 && selectedEdition === 'ebook') {
        var unlocked = false;
        try {
          var list = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
          unlocked = Array.isArray(list) && list.indexOf(bookKey) !== -1;
          if (!unlocked) {
            if (!Array.isArray(list)) list = [];
            list.push(bookKey);
            localStorage.setItem('lirea_purchased_books_v1', JSON.stringify(list));
            updatePriceDisplay();
            return;
          }
        } catch (e) {}
      }
      window.location.href = '/reader.html?book=' + encodeURIComponent(activeBook ? activeBook.title : 'book');
    });

    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePDP(); });
    return el;
  }

  function updatePriceDisplay() {
    if (!activeBook) return;
    var base = Number(activeBook.price || 0);
    var priceEl = document.getElementById('lirea-pdp-price');
    var buyBtn = document.getElementById('lirea-pdp-buy-now');
    if (base === 0 && selectedEdition === 'ebook') {
      var bookKey = activeBook.id || activeBook.slug || activeBook.title || 'book';
      var isUnlocked = false;
      try {
        var list = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
        isUnlocked = Array.isArray(list) && list.indexOf(bookKey) !== -1;
      } catch (e) {}
      priceEl.textContent = '₹0';
      buyBtn.textContent = isUnlocked ? 'Read Now (Unlocked)' : 'Buy for ₹0';
    } else {
      var mult = selectedEdition === 'bundle' ? 1.5 : (selectedEdition === 'audio' ? 1.2 : 1);
      var finalPrice = (base === 0 ? 4.99 : base * mult).toFixed(2);
      priceEl.textContent = '$' + finalPrice;
      buyBtn.textContent = 'Buy & Read Now';
    }
  }

  function openPDP(href, pushHistory) {
    loadMeta().then(function (meta) {
      var path = href;
      try { path = new URL(href, window.location.origin).pathname; } catch (e) {}
      var book = meta[path] || Object.values(meta)[0] || {
        title: 'Selected Digital Edition',
        author: 'Liréa Curated Edition',
        cover: '/covers/book_001_comic-1.jpg',
        pages: 280,
        readTime: '~5h read',
        genre: 'Classic Literature',
        subgenre: 'Digital Edition',
        format: 'EPUB + PDF',
        rating: 4.9,
        reviews: 820,
        price: 0,
        synopsis: 'Formatted for the Liréa Digital Sanctuary across phone, tablet, and laptop.',
        sampleExcerpt: 'Chapter I\n\nInstant digital reading preview.'
      };
      activeBook = book;
      var overlay = buildOverlay();

      overlay.querySelector('#lirea-pdp-hero-img').src = book.cover;
      overlay.querySelector('#lirea-pdp-thumb-img').src = book.thumb || book.cover;
      overlay.querySelector('#lirea-pdp-author').textContent = book.author;
      overlay.querySelector('#lirea-pdp-rating-val').textContent = String(book.rating);
      overlay.querySelector('#lirea-pdp-reviews-val').textContent = '(' + Number(book.reviews).toLocaleString() + ')';
      overlay.querySelector('#lirea-pdp-title').textContent = book.title;
      overlay.querySelector('#lirea-spec-pages').textContent = book.pages + ' Pages';
      overlay.querySelector('#lirea-spec-readtime').textContent = book.readTime;
      overlay.querySelector('#lirea-spec-genre').textContent = book.genre;
      overlay.querySelector('#lirea-spec-subgenre').textContent = book.subgenre;
      overlay.querySelector('#lirea-spec-format').textContent = book.format;
      overlay.querySelector('#lirea-pdp-synopsis').textContent = book.synopsis;
      overlay.querySelector('#lirea-pdp-sample-box').textContent = book.sampleExcerpt;

      selectedEdition = 'ebook';
      overlay.querySelectorAll('.lirea-pdp-edition-btn').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-ed') === 'ebook');
      });
      overlay.querySelector('#lirea-pdp-stage').classList.remove('show-sample');
      overlay.querySelector('#lirea-pdp-cover-card').classList.remove('is-3d');
      overlay.querySelectorAll('.lirea-pdp-thumb').forEach(function (t) {
        t.classList.toggle('is-active', t.getAttribute('data-view') === 'cover');
      });

      updatePriceDisplay();
      setTabTitle(book.title + ' — Liréa Books');
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      if (pushHistory) {
        var slug = path.split('/').filter(Boolean).pop() || 'book';
        var sep = galleryBasePath.indexOf('?') !== -1 ? '&' : '?';
        pushGalleryUrl(galleryBasePath + sep + 'book=' + encodeURIComponent(slug));
      }
    });
  }

  function closePDP() {
    var overlay = document.getElementById('lirea-pdp-overlay');
    if (!overlay || !overlay.classList.contains('is-open')) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    setTabTitle('Bestsellers — Liréa Books');
    if (window.location.search.indexOf('book=') !== -1 || window.location.pathname.indexOf('/shop/prints/') === 0 || isEmbedded) {
      pushGalleryUrl(galleryBasePath || '/bestsellers');
    }
  }

  // Intercept clicks on any /shop/prints/ book link or ?collection= link
  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href*="/shop/prints"]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (href.indexOf('collection=') !== -1) {
      e.preventDefault();
      e.stopPropagation();
      try {
        (window.parent && window.parent !== window ? window.parent : window).location.href = '/categories.html';
      } catch (err) {
        window.location.href = '/categories.html';
      }
      return;
    }
    if (href.split('/').length >= 5) {
      e.preventDefault();
      e.stopPropagation();
      openPDP(href, true);
    }
  }, true);

  // Also intercept history.pushState from the 3D corridor canvas click handler
  var origPushState = history.pushState;
  history.pushState = function (state, title, url) {
    if (typeof url === 'string' && url.indexOf('/shop/prints/') === 0 && url.split('/').length >= 5 && (!state || !state.lireaPdp)) {
      openPDP(url, false);
    }
    return origPushState.apply(history, arguments);
  };

  window.addEventListener('popstate', function () {
    if (window.location.pathname.indexOf('/shop/prints/') === 0 && window.location.pathname.split('/').length >= 5) {
      openPDP(window.location.pathname, false);
    } else {
      closePDP();
    }
  });

  if (window.location.pathname.indexOf('/shop/prints/') === 0 && window.location.pathname.split('/').length >= 5) {
    openPDP(window.location.pathname, false);
  }
})();
