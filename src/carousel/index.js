import { initRotundaPlacard } from '../components/RotundaPlacard.js';
import { ThreeDBookCarousel } from '../components/ThreeDCarousel.js';

export function init3DBookCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  // Gracefully tear down any existing carousel instance to avoid duplicate WebGL loops & context loss
  if (window.__lirea3DCarousel && typeof window.__lirea3DCarousel.dispose === 'function') {
    window.__lirea3DCarousel.dispose();
    window.__lirea3DCarousel = null;
  }

  // Curated High-Resolution Boutique Books (20 Premier Editions)
  const curatedBooks = [
    {
      id: 'book-focus-architecture',
      slug: 'the-attention-advantage',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      tier: 'author_special',
      tierLabel: 'Author Premier Edition',
      coverUrl: '/covers/book-focus-architecture.jpg',
      fallbackCoverUrl: '/covers/book-focus-architecture.jpg',
      description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance.'
    },
    {
      id: 'bestseller-1',
      slug: 'the-great-gatsby',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      tier: 'paid',
      tierLabel: 'Classic Masterpiece',
      coverUrl: '/covers/book-paid-5.jpg',
      fallbackCoverUrl: '/covers/book-paid-5.jpg',
      description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream.'
    },
    {
      id: 'bestseller-30',
      slug: 'think-and-grow-rich',
      title: 'Think and Grow Rich',
      author: 'Napoleon Hill',
      tier: 'paid',
      tierLabel: 'Collector Edition',
      coverUrl: '/covers/book-paid-2.jpg',
      fallbackCoverUrl: '/covers/book-paid-2.jpg',
      description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of industry.'
    },
    {
      id: 'bestseller-155',
      slug: 'the-adventures-of-sherlock-holmes',
      title: 'The Adventures of Sherlock Holmes',
      author: 'Sir Arthur Conan Doyle',
      tier: 'paid',
      tierLabel: 'Baker Street Edition',
      coverUrl: '/covers/book-paid-6.jpg',
      fallbackCoverUrl: '/covers/book-paid-6.jpg',
      description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective.'
    },
    {
      id: 'bestseller-85',
      slug: 'siddhartha',
      title: 'Siddhartha',
      author: 'Hermann Hesse',
      tier: 'paid',
      tierLabel: 'Spiritual Classic',
      coverUrl: '/covers/book-paid-8.jpg',
      fallbackCoverUrl: '/covers/book-paid-8.jpg',
      description: 'An evocative journey through ancient India exploring enlightenment, detachment, and inner peace.'
    },
    {
      id: 'bestseller-47',
      slug: 'the-richest-man-in-babylon',
      title: 'The Richest Man in Babylon',
      author: 'George S. Clason',
      tier: 'paid',
      tierLabel: 'Timeless Wealth',
      coverUrl: '/covers/book-paid-4.jpg',
      fallbackCoverUrl: '/covers/book-paid-4.jpg',
      description: 'Ancient Babylonian financial parables providing timeless principles of acquiring, compounding, and safeguarding wealth.'
    },
    {
      id: 'bestseller-78',
      slug: 'the-art-of-war',
      title: 'The Art of War',
      author: 'Sun Tzu',
      tier: 'free',
      tierLabel: 'Ancient Strategy',
      coverUrl: '/covers/book-free-9.jpg',
      fallbackCoverUrl: '/covers/book-free-9.jpg',
      description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
    },
    {
      id: 'bestseller-76',
      slug: 'meditations',
      title: 'Meditations',
      author: 'Marcus Aurelius',
      tier: 'paid',
      tierLabel: 'Stoic Philosophy',
      coverUrl: '/covers/book-paid-15.jpg',
      fallbackCoverUrl: '/covers/book-paid-15.jpg',
      description: 'Intimate personal reflections of the Roman Emperor on virtue, duty, and tranquility amidst chaos.'
    },
    {
      id: 'bestseller-67',
      slug: 'the-time-machine',
      title: 'The Time Machine',
      author: 'H. G. Wells',
      tier: 'free',
      tierLabel: 'Sci-Fi Benchmark',
      coverUrl: '/covers/book-free-12.jpg',
      fallbackCoverUrl: '/covers/book-free-12.jpg',
      description: 'The pioneering journey into the distant year 802,701 AD exploring the evolution and fate of human civilization.'
    },
    {
      id: 'bestseller-103',
      slug: 'the-count-of-monte-cristo',
      title: 'The Count of Monte Cristo',
      author: 'Alexandre Dumas',
      tier: 'free',
      tierLabel: 'Epic Adventure',
      coverUrl: '/covers/book-free-24.jpg',
      fallbackCoverUrl: '/covers/book-free-24.jpg',
      description: 'The legendary epic of unjust imprisonment, escape from the Château d’If, and calculated retribution.'
    },
    {
      id: 'bestseller-297',
      slug: 'the-bhagavad-gita',
      title: 'The Bhagavad Gita',
      author: 'Edwin Arnold / Vyasa',
      tier: 'free',
      tierLabel: 'Sacred Philosophy',
      coverUrl: '/covers/book-free-68.jpg',
      fallbackCoverUrl: '/covers/book-free-68.jpg',
      description: 'The timeless spiritual dialogue on duty, dharma, devotion, and the nature of selfless action.'
    },
    {
      id: 'bestseller-48',
      slug: 'as-a-man-thinketh',
      title: 'As a Man Thinketh',
      author: 'James Allen',
      tier: 'paid',
      tierLabel: 'Mindset Masterpiece',
      coverUrl: '/covers/book-paid-3.jpg',
      fallbackCoverUrl: '/covers/book-paid-3.jpg',
      description: 'The inspirational guide to cultivating noble thoughts, personal mastery, and inner power.'
    },
    {
      id: 'bestseller-23',
      slug: 'frankenstein',
      title: 'Frankenstein',
      author: 'Mary Shelley',
      tier: 'free',
      tierLabel: 'Gothic Pioneer',
      coverUrl: '/covers/book-free-41.jpg',
      fallbackCoverUrl: '/covers/book-free-41.jpg',
      description: 'The groundbreaking myth of forbidden creation, hubris, and the search for belonging.'
    },
    {
      id: 'bestseller-24',
      slug: 'dracula',
      title: 'Dracula',
      author: 'Bram Stoker',
      tier: 'free',
      tierLabel: 'Gothic Classic',
      coverUrl: '/covers/book-free-110.jpg',
      fallbackCoverUrl: '/covers/book-free-110.jpg',
      description: 'The quintessential vampire epic of dark desire, suspense, and the battle between ancient evil and courage.'
    },
    {
      id: 'bestseller-283',
      slug: 'beyond-good-and-evil',
      title: 'Beyond Good and Evil',
      author: 'Friedrich Nietzsche',
      tier: 'free',
      tierLabel: 'Philosophy',
      coverUrl: '/covers/book-free-54.jpg',
      fallbackCoverUrl: '/covers/book-free-54.jpg',
      description: 'A provocative critique of traditional dogma and morality, exploring the will to power.'
    },
    {
      id: 'bestseller-22',
      slug: 'the-picture-of-dorian-gray',
      title: 'The Picture of Dorian Gray',
      author: 'Oscar Wilde',
      tier: 'free',
      tierLabel: 'Literary Gothic',
      coverUrl: '/covers/book-free-31.jpg',
      fallbackCoverUrl: '/covers/book-free-31.jpg',
      description: 'A dazzling, cautionary story of aesthetic obsession, moral decay, and eternal youth.'
    },
    {
      id: 'bestseller-117',
      slug: 'the-metamorphosis',
      title: 'The Metamorphosis',
      author: 'Franz Kafka',
      tier: 'free',
      tierLabel: 'Modernist Classic',
      coverUrl: '/covers/book-free-38.jpg',
      fallbackCoverUrl: '/covers/book-free-38.jpg',
      description: 'The haunting psychological narrative of Gregor Samsa’s surreal alienation and transformation.'
    },
    {
      id: 'bestseller-80',
      slug: 'the-prince',
      title: 'The Prince',
      author: 'Niccolò Machiavelli',
      tier: 'free',
      tierLabel: 'Political Realism',
      coverUrl: '/covers/book-free-144.jpg',
      fallbackCoverUrl: '/covers/book-free-144.jpg',
      description: 'The frank Renaissance masterwork on statecraft, pragmatism, and the acquisition of influence.'
    },
    {
      id: 'bestseller-18',
      slug: 'war-and-peace',
      title: 'War and Peace',
      author: 'Leo Tolstoy',
      tier: 'free',
      tierLabel: 'Monumental Epic',
      coverUrl: '/covers/book-free-58.jpg',
      fallbackCoverUrl: '/covers/book-free-58.jpg',
      description: 'A panoramic masterpiece intertwining the lives of five aristocratic families with Napoleon’s invasion of Russia.'
    },
    {
      id: 'bestseller-79',
      slug: 'the-republic',
      title: 'The Republic',
      author: 'Plato',
      tier: 'paid',
      tierLabel: 'Philosophical Monument',
      coverUrl: '/covers/bestseller-79.jpg',
      fallbackCoverUrl: '/covers/the-republic.jpg',
      description: 'The foundational cornerstone of Western political thought, justice, virtue, and the allegory of the cave.'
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
    offsetY: 0.35,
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
    onCenterChange: (book, idx) => {
      if (window.__lireaRotundaPlacard && typeof window.__lireaRotundaPlacard.updateBook === 'function') {
        window.__lireaRotundaPlacard.updateBook(book, idx);
      }
    },
    onSelectBook: (book) => {
      if (book && book.id) {
        if (typeof window.__lireaOpenSlideOverPDP === 'function') {
          window.__lireaOpenSlideOverPDP(book);
        } else {
          window.__lireaNavigatingToPdp = true;
          try {
            sessionStorage.setItem('lirea_pdp_preview', JSON.stringify({
              id: book.slug || book.id,
              canonicalId: book.id,
              title: book.title,
              author: book.author,
              cover: book.cover,
              category: book.category,
              price: book.price || (book.tier === 'free' ? 'FREE' : '₹149.00'),
              tier: book.tier || (book.price === 'FREE' ? 'free' : 'paid')
            }));
          } catch (_) {}
          const targetSlug = book.slug || book.id;
          window.location.href = `/book.html?id=${encodeURIComponent(targetSlug)}`;
        }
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

  // Mount Shutabug-style Rotunda Room Alcove Placard
  initRotundaPlacard(container);
  if (curatedBooks && curatedBooks.length > 0 && window.__lireaRotundaPlacard) {
    window.__lireaRotundaPlacard.updateBook(curatedBooks[0], 0);
  }

}
