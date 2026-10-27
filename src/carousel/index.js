import { ThreeDBookCarousel } from '../components/ThreeDCarousel.js';

export function init3DBookCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  // Curated High-Resolution Boutique Books & Covers
  const framerBooks = [
    {
      id: 'book-focus-architecture',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      tier: 'author_special',
      tierLabel: 'Author Premier Edition',
      coverUrl: 'covers/book-focus-architecture.jpg',
      fallbackCoverUrl: 'covers/book-focus-architecture.jpg',
      description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance.'
    },
    {
      id: 'bestseller-1',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      tier: 'paid',
      tierLabel: 'Classic Masterpiece',
      coverUrl: 'covers/book-paid-5.jpg',
      fallbackCoverUrl: 'covers/book-paid-5.jpg',
      description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream.'
    },
    {
      id: 'bestseller-30',
      title: 'Think and Grow Rich',
      author: 'Napoleon Hill',
      tier: 'paid',
      tierLabel: 'Collector Edition',
      coverUrl: 'covers/book-paid-2.jpg',
      fallbackCoverUrl: 'covers/book-paid-2.jpg',
      description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of industry.'
    },
    {
      id: 'bestseller-155',
      title: 'The Adventures of Sherlock Holmes',
      author: 'Sir Arthur Conan Doyle',
      tier: 'paid',
      tierLabel: 'Baker Street Edition',
      coverUrl: 'covers/book-paid-6.jpg',
      fallbackCoverUrl: 'covers/book-paid-6.jpg',
      description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective.'
    },
    {
      id: 'bestseller-85',
      title: 'Siddhartha',
      author: 'Hermann Hesse',
      tier: 'paid',
      tierLabel: 'Spiritual Classic',
      coverUrl: 'covers/book-paid-8.jpg',
      fallbackCoverUrl: 'covers/book-paid-8.jpg',
      description: 'An evocative journey through ancient India exploring enlightenment, detachment, and inner peace.'
    },
    {
      id: 'bestseller-47',
      title: 'The Richest Man in Babylon',
      author: 'George S. Clason',
      tier: 'paid',
      tierLabel: 'Timeless Wealth',
      coverUrl: 'covers/book-paid-4.jpg',
      fallbackCoverUrl: 'covers/book-paid-4.jpg',
      description: 'Ancient Babylonian financial parables providing timeless principles of acquiring, compounding, and safeguarding wealth.'
    },
    {
      id: 'bestseller-67',
      title: 'The Time Machine',
      author: 'H. G. Wells',
      tier: 'free',
      tierLabel: 'Sci-Fi Benchmark',
      coverUrl: 'covers/book-free-12.jpg',
      fallbackCoverUrl: 'covers/book-free-12.jpg',
      description: 'The pioneering journey into the distant year 802,701 AD exploring the evolution and fate of human civilization.'
    },
    {
      id: 'bestseller-103',
      title: 'The Count of Monte Cristo',
      author: 'Alexandre Dumas',
      tier: 'free',
      tierLabel: 'Epic Adventure',
      coverUrl: 'covers/book-free-24.jpg',
      fallbackCoverUrl: 'covers/book-free-24.jpg',
      description: 'The legendary epic of unjust imprisonment, escape from the Château d’If, and calculated retribution.'
    },
    {
      id: 'bestseller-78',
      title: 'The Art of War',
      author: 'Sun Tzu',
      tier: 'free',
      tierLabel: 'Ancient Strategy',
      coverUrl: 'covers/book-free-9.jpg',
      fallbackCoverUrl: 'covers/book-free-9.jpg',
      description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
    },
    {
      id: 'bestseller-297',
      title: 'The Bhagavad Gita',
      author: 'Edwin Arnold / Vyasa',
      tier: 'free',
      tierLabel: 'Sacred Philosophy',
      coverUrl: 'covers/book-free-68.jpg',
      fallbackCoverUrl: 'covers/book-free-68.jpg',
      description: 'The timeless spiritual dialogue on duty, dharma, devotion, and the nature of selfless action.'
    }
  ];

  const titleEl = document.getElementById('lirea-3d-active-title');
  const authorEl = document.getElementById('lirea-3d-active-author');
  const descEl = document.getElementById('lirea-3d-active-desc');
  const badgeEl = document.getElementById('lirea-3d-active-badge');
  const readBtn = document.getElementById('lirea-3d-carousel-read-btn');
  const prevBtn = document.getElementById('lirea-3d-carousel-prev');
  const nextBtn = document.getElementById('lirea-3d-carousel-next');
  const dotsContainer = document.getElementById('lirea-3d-carousel-dots');

  // Build dots indicators
  if (dotsContainer) {
    dotsContainer.innerHTML = framerBooks.map((_, i) => `
      <button type="button" class="lirea-3d-dot ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="Go to book ${i + 1}"></button>
    `).join('');

    dotsContainer.querySelectorAll('.lirea-3d-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.getAttribute('data-idx')) || 0;
        if (carousel) carousel.goToIndex(idx);
      });
    });
  }

  function updateActiveUI(book, index) {
    if (!book) return;
    if (titleEl) titleEl.textContent = book.title;
    if (authorEl) authorEl.textContent = `by ${book.author}`;
    if (descEl) descEl.textContent = book.description;
    if (badgeEl) {
      badgeEl.textContent = book.tierLabel;
      badgeEl.className = `lirea-3d-badge ${book.tier === 'paid' ? 'paid' : (book.tier === 'author_special' ? 'author' : 'free')}`;
    }
    if (readBtn) {
      readBtn.onclick = () => {
        if (typeof window.openBookInReader === 'function') {
          window.openBookInReader(book.id);
        }
      };
    }

    if (dotsContainer) {
      dotsContainer.querySelectorAll('.lirea-3d-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }
  }

  // Exact Framer 3D Component Options
  const carousel = new ThreeDBookCarousel(container, {
    books: framerBooks,
    bookWidth: 4,
    bookHeight: 6,
    thickness: 0.4,
    gap: 3.7,
    curve: 0.6,
    baseRotation: 59,
    offsetY: 0,
    cameraZ: 13.5,
    fov: 50,
    tiltAngle: 2,
    dragSpeed: 1.6,
    momentum: 0.92,
    autoplaySpeed: 0.55,
    snapToCenter: true,
    lightIntensity: 1.2,
    shadowOpacity: 0.65,
    sheen: 0.55,
    onCenterChange: (book, index) => {
      updateActiveUI(book, index);
    },
    onSelectBook: (book) => {
      if (typeof window.openBookInReader === 'function') {
        window.openBookInReader(book.id);
      }
    }
  });

  // Connect chevron buttons
  if (prevBtn) {
    prevBtn.addEventListener('click', () => carousel.prev());
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => carousel.next());
  }

  // Keyboard navigation when focused
  container.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') carousel.prev();
    if (ev.key === 'ArrowRight') carousel.next();
  });

  // Initialize UI with first book
  updateActiveUI(framerBooks[0], 0);

  // Expose on window for debugging & tests
  window.__lirea3DCarousel = carousel;
}
