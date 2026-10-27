import { ThreeDBookCarousel } from '../components/ThreeDCarousel.js';

export function init3DBookCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  // Exact 9 Framer 3D Carousel Books & Textures
  const framerBooks = [
    {
      id: 'book-focus-architecture',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      tier: 'author_special',
      tierLabel: 'Author Premier Edition',
      coverUrl: 'covers/framer_books/book_1.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/Jod7SbnRBog9AgNjV8WNN2GdtiM.jpg?width=736&height=1104',
      description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance.'
    },
    {
      id: 'book-free-1',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      tier: 'free',
      tierLabel: 'Classic Edition',
      coverUrl: 'covers/framer_books/book_2.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/2VWXLw3u1wifDCSNwmRnFnE1GLE.jpg?width=736&height=1145',
      description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream.'
    },
    {
      id: 'book-paid-1',
      title: 'Think and Grow Rich',
      author: 'Napoleon Hill',
      tier: 'paid',
      tierLabel: 'Collector Edition',
      coverUrl: 'covers/framer_books/book_3.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/g9d0FETWVzoAJSCL3fcMCrQrI.jpg?width=735&height=1040',
      description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of industry.'
    },
    {
      id: 'pg-19033',
      title: "Alice's Adventures in Wonderland",
      author: 'Lewis Carroll',
      tier: 'free',
      tierLabel: 'Illustrated Edition',
      coverUrl: 'covers/framer_books/book_4.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/1GYyt97mhnJa5QhwCXZ8jP27xa8.jpg?width=736&height=1104',
      description: 'A masterpiece of literary nonsense and whimsical adventures down the rabbit hole with John Tenniel illustrations.'
    },
    {
      id: 'pg-48320',
      title: 'The Adventures of Sherlock Holmes',
      author: 'Arthur Conan Doyle',
      tier: 'free',
      tierLabel: 'Baker Street Edition',
      coverUrl: 'covers/framer_books/book_5.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/BbVZHIZMhkkimnACIFG0WuUkhY.jpg?width=736&height=1040',
      description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective.'
    },
    {
      id: 'book-free-7',
      title: 'The Art of War',
      author: 'Sun Tzu',
      tier: 'free',
      tierLabel: 'Ancient Strategy',
      coverUrl: 'covers/framer_books/book_6.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/yyvjQrERGRUOsrQJenSMmq5Ao.jpg?width=736&height=1104',
      description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
    },
    {
      id: 'book-free-3',
      title: 'Frankenstein',
      author: 'Mary Shelley',
      tier: 'free',
      tierLabel: 'Gothic Classic',
      coverUrl: 'covers/framer_books/book_7.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/prOg4r7Se5j8E6Fy3skP2cBBGDM.jpg?width=385&height=624',
      description: 'The pioneering science-fiction myth of ambition, forbidden creation, and the tragic search for humanity.'
    },
    {
      id: 'book-free-4',
      title: 'Dracula',
      author: 'Bram Stoker',
      tier: 'free',
      tierLabel: 'Dark Romance',
      coverUrl: 'covers/framer_books/book_8.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/MfltrVsoc8auCNdX8mLSHpxQ2A.jpg?width=736&height=1104',
      description: 'The iconic Gothic epistolary tale of Count Dracula and the battle for innocence in Victorian England.'
    },
    {
      id: 'book-free-2',
      title: 'Beyond Good and Evil',
      author: 'Friedrich Nietzsche',
      tier: 'free',
      tierLabel: 'Philosophy',
      coverUrl: 'covers/framer_books/book_9.jpg',
      fallbackCoverUrl: 'https://framerusercontent.com/images/Q2U5TWtMqpllADuPBAVBBbHhPk.jpg?width=736&height=1104',
      description: 'A radical dismantling of traditional morality, exploring the will to power and the philosopher of the future.'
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
