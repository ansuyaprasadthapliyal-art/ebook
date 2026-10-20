/**
 * Blocksy Book Store Interactive Engine
 * Handles Cart, Single Product View, Urgency Timer, and Bestseller Filtering
 */

export function initBlocksyStore() {
  if (typeof document === 'undefined') return;

  // Cart State
  let cartItems = [
    {
      id: 'astral-journey',
      title: 'Astral Journey',
      cover: 'covers/blocksy-astral-journey.png',
      edition: 'Hardcover Edition',
      price: 28.0,
      qty: 1
    }
  ];

  const FREE_SHIPPING_THRESHOLD = 50.0;
  const SHIPPING_COST = 5.0;

  // 1. Urgency Countdown Timer (10 minutes)
  let timerSeconds = 9 * 60 + 57;
  const timerEl = document.getElementById('cart-urgency-timer');
  if (timerEl) {
    setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        const mins = Math.floor(timerSeconds / 60);
        const secs = timerSeconds % 60;
        timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
    }, 1000);
  }

  // 2. Cart Drawer / Modal Elements
  const cartModal = document.getElementById('blocksy-cart-modal');
  const closeCartBtn = document.getElementById('close-cart-modal-btn');
  const topbarCartBtn = document.getElementById('topbar-cart-btn');
  const cartBadgeCount = document.getElementById('cart-badge-count');
  const topbarCartPrice = document.getElementById('topbar-cart-price');
  const cartTbody = document.getElementById('blocksy-cart-tbody');
  const cartTotalsSub = document.getElementById('cart-totals-sub');
  const cartTotalsGrand = document.getElementById('cart-totals-grand');

  function updateCartUI() {
    const totalItems = cartItems.reduce((acc, item) => acc + item.qty, 0);
    const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    const grandTotal = subtotal > 0 ? (subtotal >= FREE_SHIPPING_THRESHOLD ? subtotal : subtotal + SHIPPING_COST) : 0;

    if (cartBadgeCount) {
      cartBadgeCount.textContent = totalItems;
      cartBadgeCount.style.display = totalItems > 0 ? 'flex' : 'none';
    }

    if (topbarCartPrice) {
      topbarCartPrice.textContent = `$${subtotal.toFixed(2)}`;
    }

    if (cartTotalsSub) {
      cartTotalsSub.textContent = `$${subtotal.toFixed(2)}`;
    }

    if (cartTotalsGrand) {
      cartTotalsGrand.textContent = `$${grandTotal.toFixed(2)}`;
    }

    // Free shipping progress
    const progressFill = document.querySelector('.blocksy-cart-progress-fill');
    const progressLabel = document.querySelector('.blocksy-cart-progress-label');
    if (progressFill && progressLabel) {
      const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
      const percent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
      progressFill.style.width = `${percent}%`;

      if (remaining > 0) {
        progressLabel.innerHTML = `Add <strong>$${remaining.toFixed(2)}</strong> more to get free shipping!`;
      } else {
        progressLabel.innerHTML = `🎉 <strong>Congratulations!</strong> You unlocked FREE shipping!`;
      }
    }

    // Render cart table items
    if (cartTbody) {
      if (cartItems.length === 0) {
        cartTbody.innerHTML = `
          <tr>
            <td colspan="5" style="text-align:center; padding:32px; color:#6b7280;">
              Your cart is currently empty.
            </td>
          </tr>
        `;
      } else {
        cartTbody.innerHTML = cartItems
          .map(
            (item, idx) => `
          <tr>
            <td>
              <div class="blocksy-cart-item-row">
                <img src="${item.cover}" alt="${item.title}" class="blocksy-cart-item-thumb">
                <div>
                  <strong style="color:#111827; font-size:14px;">${item.title}</strong>
                  <div style="font-size:12px; color:#6b7280;">${item.edition}</div>
                </div>
              </div>
            </td>
            <td style="font-weight:700;">$${item.price.toFixed(2)}</td>
            <td>
              <div class="blocksy-qty-picker">
                <button type="button" class="blocksy-qty-btn cart-qty-minus" data-idx="${idx}">-</button>
                <input type="text" class="blocksy-qty-input" value="${item.qty}" readonly>
                <button type="button" class="blocksy-qty-btn cart-qty-plus" data-idx="${idx}">+</button>
              </div>
            </td>
            <td style="font-weight:800; color:#111827;">$${(item.price * item.qty).toFixed(2)}</td>
            <td>
              <button type="button" class="cart-remove-item-btn" data-idx="${idx}" style="background:transparent; border:none; cursor:pointer; color:#9ca3af; font-size:16px;">✕</button>
            </td>
          </tr>
        `
          )
          .join('');

        // Wire quantity and remove handlers
        cartTbody.querySelectorAll('.cart-qty-minus').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.dataset.idx, 10);
            if (cartItems[idx].qty > 1) {
              cartItems[idx].qty--;
            } else {
              cartItems.splice(idx, 1);
            }
            updateCartUI();
          });
        });

        cartTbody.querySelectorAll('.cart-qty-plus').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.dataset.idx, 10);
            cartItems[idx].qty++;
            updateCartUI();
          });
        });

        cartTbody.querySelectorAll('.cart-remove-item-btn').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.dataset.idx, 10);
            cartItems.splice(idx, 1);
            updateCartUI();
          });
        });
      }
    }
  }

  // Open & Close Cart Modal
  if (topbarCartBtn && cartModal) {
    topbarCartBtn.addEventListener('click', () => {
      cartModal.classList.add('open');
      cartModal.setAttribute('aria-hidden', 'false');
    });
  }

  if (closeCartBtn && cartModal) {
    closeCartBtn.addEventListener('click', () => {
      cartModal.classList.remove('open');
      cartModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (cartModal) {
    cartModal.addEventListener('click', (e) => {
      if (e.target === cartModal) {
        cartModal.classList.remove('open');
        cartModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // 3. Single Product Modal / Quick View
  const productModal = document.getElementById('blocksy-product-modal');
  const closeProductBtn = document.getElementById('close-product-modal-btn');
  const productModalTitle = document.getElementById('product-modal-title');
  const productModalPrice = document.getElementById('product-modal-price');
  const productModalImg = document.getElementById('product-modal-img');
  const productModalCrumb = document.getElementById('product-modal-crumb');
  const productQtyInput = document.getElementById('product-qty-input');
  const productQtyMinus = document.getElementById('product-qty-minus');
  const productQtyPlus = document.getElementById('product-qty-plus');
  const productAddCartBtn = document.getElementById('product-add-to-cart-btn');

  let activeProduct = {
    title: 'Astral Journey',
    price: 28.0,
    cover: 'covers/blocksy-astral-journey-large.png',
    cat: 'Fantasy'
  };

  const bookDataCatalog = {
    'anxiety-unmasked': {
      title: 'Anxiety Unmasked',
      price: 14.0,
      cover: 'covers/blocksy-anxiety-unmasked.png',
      cat: 'Psychology',
      desc: 'A groundbreaking perspective on mental clarity, cognitive endurance, and dispelling inner overwhelm with scientific precision.'
    },
    'astral-journey': {
      title: 'Astral Journey',
      price: 28.0,
      cover: 'covers/blocksy-astral-journey-large.png',
      cat: 'Fantasy',
      desc: 'Astral Journey plunges the reader into an evocative exploration of realms beyond the physical senses. A pinnacle of modern imaginative fiction.'
    },
    'autumn-journey': {
      title: 'Autumn Journey',
      price: 16.0,
      cover: 'covers/blocksy-autumn-journey.png',
      cat: 'Romance',
      desc: 'A tender, emotionally resonant tale of enduring romance set against the vivid, shifting canvas of autumnal landscapes.'
    },
    'italian-cuisines': {
      title: 'Best Italian Cuisines',
      price: 22.0,
      cover: 'covers/blocksy-italian-cuisines.png',
      cat: 'Cooking',
      desc: 'Authentic regional recipes, time-honored pasta-making traditions, and the rich gastronomy of the Italian countryside.'
    },
    'catering-service': {
      title: 'Catering Service',
      price: 19.0,
      cover: 'covers/blocksy-catering-service.png',
      cat: 'Gastronomy',
      desc: 'The definitive blueprint for running exceptional banquets, fine dining hospitality, and curated celebratory culinary events.'
    },
    'delicious-food': {
      title: 'Delicious Food',
      price: 24.0,
      cover: 'covers/blocksy-delicious-food.png',
      cat: 'Cooking',
      desc: 'A celebration of bold flavors, nutrient-dense ingredients, and simple techniques to transform everyday meals into masterpieces.'
    },
    'discover': {
      title: 'Discover',
      price: 18.0,
      cover: 'covers/blocksy-discover.png',
      cat: 'Science',
      desc: 'An inspiring journey through astrophysics, evolutionary biology, and the frontier discoveries defining our place in the cosmos.'
    },
    'economic-opportunity': {
      title: 'Economic Opportunity',
      price: 25.0,
      cover: 'covers/blocksy-economic-opportunity.png',
      cat: 'Business',
      desc: 'An authoritative study on capital creation, market structures, and sovereign wealth building in an increasingly connected world.'
    }
  };

  function openProduct(slug) {
    const data = bookDataCatalog[slug] || bookDataCatalog['astral-journey'];
    activeProduct = data;

    if (productModalTitle) productModalTitle.textContent = data.title;
    if (productModalPrice) productModalPrice.textContent = `$${data.price.toFixed(2)}`;
    if (productModalImg) productModalImg.src = data.cover;
    if (productModalCrumb) productModalCrumb.textContent = `Home / ${data.cat} / ${data.title}`;
    const descEl = document.getElementById('product-modal-desc');
    if (descEl && data.desc) descEl.textContent = data.desc;

    if (productQtyInput) productQtyInput.value = '1';

    if (productModal) {
      productModal.classList.add('open');
      productModal.setAttribute('aria-hidden', 'false');
    }
  }

  // Close Product Modal
  if (closeProductBtn && productModal) {
    closeProductBtn.addEventListener('click', () => {
      productModal.classList.remove('open');
      productModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (productModal) {
    productModal.addEventListener('click', (e) => {
      if (e.target === productModal) {
        productModal.classList.remove('open');
        productModal.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // Product Qty Pickers
  if (productQtyMinus && productQtyInput) {
    productQtyMinus.addEventListener('click', () => {
      let val = parseInt(productQtyInput.value, 10) || 1;
      if (val > 1) productQtyInput.value = val - 1;
    });
  }

  if (productQtyPlus && productQtyInput) {
    productQtyPlus.addEventListener('click', () => {
      let val = parseInt(productQtyInput.value, 10) || 1;
      productQtyInput.value = val + 1;
    });
  }

  // Add to cart from Product Modal
  if (productAddCartBtn) {
    productAddCartBtn.addEventListener('click', () => {
      const qty = parseInt(productQtyInput?.value || '1', 10);
      const existing = cartItems.find((i) => i.title === activeProduct.title);
      if (existing) {
        existing.qty += qty;
      } else {
        cartItems.push({
          id: activeProduct.title.toLowerCase().replace(/\s+/g, '-'),
          title: activeProduct.title,
          cover: activeProduct.cover,
          edition: 'Collector Edition',
          price: activeProduct.price,
          qty
        });
      }
      updateCartUI();

      // Show brief button confirmation
      const originalText = productAddCartBtn.innerHTML;
      productAddCartBtn.innerHTML = `<span>✓ Added to Cart!</span>`;
      setTimeout(() => {
        productAddCartBtn.innerHTML = originalText;
        if (productModal) productModal.classList.remove('open');
        if (cartModal) cartModal.classList.add('open');
      }, 500);
    });
  }

  // Wire Quick View triggers & Book Card titles
  document.querySelectorAll('.quick-view-trigger').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slug = e.currentTarget.dataset.slug;
      openProduct(slug);
    });
  });

  document.querySelectorAll('.blocksy-card-title').forEach((title) => {
    title.addEventListener('click', (e) => {
      const card = e.currentTarget.closest('.blocksy-book-card');
      const slug = card?.dataset?.bookSlug;
      if (slug) openProduct(slug);
    });
  });

  // Wire "Add to Cart" buttons on book cards
  document.querySelectorAll('.blocksy-btn-add-cart').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const title = e.currentTarget.dataset.title;
      const price = parseFloat(e.currentTarget.dataset.price || '20.00');
      const card = e.currentTarget.closest('.blocksy-book-card');
      const cover = card?.querySelector('.blocksy-card-img')?.src || 'covers/blocksy-astral-journey.png';

      const existing = cartItems.find((i) => i.title === title);
      if (existing) {
        existing.qty++;
      } else {
        cartItems.push({
          id: title.toLowerCase().replace(/\s+/g, '-'),
          title,
          cover,
          edition: 'Standard Edition',
          price,
          qty: 1
        });
      }
      updateCartUI();

      // Flash button
      const oldHtml = btn.innerHTML;
      btn.innerHTML = `<span>✓ Added!</span>`;
      btn.style.background = '#059669';
      setTimeout(() => {
        btn.innerHTML = oldHtml;
        btn.style.background = '';
      }, 700);
    });
  });

  // 4. Bestseller Filter Tabs
  const filterTabs = document.querySelectorAll('.blocksy-filter-tab');
  const bookCards = document.querySelectorAll('.blocksy-book-card');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      filterTabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const category = tab.dataset.tab;

      bookCards.forEach((card) => {
        if (category === 'all') {
          card.style.display = 'flex';
        } else {
          const cardCat = (card.querySelector('.blocksy-card-cat')?.textContent || '').toLowerCase();
          if (
            (category === 'fiction' && (cardCat.includes('fantasy') || cardCat.includes('romance'))) ||
            (category === 'non-fiction' && (cardCat.includes('cooking') || cardCat.includes('gastronomy') || cardCat.includes('business'))) ||
            (category === 'science' && (cardCat.includes('science') || cardCat.includes('psychology'))) ||
            (category === 'biography' && cardCat.includes('business'))
          ) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        }
      });
    });
  });

  // 5. Category Capsules Click
  document.querySelectorAll('.blocksy-capsule-item').forEach((capsule) => {
    capsule.addEventListener('click', () => {
      document.querySelectorAll('.blocksy-capsule-item').forEach((c) => c.classList.remove('active'));
      capsule.classList.add('active');
      const bestsellersSection = document.querySelector('.blocksy-bestsellers-section');
      if (bestsellersSection) {
        bestsellersSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // Initialize UI
  updateCartUI();
  console.log('Blocksy Bookstore Engine initialized successfully.');
}
