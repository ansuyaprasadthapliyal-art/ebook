import { ThreeDBookCarousel } from '../components/ThreeDCarousel.js';

export function init3DBookCarousel() {
  const container = document.getElementById('lirea-3d-carousel-stage');
  if (!container) return;

  const showcaseBooks = [
    {
      id: 'book-focus-architecture',
      title: 'The Attention Advantage',
      author: 'Shivam Thapliyal',
      tier: 'author_special',
      tierLabel: 'Author Premier Edition',
      coverUrl: 'covers/book-focus-architecture.jpg?v=prev2',
      description: 'The definitive neuro-architectural guide to sustained focus, dopamine equilibrium, and elite cognitive performance.'
    },
    {
      id: 'book-free-1',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      tier: 'free',
      tierLabel: 'Classic Edition',
      coverUrl: 'covers/the-great-gatsby.jpg',
      description: 'A lavish portrait of the Jazz Age, obsessed love, and the elusive nature of the American Dream.'
    },
    {
      id: 'book-paid-1',
      title: 'Think and Grow Rich',
      author: 'Napoleon Hill',
      tier: 'paid',
      tierLabel: 'Collector Edition',
      coverUrl: 'covers/think-and-grow-rich.jpg',
      description: 'The landmark philosophy of individual achievement and wealth consciousness synthesized from 500 titans of industry.'
    },
    {
      id: 'pg-19033',
      title: "Alice's Adventures in Wonderland",
      author: 'Lewis Carroll',
      tier: 'free',
      tierLabel: 'Illustrated Edition',
      coverUrl: 'covers/alice-in-wonderland.svg',
      description: 'A masterpiece of literary nonsense and whimsical adventures down the rabbit hole with John Tenniel illustrations.'
    },
    {
      id: 'pg-48320',
      title: 'The Adventures of Sherlock Holmes',
      author: 'Arthur Conan Doyle',
      tier: 'free',
      tierLabel: 'Baker Street Edition',
      coverUrl: 'covers/sherlock-holmes.svg',
      description: 'Twelve quintessential investigations featuring the world’s most celebrated consulting detective.'
    },
    {
      id: 'book-free-7',
      title: 'The Art of War',
      author: 'Sun Tzu',
      tier: 'free',
      tierLabel: 'Ancient Strategy',
      coverUrl: 'covers/art-of-war.svg',
      description: 'Timeless military treatise on strategy, psychology, tactics, and triumph without physical confrontation.'
    },
    {
      id: 'book-free-3',
      title: 'Frankenstein',
      author: 'Mary Shelley',
      tier: 'free',
      tierLabel: 'Gothic Classic',
      coverUrl: 'covers/frankenstein.svg',
      description: 'The pioneering science-fiction myth of ambition, forbidden creation, and the tragic search for humanity.'
    },
    {
      id: 'book-free-4',
      title: 'Dracula',
      author: 'Bram Stoker',
      tier: 'free',
      tierLabel: 'Dark Romance',
      coverUrl: 'covers/dracula.svg',
      description: 'The iconic Gothic epistolary tale of Count Dracula and the battle for innocence in Victorian England.'
    },
    {
      id: 'book-free-2',
      title: 'Beyond Good and Evil',
      author: 'Friedrich Nietzsche',
      tier: 'free',
      tierLabel: 'Philosophy',
      coverUrl: 'covers/beyond-good-and-evil.svg',
      description: 'A radical dismantling of traditional morality, exploring the will to power and the philosopher of the future.'
    },
    {
      id: 'pg-120',
      title: 'Treasure Island',
      author: 'Robert Louis Stevenson',
      tier: 'free',
      tierLabel: 'Adventure',
      coverUrl: 'covers/treasure-island.svg',
      description: 'The quintessential pirate adventure of buried gold, mutiny on the high seas, and Long John Silver.'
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
    dotsContainer.innerHTML = showcaseBooks.map((_, i) => `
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

  const carousel = new ThreeDBookCarousel(container, {
    books: showcaseBooks,
    radius: 7.2,
    angleStep: 0.35,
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

  // Keyboard navigation when hovering
  container.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') carousel.prev();
    if (ev.key === 'ArrowRight') carousel.next();
  });

  // Initialize UI with first book
  updateActiveUI(showcaseBooks[0], 0);

  // Expose on window for debugging & tests
  window.__lirea3DCarousel = carousel;
}
