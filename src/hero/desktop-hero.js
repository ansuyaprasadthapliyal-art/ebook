/**
 * Liréa Books — Desktop 16:9 Hero Showcase Engine
 * Character Animation (translate bottom-left) + Scatter-to-Assemble Kinetic Typography
 */

import { initHeroCanvas } from '../components/heroCanvas.js';

export function initDesktopHero() {
  const heroSection = document.getElementById('lirea-desktop-hero-16-9');
  if (!heroSection) return;

  // Initialize Canvas Artwork with Character + Tablet + Shimmer Animation
  initHeroCanvas();

  // Staggered Character Scatter-to-Assemble Animation
  const headline = document.getElementById('lirea-hero-headline');
  if (headline && !headline.dataset.scatterInitialized) {
    headline.dataset.scatterInitialized = 'true';

    const words = headline.querySelectorAll('.lirea-word');
    let charCounter = 0;
    const charItems = [];

    words.forEach(wordEl => {
      const text = wordEl.textContent.trim();
      wordEl.innerHTML = '';

      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const span = document.createElement('span');
        span.className = 'scatter-char';
        span.textContent = char;
        wordEl.appendChild(span);

        // Required parameters:
        // x: random(-150, 150)
        // y: random(-150, 150)
        // rotation: random(-45, 45)
        // opacity: 0
        const rx = Math.floor(Math.random() * 301) - 150;
        const ry = Math.floor(Math.random() * 301) - 150;
        const rRot = Math.floor(Math.random() * 91) - 45;

        charItems.push({
          el: span,
          index: charCounter,
          rx,
          ry,
          rRot
        });
        charCounter++;
      }
    });

    // Trigger animation when authenticated and section is visible (Editorial Breath: 0.95s cadence)
    const runScatterAnimation = () => {
      if (window.gsap) {
        charItems.forEach(item => {
          window.gsap.fromTo(
            item.el,
            {
              x: item.rx,
              y: item.ry,
              rotation: item.rRot,
              opacity: 0
            },
            {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 1.4,
              delay: item.index * 0.025 + 0.95,
              ease: 'power3.out'
            }
          );
        });
      } else {
        // Fallback using native Web Animations API
        charItems.forEach(item => {
          item.el.animate(
            [
              {
                transform: `translate(${item.rx}px, ${item.ry}px) rotate(${item.rRot}deg)`,
                opacity: 0
              },
              {
                transform: 'translate(0px, 0px) rotate(0deg)',
                opacity: 1
              }
            ],
            {
              duration: 1400,
              delay: item.index * 25 + 950,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards'
            }
          );
        });
      }
    };

    // If main site is active, start immediately; otherwise wait for authentication event
    if (document.documentElement.classList.contains('unauthenticated')) {
      const observer = new MutationObserver(() => {
        if (!document.documentElement.classList.contains('unauthenticated')) {
          observer.disconnect();
          setTimeout(runScatterAnimation, 150);
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    } else {
      setTimeout(runScatterAnimation, 200);
    }
  }

  // Hook up the interactive search form
  const searchForm = document.getElementById('lirea-hero-search-form');
  const searchInput = document.getElementById('lirea-hero-search-input');

  const executeSearch = () => {
    const query = searchInput ? searchInput.value.trim() : '';
    const mainSearchInput = document.getElementById('library-search');

    if (mainSearchInput) {
      mainSearchInput.value = query;
      mainSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      mainSearchInput.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Scroll smoothly to book grid
    const targetGrid = document.getElementById('library-book-grid') || 
                       document.getElementById('ph-catalog-section') ||
                       document.querySelector('.ph-author-strip');

    if (targetGrid) {
      targetGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.__lireaHeroSearchSubmit = executeSearch;

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeSearch();
    });
  }

  // Real-time keystroke propagation
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const mainSearchInput = document.getElementById('library-search');
      if (mainSearchInput) {
        mainSearchInput.value = searchInput.value;
        mainSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  }

  // Interactive Format Switcher Pills
  const formatPills = heroSection.querySelectorAll('.lirea-format-pill');
  formatPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      formatPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const format = pill.dataset.format;
      const mainSearchInput = document.getElementById('library-search');

      if (format === 'all') {
        if (mainSearchInput) {
          mainSearchInput.value = '';
          mainSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (typeof window.switchNavMode === 'function') window.switchNavMode('home');
      } else if (format === 'ebooks') {
        if (typeof window.switchNavMode === 'function') window.switchNavMode('paid');
      } else if (format === 'manga') {
        if (mainSearchInput) {
          mainSearchInput.value = 'manga';
          mainSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const targetGrid = document.getElementById('library-book-grid') || 
                           document.getElementById('ph-catalog-section');
        if (targetGrid) targetGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (format === 'growth') {
        if (mainSearchInput) {
          mainSearchInput.value = 'habits';
          mainSearchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        const targetGrid = document.getElementById('library-book-grid') || 
                           document.getElementById('ph-catalog-section');
        if (targetGrid) targetGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (format === 'free') {
        if (typeof window.switchNavMode === 'function') window.switchNavMode('free');
      }
    });
  });

  // Floating Navbar Frosted Glass Transition on Scroll
  const navbar = document.querySelector('.ph-navbar');
  if (navbar && !window.__lireaNavbarScrollBound) {
    window.__lireaNavbarScrollBound = true;
    const handleNavScroll = () => {
      if (window.scrollY > 40) {
        navbar.classList.add('ph-navbar-scrolled');
      } else {
        navbar.classList.remove('ph-navbar-scrolled');
      }
    };
    window.addEventListener('scroll', handleNavScroll, { passive: true });
    handleNavScroll();
  }
}
