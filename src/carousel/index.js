import { ThreeDBookCarousel } from '../components/ThreeDCarousel.js';

export function init3DBookCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  // Curated High-Resolution Boutique Books (7 Premier Editions)
  const curatedBooks = [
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
      id: 'bestseller-78',
      title: 'The Art of War',
      author: 'Sun Tzu',
      tier: 'free',
      tierLabel: 'Ancient Strategy',
      coverUrl: 'covers/book-free-9.jpg',
      fallbackCoverUrl: 'covers/book-free-9.jpg',
      description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
    }
  ];

  // Initialize Exact Framer 3D Component
  const carousel = new ThreeDBookCarousel(container, {
    books: curatedBooks,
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
    onSelectBook: (book) => {
      if (book && typeof window.openBookInReader === 'function') {
        window.openBookInReader(book.id);
      }
    }
  });

  // Keyboard navigation when focused
  container.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') carousel.prev();
    if (ev.key === 'ArrowRight') carousel.next();
  });

  // Expose on window for debugging & tests
  window.__lirea3DCarousel = carousel;
}
