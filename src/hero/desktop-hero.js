/**
 * Liréa Books — Desktop 16:9 Hero Showcase Engine
 * Character Animation (translate bottom-left) + Scatter-to-Assemble Kinetic Typography
 */

export function initDesktopHero() {
  const heroSection = document.getElementById('lirea-desktop-hero-16-9');
  if (!heroSection) return;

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

    // Staggered Character Scatter-to-Assemble Animation (1.4s duration, 0.02s stagger)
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
              delay: item.index * 0.02 + 0.2,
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
              delay: item.index * 20 + 200,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'forwards'
            }
          );
        });
      }
    };

    setTimeout(runScatterAnimation, 100);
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
                       document.getElementById('ph-catalog-section');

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

  // Glassy CTA Login Button click handler
  const loginBtn = document.getElementById('ph-nav-login-btn');
  if (loginBtn) {
    loginBtn.addEventListener('click', () => {
      const topbarBtn = document.getElementById('google-topbar-btn');
      if (topbarBtn) {
        topbarBtn.click();
      } else {
        const authGate = document.getElementById('google-auth-gate');
        if (authGate) authGate.classList.add('active');
      }
    });
  }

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
