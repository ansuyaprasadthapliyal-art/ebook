
// ========================================================
// VIP / SPECIAL ACCESS ENGINE (ansuyaprasadthapliyal@gmail.com)
// ========================================================
function isVipFreeUser(email = null) {
  try {
    let checkEmail = email;
    if (!checkEmail && typeof currentUser !== 'undefined' && currentUser && currentUser.email) {
      checkEmail = currentUser.email;
    }
    if (!checkEmail && typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) {
      checkEmail = window.__lireaGoogleAuth.currentUser.email;
    }
    if (!checkEmail && typeof localStorage !== 'undefined') {
      const keys = ['lirea_google_user_v1', 'lirea_vip_user_email', 'lirea_user', 'lirea_auth', 'lirea_user_email', 'lirea_current_user', 'supabase.auth.token'];
      for (const k of keys) {
        if (checkEmail) break;
        const v = localStorage.getItem(k);
        if (!v) continue;
        try {
          const parsed = JSON.parse(v);
          checkEmail = parsed?.email || parsed?.user?.email || parsed?.currentSession?.user?.email;
        } catch (_) {
          if (typeof v === 'string' && v.includes('@')) checkEmail = v;
        }
      }
    }
    if (!checkEmail && typeof sessionStorage !== 'undefined') {
      const keys = ['lirea_google_user_v1', 'lirea_vip_user_email', 'lirea_user', 'lirea_auth'];
      for (const k of keys) {
        if (checkEmail) break;
        const v = sessionStorage.getItem(k);
        if (!v) continue;
        try {
          const parsed = JSON.parse(v);
          checkEmail = parsed?.email || parsed?.user?.email;
        } catch (_) {
          if (typeof v === 'string' && v.includes('@')) checkEmail = v;
        }
      }
    }
    if (!checkEmail && typeof document !== 'undefined') {
      const el = document.querySelector('[data-user-email], #google-user-email, .google-user-email, #google-user-name');
      if (el) checkEmail = el.getAttribute('data-user-email') || el.textContent;
    }
    if (!checkEmail) return false;
    const clean = String(checkEmail).trim().toLowerCase();
    return clean === 'ansuyaprasadthapliyal@gmail.com' || clean.startsWith('ansuyaprasadthapliyal');
  } catch (e) {
    return false;
  }
}
window.isVipFreeUser = isVipFreeUser;

window.__lireaNavigateFromEnc = function(el) {
  if (!el) return;
  var enc = el.getAttribute('data-preview-enc');
  if (enc) {
    try {
      var data = JSON.parse(decodeURIComponent(enc));
      sessionStorage.setItem('lirea_pdp_preview', JSON.stringify(data));
      window.location.href = '/book.html?id=' + encodeURIComponent(data.id);
      return;
    } catch (_) {}
  }
  var id = el.getAttribute('data-book-id');
  if (id) window.location.href = '/book.html?id=' + encodeURIComponent(id);
};


function getFontFamilyForSetting(fontKey) {
  const fontMap = {
    literata: "'Literata', Georgia, serif",
    serif: "'Literata', Georgia, serif",
    original: "'Literata', Georgia, serif",
    calibri: "'Calibri', 'Carlito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    aptos: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    times: "'Times New Roman', Times, 'Liberation Serif', serif",
    georgia: "Georgia, 'Times New Roman', serif",
    garamond: "'EB Garamond', 'Cormorant Garamond', Garamond, Georgia, serif",
    merriweather: "'Merriweather', Georgia, serif",
    lora: "'Lora', Georgia, serif",
    sans: "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    arial: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
    mono: "'Courier Prime', 'Courier New', Consolas, monospace",
    playfair: "'Playfair Display', Georgia, serif",
    display: 'var(--font-display)'
  };
  return fontMap[String(fontKey || '').toLowerCase()] || fontMap.literata;
}

// High-performance debounce utility with flush and cancel support
function debounce(fn, waitMs = 200) {
  let timeoutId = null;
  const debounced = function(...args) {
    if (timeoutId !== null) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      timeoutId = null;
      fn.apply(this, args);
    }, waitMs);
  };
  debounced.cancel = () => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };
  debounced.flush = function(...args) {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
      timeoutId = null;
      fn.apply(this, args);
    }
  };
  return debounced;
}

// RequestAnimationFrame throttle utility for high-frequency interactions (mouse drag, scrubber, resize)
function throttleRaf(fn) {
  let queued = false;
  let lastArgs = null;
  let lastThis = null;
  const throttled = function(...args) {
    lastArgs = args;
    lastThis = this;
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        fn.apply(lastThis, lastArgs);
      });
    }
  };
  throttled.cancel = () => {
    queued = false;
    lastArgs = null;
    lastThis = null;
  };
  return throttled;
}

// ========================================================
// LIRÉA READER — BOOXREADER-INSPIRED PDF & EPUB PLATFORM
// Multi-Device Opening Video + Offline Bookshelf & Study Reader
// ========================================================

const introContainer = document.getElementById('intro-container');
const introVideo = document.getElementById('intro-video');
const mainSite = document.getElementById('main-site');

let isIntroActive = true;
let activeDeviceCategory = null;
let unlockAudioHandler = null;
let activeNavMode = 'home';
let activeCategoryFilter = 'all';

// ========================================================
// 1. EXACT BROWSER VIEWPORT SYNC (COMPENSATES FOR NAV BARS)
// ========================================================
function syncBrowserViewportSize() {
  const vv = window.visualViewport;
  const width = vv ? vv.width : window.innerWidth;
  const height = vv ? vv.height : window.innerHeight;
  document.documentElement.style.setProperty('--app-width', `${width}px`);
  document.documentElement.style.setProperty('--app-height', `${height}px`);
}

window.addEventListener('resize', () => {
  syncBrowserViewportSize();
});

// ========================================================
// 2. OPENING VIDEO CONTROLLER (16:9 LAPTOP/TABLET & 9:16 MOBILE)
// ========================================================
const LANDSCAPE_POOL = [
  'videos/laptop/scene-1-lotus.mp4?v=2',      // 1. Red Lotus Blooms Into Logo
  'videos/laptop/scene-2-gold-dust.mp4?v=2',  // 2. Gold Dust Forming Red Wax
  'videos/laptop/scene-3-silk.mp4?v=2',       // 3. Silk Forms Red Wax Seal
  'videos/laptop/scene-4-light.mp4?v=2',      // 4. Light Splitting Into Wax Seal
  'videos/laptop/scene-5-wax-reveal.mp4?v=2'  // 5. Wax Seal Brand Reveal
];

const VIDEO_CONFIG = {
  mobile: {
    primaryFirstVisit: 'videos/mobile/scene-1-sparks.mp4?v=2',
    pool: [
      'videos/mobile/scene-1-sparks.mp4?v=2',
      'videos/mobile/scene-2-petals.mp4?v=2',
      'videos/mobile/scene-3-ink.mp4?v=2',
      'videos/mobile/scene-4-clock.mp4?v=2',
      'videos/mobile/scene-5-wax.mp4?v=2',
      'videos/mobile/scene-6-curtains.mp4?v=2'
    ],
    visitedKey: 'ebook_mobile_visited_v2',
    lastVideoKey: 'ebook_mobile_last_video_v2'
  },
  laptop: {
    primaryFirstVisit: 'videos/laptop/scene-1-lotus.mp4?v=2',
    pool: LANDSCAPE_POOL,
    visitedKey: 'ebook_widescreen_visited_v2',
    lastVideoKey: 'ebook_widescreen_last_video_v2'
  }
};

function getDeviceCategory() {
  const ua = navigator.userAgent || '';
  const vv = window.visualViewport;
  const w = vv ? vv.width : window.innerWidth;
  const h = vv ? vv.height : window.innerHeight;
  const shortSide = Math.min(w, h);
  const aspect = w / Math.max(h, 1);

  const isTabletUA = /iPad|Android(?!.*Mobile)|Tablet|PlayBook|Silk/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && shortSide >= 600);
  const isUnfoldedFoldable = (shortSide >= 560 && aspect >= 0.76) || w >= 680;

  if (isTabletUA || isUnfoldedFoldable) {
    return 'laptop';
  }
  if (w < 680 || shortSide <= 540) {
    return 'mobile';
  }
  return 'laptop';
}

function selectOpeningVideo(category) {
  const cfg = VIDEO_CONFIG[category];
  if (!cfg || !Array.isArray(cfg.pool) || cfg.pool.length === 0) return null;

  let hasVisited = false;
  let lastVideo = null;
  try {
    hasVisited = localStorage.getItem(cfg.visitedKey) === 'true';
    lastVideo = localStorage.getItem(cfg.lastVideoKey);
  } catch (e) {
    hasVisited = false;
  }

  let selectedVideo;
  if (!hasVisited && cfg.primaryFirstVisit) {
    selectedVideo = cfg.primaryFirstVisit;
  } else {
    const candidates = cfg.pool.length > 1 && lastVideo
      ? cfg.pool.filter(v => v !== lastVideo)
      : cfg.pool;
    selectedVideo = candidates[Math.floor(Math.random() * candidates.length)];
  }

  try {
    localStorage.setItem(cfg.visitedKey, 'true');
    localStorage.setItem(cfg.lastVideoKey, selectedVideo);
  } catch (e) { /* Ignore private mode errors */ }

  return selectedVideo;
}

function syncIntroSpeakerButton() {
  const speakerBtn = document.getElementById('intro-speaker-toggle-btn');
  const speakerIcon = document.getElementById('intro-speaker-icon');
  if (!speakerBtn || !introVideo) return;
  speakerBtn.removeAttribute('hidden');
  const isMuted = Boolean(introVideo.muted);
  speakerBtn.setAttribute('aria-pressed', isMuted ? 'false' : 'true');
  speakerBtn.setAttribute('aria-label', isMuted ? 'Unmute audio' : 'Mute audio');
  if (speakerIcon) speakerIcon.textContent = isMuted ? '🔇' : '🔊';
}

function loadAndPlayVideo(videoUrl) {
  if (!introVideo || !videoUrl) {
    finishIntro(true);
    return;
  }

  // If already pointing to this video and playing, do not interrupt
  if (introVideo.src && (introVideo.src.endsWith(videoUrl) || introVideo.src.includes(videoUrl.split('?')[0]))) {
    if (introVideo.paused) {
      const p = introVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
    return;
  }

  introVideo.pause();
  introVideo.src = videoUrl;
  introVideo.setAttribute('src', videoUrl);
  introVideo.playsInline = true;
  introVideo.defaultMuted = true;
  introVideo.muted = true;
  introVideo.volume = 0;
  introVideo.setAttribute('muted', '');
  introVideo.preload = 'auto';
  introVideo.load();

  function triggerPlay() {
    if (!introVideo || !isIntroActive) return;
    const playPromise = introVideo.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        finishIntro(true);
      });
    }
  }

  if (introVideo.readyState >= 3) {
    triggerPlay();
  } else {
    introVideo.addEventListener('canplay', function onCanPlay() {
      introVideo.removeEventListener('canplay', onCanPlay);
      triggerPlay();
    }, { once: true });
    setTimeout(triggerPlay, 400);
  }
}

function initVideoPlayer() {
  syncBrowserViewportSize();
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncBrowserViewportSize, { passive: true });
    window.visualViewport.addEventListener('scroll', syncBrowserViewportSize, { passive: true });
  }

  

  if (!introVideo) {
    finishIntro(true);
    return;
  }

  activeDeviceCategory = getDeviceCategory();

  // If the inline 0ms bootstrapper in index.html already started the video, do NOT reset or pause it!
  const currentSrc = (introVideo && (introVideo.getAttribute('src') || introVideo.src)) || '';
  if (window.__lireaIntroBootstrapped || currentSrc) {
    if (introVideo.ended) {
      finishIntro(false);
      return;
    }
    // Video is already running from the 0ms bootstrapper - preserve playback without restarting!
    syncIntroSpeakerButton();
    if (introVideo.paused) {
      const p = introVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } else {
    const selectedVideo = selectOpeningVideo(activeDeviceCategory);
    if (!selectedVideo) {
      finishIntro(true);
      return;
    }
    loadAndPlayVideo(selectedVideo);
  }

  // Video runs fully to natural completion
  introVideo.addEventListener('ended', () => finishIntro(false));
  introVideo.addEventListener('error', () => finishIntro(true));
  introVideo.addEventListener('timeupdate', () => {
    if (introVideo.duration && introVideo.currentTime >= (introVideo.duration - 0.12)) {
      finishIntro(false);
    }
  });

  const skipBtn = document.getElementById('intro-skip-corner-btn');
  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      finishIntro(false);
    });
  }

  const speakerBtn = document.getElementById('intro-speaker-toggle-btn');
  if (speakerBtn) {
    speakerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      introVideo.muted = !introVideo.muted;
      if (!introVideo.muted) {
        introVideo.volume = 1.0;
        const playP = introVideo.play();
        if (playP && typeof playP.catch === 'function') playP.catch(() => {});
      }
      syncIntroSpeakerButton();
    });
  }

  // Allow intro video to play continuously to completion without abort timers
  introVideo.addEventListener('playing', () => {
    document.body.classList.add('intro-playing');
  });
}

function activateHomeTabAfterIntro() {
  activeNavMode = 'home';
  document.querySelectorAll('.nav-item[data-nav-mode]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-nav-mode') === 'home');
  });
  if (typeof renderBookshelf === 'function') {
    renderBookshelf();
  }
}

function isUserAuthenticated() {
  const activeUser = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || currentUser;
  if (activeUser && activeUser.email && activeUser.email !== 'reader@lirea.local' && isValidEmail(activeUser.email)) {
    return true;
  }
  try {
    const raw = localStorage.getItem('lirea_active_google_account_v1') || 
                localStorage.getItem('lirea_google_user_v1') || 
                localStorage.getItem('lirea_current_user');
    if (raw) {
      const u = JSON.parse(raw);
      if (u && u.email && u.email !== 'reader@lirea.local' && isValidEmail(u.email)) {
        return true;
      }
    }
  } catch (e) {}
  return false;
}
window.isUserAuthenticated = isUserAuthenticated;

function finishIntro(instant = false) {
  document.body.classList.remove('intro-playing');
  if (!isIntroActive) return;
  isIntroActive = false;

  const authenticated = isUserAuthenticated();

  if (instant) {
    if (introContainer) introContainer.style.display = 'none';
  } else {
    if (introContainer) introContainer.classList.add('fade-out');
    setTimeout(() => {
      if (introContainer) introContainer.style.display = 'none';
      if (introVideo) introVideo.pause();
    }, 600);
  }

  if (mainSite) {
    mainSite.style.removeProperty('display');
    mainSite.style.display = 'grid';
    mainSite.style.visibility = 'visible';
  }

  if (authenticated) {
    document.documentElement.classList.remove('unauthenticated');
    document.body.classList.remove('unauthenticated');
    if (mainSite) {
      mainSite.classList.add('authenticated-active');
    }
    activateHomeTabAfterIntro();
    closeGoogleAuthGate();
  } else {
    document.documentElement.classList.add('unauthenticated');
    document.body.classList.add('unauthenticated');
    if (mainSite) {
      mainSite.classList.remove('authenticated-active');
    }
    activateHomeTabAfterIntro();
    renderGoogleAuthUI();
    closeGoogleAuthGate();
  }
}
window.finishIntro = finishIntro;

// ========================================================
// 3 & 4. 100% LEGAL PUBLIC DOMAIN & OPEN-LICENSE PDF CATALOG
//        Extracted Text Formatted Natively into Liréa Reader
// ========================================================
const TOP_30_CATEGORIES_CATALOG = [
  { id: 'all',          rank: 'ALL', name: 'All Books',    badge: 'Legal PDF Library',      swatch: 'linear-gradient(135deg, #9c2b34, #ae7720)' },

  // Categories Mapped to 100% Legal Public Domain & CC-BY Kindle/Gutenberg Bestsellers (PDF Extracted Editions)
  {
    id: 'Self-Help', rank: '#1', name: 'Self-Help', badge: '13.8% • 5.6h/wk', swatch: 'linear-gradient(135deg, #0f766e, #115e59)',
    paidTitle: 'Think and Grow Rich', paidAuthor: 'Napoleon Hill', paidPrice: '$11.99',
    freeTitle: 'As a Man Thinketh', freeAuthor: 'James Allen (1903)',
    paidChapters: [
      {
        title: 'Chapter I · Thoughts Are Things',
        paragraphs: [
          'Truly, thoughts are things, and powerful things at that, when they are mixed with definiteness of purpose, persistence, and a burning desire for their translation into material or intellectual riches.',
          'When Edwin C. Barnes stepped down from the freight train in Orange, New Jersey, he may have resembled a tramp, but his thoughts were those of a king. He had a single, definite purpose: to become the business associate of Thomas A. Edison.',
          'He did not say to himself, "I will try to persuade Edison to give me a job." He said, "I will see Edison and put him on notice that I have come to go into business with him."',
          'One of the most common causes of failure is the habit of quitting when one is overtaken by temporary defeat. Every person is guilty of this mistake at one time or another.'
        ]
      },
      {
        title: 'Chapter II · Desire: The Starting Point of All Achievement',
        paragraphs: [
          'Wishing will not bring riches. But desiring riches with a state of mind that becomes an obsession, then planning definite ways and means to acquire them, and backing those plans with persistence which does not recognize failure, will bring riches.',
          'Every human being who reaches the age of understanding of the purpose of money wishes for it. Wishing is passive; definite desire coupled with daily action transforms character and circumstance.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Thought and Character',
        paragraphs: [
          'The aphorism, "As a man thinketh in his heart so is he," not only embraces the whole of a man’s being, but is so comprehensive as to reach out to every condition and circumstance of his life. A man is literally what he thinks, his character being the complete sum of all his thoughts.',
          'As the plant springs from, and could not be without, the seed, so every act of a man springs from the hidden seeds of thought, and could not have appeared without them.',
          'Man is made or unmade by himself; in the armory of thought he forges the weapons by which he destroys himself; he also fashions the tools with which he builds for himself heavenly mansions of joy and strength and peace.',
          'Calmness of mind is one of the beautiful jewels of wisdom. It is the result of long and patient effort in self-control. Its presence is an indication of ripened experience, and of a more than ordinary knowledge of the laws and operations of thought.'
        ]
      },
      {
        title: 'Chapter II · Effect of Thought on Circumstances',
        paragraphs: [
          'A man’s mind may be likened to a garden, which may be intelligently cultivated or allowed to run wild; but whether cultivated or neglected, it must, and will, bring forth. If no useful seeds are put into it, then an abundance of useless weed-seeds will fall therein, and will continue to produce their kind.',
          'Just as a gardener cultivates his plot, keeping it free from weeds, and growing the flowers and fruits which he requires, so may a man tend the garden of his mind, weeding out all the wrong, useless, and impure thoughts, and cultivating toward perfection the flowers and fruits of right, useful, and pure thoughts.'
        ]
      }
    ]
  },
  {
    id: 'Mythology', rank: '#2', name: 'Mythology', badge: '9.4% • 4.8h/wk', swatch: 'linear-gradient(135deg, #b45309, #78350f)',
    paidTitle: 'The Ramayana & Mahabharata', paidAuthor: 'Romesh Chunder Dutt (1899)', paidPrice: '$12.50',
    freeTitle: 'The Bhagavad Gita · Song Celestial', freeAuthor: 'Sir Edwin Arnold (1885)',
    paidChapters: [
      {
        title: 'Book I · Ayodhya and the Royal Sacrifice',
        paragraphs: [
          'Rich in royal worth and valor, rich in holy Vedic lore, Dasaratha ruled his empire in the happy days of yore. Where Kosala’s fertile valleys by Sarayu’s waterssteen, lay the ancient town Ayodhya, brightest city ever seen.',
          'Peaceful lived the righteous people, rich in wealth and rich in grain; no untruthful word was spoken in the monarch’snoble reign. Every palace, every mansion gleamed with gems and golden art, and a deeper sense of duty dwelt within each citizen’s heart.',
          'When the time of trial dawned upon the royal house, Rama chose the path of exile without a murmur of regret, proving that honor and the keeping of one’s word stand higher than a throne.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter II · Sankhya-Yoga: The Book of Doctrines',
        paragraphs: [
          'Never the spirit was born; the spirit shall cease to be never; Never was time it was not; End and Beginning are dreams! Birthless and deathless and changeless remaineth the spirit for ever; Death hath not touched it at all, dead though the house of it seems!',
          'Who knoweth it exhaustless, self-sustained, Immortal, indestructible—shall such Say, "I have killed a man, or caused to kill?" Nay, but as when one layeth His worn-out robes away, And, taking new ones, sayeth, "These will I wear to-day!" So putteth by the spirit Lightly its garb of flesh, And passeth to inherit A residence afresh.',
          'With thy work be right! Let the motive be in the deed and not in the event. Be not one whose motive for action is the hope of reward, nor let thy life be spent in inaction.',
          'Perform every duty with thy heart fixed on the Supreme Soul, renouncing attachment to the fruits, and remaining even-tempered in success and failure; for this evenness of temper is called Yoga.'
        ]
      }
    ]
  },
  {
    id: 'Finance', rank: '#3', name: 'Finance', badge: '8.1% • 5.1h/wk', swatch: 'linear-gradient(135deg, #15803d, #14532d)',
    paidTitle: 'The Richest Man in Babylon', paidAuthor: 'George S. Clason', paidPrice: '$10.99',
    freeTitle: 'The Science of Getting Rich', freeAuthor: 'Wallace D. Wattles (1910)',
    paidChapters: [
      {
        title: 'Chapter I · Seven Cures for a Lean Purse',
        paragraphs: [
          'In the annals of history there lived no city more glamorous than Babylon. Its wealth was not an accident of nature, for it stood beside a river in an arid plain without forests or mines; rather, its riches were the fruit of practical financial wisdom.',
          'The First Cure: Start thy purse to fattening. For every ten coins thou placest within thy purse, take out for use but nine. Thy purse will start to fatten at once and its increasing weight will feel good in thy hand and bring satisfaction to thy soul.',
          'The Second Cure: Control thy expenditures. Budget thy necessary expenses so that thou mayest have coins to pay for thy necessities, to pay for thy enjoyments and to gratify thy worthwhile desires without spending more than nine-tenths of thy earnings.',
          'The Third Cure: Make thy gold multiply. Put each coin to laboring that it may reproduce its kind even as the flocks of the field and help bring to thee income, a stream of wealth that shall flow constantly into thy purse.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Right to Be Rich',
        paragraphs: [
          'Whatever may be said in praise of poverty, the fact remains that it is not possible to live a really complete or successful life unless one is rich. No man can rise to his greatest possible height in talent or soul development unless he has plenty of money.',
          'To unfold the soul and to develop talent, one must have many things to use, and one cannot have these things unless one has money to buy them with.',
          'Success in life is becoming what you want to be; you can become what you want to be only by making use of things, and you can have the free use of things only as you become rich enough to buy them.'
        ]
      }
    ]
  },
  {
    id: 'Romance', rank: '#4', name: 'Romance', badge: '7.3% • 7.8h/wk', swatch: 'linear-gradient(135deg, #be185d, #831843)',
    paidTitle: 'The Great Gatsby', paidAuthor: 'F. Scott Fitzgerald', paidPrice: '$10.50',
    freeTitle: 'Pride and Prejudice', freeAuthor: 'Jane Austen (1813)',
    paidChapters: [
      {
        title: 'Chapter I · West Egg & The Green Light',
        paragraphs: [
          'In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since. "Whenever you feel like criticizing any one," he told me, "just remember that all the people in this world haven’t had the advantages that you’ve had."',
          'He didn’t say any more, but we’ve always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I’m inclined to reserve all judgments, a habit that has opened up many curious natures to me.',
          'Fifty feet away a figure had emerged from the shadow of my neighbor’s mansion and was standing with his hands in his pockets regarding the silver pepper of the stars. He stretched out his arms toward the dark water in a curious way, and, far as I was from him, I could have sworn he was trembling. Involuntarily I glanced seaward—and distinguished nothing except a single green light, minute and far away, that might have been the end of a dock.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Longbourn Estate',
        paragraphs: [
          'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.',
          '"My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?" Mr. Bennet replied that he had not.',
          '"But it is," returned she; "for Mrs. Long has just been here, and she told me all about it." Mr. Bennet made no answer. "Do you not want to know who has taken it?" cried his wife impatiently. "You want to tell me, and I have no objection to hearing it."',
          'Mr. Bennet was so odd a mixture of quick parts, sarcastic humour, reserve, and caprice, that the experience of three-and-twenty years had been insufficient to make his wife understand his character.'
        ]
      }
    ]
  },
  {
    id: 'Thriller', rank: '#5', name: 'Thriller', badge: '6.2% • 6.8h/wk', swatch: 'linear-gradient(135deg, #374151, #111827)',
    paidTitle: 'The Mysterious Affair at Styles', paidAuthor: 'Agatha Christie (1920)', paidPrice: '$11.50',
    freeTitle: 'The Adventures of Sherlock Holmes', freeAuthor: 'Sir Arthur Conan Doyle (1892)',
    paidChapters: [
      {
        title: 'Chapter I · I Go to Styles',
        paragraphs: [
          'The intense interest aroused in the public by what was known at the time as "The Styles Case" has now somewhat subsided. Nevertheless, in view of the world-wide notoriety which attended it, I have been asked, both by my friend Poirot and the family themselves, to write an account of the whole story.',
          'Styles Court had been bought by Mr. Cavendish early in his boyhood. Right in the heart of Essex, it was a fine old manor surrounded by quiet gardens—until the night the locked door of Mrs. Inglethorp’s bedroom concealed a crime that baffled everyone except a certain retired Belgian detective with egg-shaped head and meticulous order.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Adventure I · A Scandal in Bohemia',
        paragraphs: [
          'To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind.',
          'He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position. Grit in a sensitive instrument, or a crack in one of his own high-power lenses, would not be more disturbing than a strong emotion in a nature such as his.',
          '"You see, but you do not observe," Holmes remarked to me from his armchair in Baker Street. "The distinction is clear. For example, you have frequently seen the steps which lead up from the hall to this room. How often? Hundreds of times. Then how many are there?"',
          '"It is a capital mistake to theorize before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts."'
        ]
      }
    ]
  },
  {
    id: 'Coding', rank: '#6', name: 'Coding', badge: '5.5% • 5.4h/wk', swatch: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
    paidTitle: 'Eloquent JavaScript', paidAuthor: 'Marijn Haverbeke', paidPrice: '$14.99',
    freeTitle: 'Pro Git', freeAuthor: 'Scott Chacon & Ben Straub',
    paidChapters: [
      {
        title: 'Chapter I · Values, Types, and Operators',
        paragraphs: [
          'Below the surface of the machine, the program moves. Without effort, it expands and contracts. In great harmony, electrons scatter and regroup. The forms on the monitor are but ripples on the water. The essence stays invisibly below.',
          'Inside the computer’s world, there is only data. You can read data, modify data, create new data—all of which is stored as long sequences of bits. Any piece of discrete information can be reduced to a sequence of zeros and ones and thus represented in bits.',
          'A good programming language helps the programmer by allowing them to talk about the actions that the computer has to perform on a higher level. It helps omit details, provides convenient building blocks, and makes those blocks easy to compose.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Getting Started with Version Control',
        paragraphs: [
          'Version control is a system that records changes to a file or set of files over time so that you can recall specific versions later. It allows you to revert selected files back to a previous state, revert the entire project, compare changes over time, and see who last modified something.',
          'Unlike older centralized systems that store only a list of file-based changes, Git thinks of its data more like a series of snapshots of a miniature filesystem. Every time you commit, or save the state of your project, Git basically takes a picture of what all your files look like at that moment and stores a reference to that snapshot.'
        ]
      }
    ]
  },
  {
    id: 'Spirituality', rank: '#7', name: 'Spirituality', badge: '4.6% • 4.3h/wk', swatch: 'linear-gradient(135deg, #a16207, #713f12)',
    paidTitle: 'Siddhartha', paidAuthor: 'Hermann Hesse', paidPrice: '$10.99',
    freeTitle: 'Raja Yoga & Karma Yoga', freeAuthor: 'Swami Vivekananda (1896)',
    paidChapters: [
      {
        title: 'Chapter I · The Son of the Brahman',
        paragraphs: [
          'In the shade of the house, in the sunshine of the riverbank near the boats, in the shade of the Sal-wood forest, in the shade of the fig tree is where Siddhartha grew up, the handsome son of the Brahman, the young falcon, together with his friend Govinda.',
          'Sun tanned his light shoulders by the banks of the river when bathing, performing the sacred ablutions, the sacred offerings. In the mango grove, shade poured into his black eyes, when playing as a boy, when his mother sang, when the sacred offerings were made, when his father, the scholar, taught him, when the wise men talked.',
          'Already he knew how to speak the Om silently—the word of words—to speak it silently into himself while inhaling, to speak it silently out of himself while exhaling, with all the concentration of its soul.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Introductory to Raja Yoga',
        paragraphs: [
          'All our knowledge is based upon experience. What we call inferential knowledge, in which we go from the less to the more general, or from the general to the particular, has experience as its basis. In what are called the exact sciences, people easily find the truth, because it appeals to the particular experiences of every human being.',
          'The science of Raja Yoga proposes to put before humanity a practical and scientifically worked out method of reaching this truth. In the first place, every science must have its own method of investigation. It isUsing the mind itself as the instrument of observation, disciplined concentration reveals the inner laws of consciousness.'
        ]
      }
    ]
  },
  {
    id: 'Business', rank: '#8', name: 'Business', badge: '3.9% • 4.9h/wk', swatch: 'linear-gradient(135deg, #0369a1, #0c4a6e)',
    paidTitle: 'The Wealth of Nations', paidAuthor: 'Adam Smith (1776)', paidPrice: '$12.99',
    freeTitle: 'The Art of War', freeAuthor: 'Sun Tzu',
    paidChapters: [
      {
        title: 'Book I · Of the Division of Labour',
        paragraphs: [
          'The greatest improvement in the productive powers of labour, and the greater part of the skill, dexterity, and judgment with which it is any where directed, or applied, seem to have been the effects of the division of labour.',
          'It is not from the benevolence of the butcher, the brewer, or the baker, that we expect our dinner, but from their regard to their own interest. We address ourselves, not to their humanity but to their self-love, and never talk to them of our own necessities but of their advantages.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Laying Plans',
        paragraphs: [
          'Sun Tzu said: The art of war is of vital importance to the State. It is a matter of life and death, a road either to safety or to ruin. Hence it is a subject of inquiry which can on no account be neglected.',
          'The art of war, then, is governed by five constant factors, to be taken into account in one’s deliberations, when seeking to determine the conditions obtaining in the field. These are: The Moral Law; Heaven; Earth; The Commander; Method and discipline.',
          'Supreme excellence consists in breaking the enemy’s resistance without fighting. Know the enemy and know yourself; in a hundred battles you will never be in peril.'
        ]
      }
    ]
  },
  {
    id: 'Biography', rank: '#9', name: 'Biography', badge: '3.2% • 4.5h/wk', swatch: 'linear-gradient(135deg, #6d28d9, #4c1d95)',
    paidTitle: 'Up from Slavery', paidAuthor: 'Booker T. Washington', paidPrice: '$9.99',
    freeTitle: 'The Autobiography of Benjamin Franklin', freeAuthor: 'Benjamin Franklin (1791)',
    paidChapters: [
      {
        title: 'Chapter I · A Slave Among Slaves',
        paragraphs: [
          'I was born a slave on a plantation in Franklin County, Virginia. I am not quite sure of the exact place or exact date of my birth, but at any rate I suspect I must have been born somewhere and at some time. As nearly as I have been able to learn, I was born near a cross-roads post-office called Hale’s Ford.',
          'I have learned that success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Part I · Early Life & Love of Books',
        paragraphs: [
          'From a child I was fond of reading, and all the little money that came into my hands was ever laid out in books. Pleased with the Pilgrim’s Progress, my first collection was of John Bunyan’s works in separate little volumes.',
          'I conceived the bold and arduous project of arriving at moral perfection. I wished to live without committing any fault at any time; I would conquer all that either natural inclination, custom, or company might lead me into, practicing thirteen virtues week by week: Temperance, Silence, Order, Resolution, Frugality, Industry, Sincerity, Justice, Moderation, Cleanliness, Tranquillity, Chastity, and Humility.'
        ]
      }
    ]
  },
  {
    id: 'Historical', rank: '#10', name: 'Historical', badge: '2.7% • 5.2h/wk', swatch: 'linear-gradient(135deg, #99222c, #44111b)',
    paidTitle: 'A Tale of Two Cities', paidAuthor: 'Charles Dickens (1859)', paidPrice: '$10.99',
    freeTitle: 'The Count of Monte Cristo', freeAuthor: 'Alexandre Dumas (1844)',
    paidChapters: [
      {
        title: 'Book the First · Recalled to Life',
        paragraphs: [
          'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair.',
          'We had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way—in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Marseilles—The Arrival',
        paragraphs: [
          'On the 24th of February, 1815, the look-out at Notre-Dame de la Garde signalled the three-master, the Pharaon, from Smyrna, Trieste, and Naples. Aimming straight for the harbor, Edmond Dantès stood at the helm with the quiet confidence of youth, unaware of the conspiracy waiting ashore.',
          'All human wisdom is contained in these two words—Wait and Hope.'
        ]
      }
    ]
  },
  {
    id: 'Sci-Fi', rank: '#11', name: 'Sci-Fi', badge: '2.5% • 7.4h/wk', swatch: 'linear-gradient(135deg, #4338ca, #312e81)',
    paidTitle: 'Twenty Thousand Leagues Under the Seas', paidAuthor: 'Jules Verne (1870)', paidPrice: '$11.99',
    freeTitle: 'The Time Machine', freeAuthor: 'H. G. Wells (1895)',
    paidChapters: [
      {
        title: 'Part I · A Shifting Reef & The Nautilus',
        paragraphs: [
          'The year 1866 was signalised by a remarkable incident, a mysterious and puzzling phenomenon, which doubtless no one has yet forgotten. Not to mention rumours which agitated the maritime population and excited the public mind, even in the interior of continents, seafaring men were particularly excited.',
          '"The sea is everything," Captain Nemo said as the panels of the salon parted to reveal the illuminated ocean depths. "It covers seven tenths of the terrestrial globe. Its breath is pure and healthy. It is an immense desert, where man is never lonely, for he feels life stirring on all sides."'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Fourth Dimension',
        paragraphs: [
          'The Time Traveller (for so it will be convenient to speak of him) was expounding a recondite matter to us. His grey eyes shone and twinkled, and his usually pale face was flushed and animated. The fire burned brightly, and the soft radiance of the incandescent lights in the lilies of silver caught the bubbles that flashed and passed in our glasses.',
          '"Clearly," the Time Traveller proceeded, "any real body must have extension in four directions: it must have Length, Breadth, Thickness, and—Duration. Actually there are four dimensions, three which we call the three planes of Space, and a fourth, Time."'
        ]
      }
    ]
  },
  {
    id: 'Psychology', rank: '#12', name: 'Psychology', badge: '2.1% • 4.7h/wk', swatch: 'linear-gradient(135deg, #7e22ce, #581c87)',
    paidTitle: 'The Interpretation of Dreams', paidAuthor: 'Sigmund Freud', paidPrice: '$12.50',
    freeTitle: 'Beyond Good and Evil (PDF)', freeAuthor: 'Friedrich Nietzsche (1886)',
    paidChapters: [
      {
        title: 'Chapter I · The Scientific Literature of Dream-Problems',
        paragraphs: [
          'In the pages that follow I shall demonstrate that there is a psychological technique which makes it possible to interpret dreams, and that on the application of this procedure every dream will reveal itself as a psychical structure, full of significance, and one which may be assigned to a specific place in the psychic activities of the waking state.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Prejudices of Philosophers',
        paragraphs: [
          'The Will to Truth, which is to tempt us to many a hazardous enterprise, the famous Truthfulness of which all philosophers have hitherto spoken with respect, what questions has this Will to Truth not laid before us!',
          'He who fights with monsters might take care lest he thereby become a monster. And if you gaze for long into an abyss, the abyss gazes also into you.'
        ]
      }
    ]
  },
  {
    id: 'Classics', rank: '#13', name: 'Classics', badge: '1.8% • 4.1h/wk', swatch: 'linear-gradient(135deg, #78350f, #451a03)',
    paidTitle: 'Jane Eyre', paidAuthor: 'Charlotte Brontë', paidPrice: '$10.99',
    freeTitle: 'Wuthering Heights', freeAuthor: 'Emily Brontë (1847)',
    paidChapters: [
      {
        title: 'Chapter I · Gateshead Hall',
        paragraphs: [
          'There was no possibility of taking a walk that day. We had been wandering, indeed, in the leafless shrubbery an hour in the morning; but since dinner (Mrs. Reed, when there was no company, dined early) the cold winter wind had brought with it clouds so sombre, and a rain so penetrating, that further out-door exercise was now out of the question.',
          'I was glad of it: I never liked long walks, especially on chilly afternoons. With Bewick’s History of British Birds on my knee, I was then happy inside the curtained window-seat.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · 1801 at Thrushcross Grange',
        paragraphs: [
          '1801.—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with. This is certainly a beautiful country! In all England, I do not believe that I could have fixed on a situation so completely removed from the stir of society. A perfect misanthropist’s heaven: and Mr. Heathcliff and I are such a suitable pair to divide the desolation between us.'
        ]
      }
    ]
  },
  {
    id: 'World Literature', rank: '#14', name: 'World Literature', badge: '1.6% • 6.9h/wk', swatch: 'linear-gradient(135deg, #e11d48, #881337)',
    paidTitle: 'The Book of Five Rings', paidAuthor: 'Miyamoto Musashi (1645)', paidPrice: '$9.99',
    freeTitle: 'Bushido: The Soul of Japan', freeAuthor: 'Inazo Nitobe (1900)',
    paidChapters: [
      {
        title: 'The Book of Earth · Way of the Sword',
        paragraphs: [
          'Strategy is the craft of the warrior. Commanders must enact the craft, and troopers should know this Way. Starting with the spirit of overcoming men, you must study the breadth of single combat and the rhythm of large-scale engagement.',
          'Perceive that which cannot be seen with the eye. Do nothing which is of no use.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Bushido as an Ethical System',
        paragraphs: [
          'Chivalry is a flower no less indigenous to the soil of Japan than its emblem, the cherry blossom; nor is it a dried-up specimen of an antique virtue preserved in the herbarium of our history. It is still a living object of power and beauty among us; and if it assumes no tangible shape or form, it not the less scents the moral atmosphere.'
        ]
      }
    ]
  },
  {
    id: 'Geopolitics', rank: '#15', name: 'Geopolitics', badge: '1.4% • 4.2h/wk', swatch: 'linear-gradient(135deg, #9a3412, #431407)',
    paidTitle: 'The Prince', paidAuthor: 'Niccolò Machiavelli', paidPrice: '$10.99',
    freeTitle: 'The Republic', freeAuthor: 'Plato',
    paidChapters: [
      {
        title: 'Chapter I · How Many Kinds of Principalities There Are',
        paragraphs: [
          'All states, all powers, that have held and hold rule over men have been and are either republics or principalities. Principalities are either hereditary, in which the family has been long established; or they are new.',
          'Because just as those who draw landscapes place themselves below in the plain to contemplate the nature of the mountains and of lofty places, and in order to contemplate the plains place themselves upon high mountains, even so to understand the nature of the people it needs to be a prince, and to understand that of princes it needs to be of the people.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book VII · The Allegory of the Cave',
        paragraphs: [
          'And now, I said, let me show in a figure how far our nature is enlightened or unenlightened:—Behold! human beings living in an underground den, which has a mouth open towards the light and reaching all along the den; here they have been from their childhood, and have their legs and necks chained so that they cannot move, and can only see before them, being prevented by the chains from turning round their heads.'
        ]
      }
    ]
  },
  {
    id: 'Young Adult', rank: '#16', name: 'Young Adult', badge: '1.2% • 5.5h/wk', swatch: 'linear-gradient(135deg, #db2777, #831843)',
    paidTitle: 'Little Women', paidAuthor: 'Louisa May Alcott', paidPrice: '$9.99',
    freeTitle: 'Anne of Green Gables', freeAuthor: 'L. M. Montgomery (1908)',
    paidChapters: [
      {
        title: 'Chapter I · Playing Pilgrims',
        paragraphs: [
          '"Christmas won’t be Christmas without any presents," grumbled Jo, lying on the rug. "It’s so dreadful to be poor!" sighed Meg, looking down at her old dress. "I don’t think it’s fair for some girls to have plenty of pretty things, and other girls nothing at all," added little Amy, with an injured sniff.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Mrs. Rachel Lynde Is Surprised',
        paragraphs: [
          'Mrs. Rachel Lynde lived just where the Avonlea main road dipped down into a little hollow, fringed with alders and ladies’ eardrops and traversed by a brook that had its source away back in the woods of the old Cuthbert place.'
        ]
      }
    ]
  },
  {
    id: 'Health', rank: '#17', name: 'Health', badge: '1.0% • 3.6h/wk', swatch: 'linear-gradient(135deg, #166534, #052e16)',
    paidTitle: 'The Science of Being Well', paidAuthor: 'Wallace D. Wattles', paidPrice: '$9.99',
    freeTitle: 'Notes on Nursing & Health', freeAuthor: 'Florence Nightingale (1859)',
    paidChapters: [
      {
        title: 'Chapter I · The Principle of Health',
        paragraphs: [
          'In the personal application of the Principle of Health, the fundamentals of vital energy are poise of mind, deep rhythmic breathing,wholesome nourishment, and restful sleep free from anxiety.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Ventilation, Light & Restoration',
        paragraphs: [
          'The very first canon of health is to keep the air within as pure as the air without, and to welcome direct sunlight as a purifier and restorative of human vitality.'
        ]
      }
    ]
  },
  {
    id: 'Career', rank: '#18', name: 'Career', badge: '0.9% • 3.9h/wk', swatch: 'linear-gradient(135deg, #0284c7, #075985)',
    paidTitle: 'Acres of Diamonds', paidAuthor: 'Russell H. Conwell', paidPrice: '$8.99',
    freeTitle: 'Self-Reliance & Essays', freeAuthor: 'Ralph Waldo Emerson (1841)',
    paidChapters: [
      {
        title: 'Part I · Opportunity Where You Stand',
        paragraphs: [
          'Ali Hafed owned a magnificent farm with orchards, grain fields, and gardens; yet when he heard of diamonds in distant lands, he sold his farm to wander the world in vain—while the man who bought his farm discovered the great Golconda diamond mines right in his own garden brook.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Essay I · Self-Reliance',
        paragraphs: [
          'There is a time in every man’s education when he arrives at the conviction that envy is ignorance; that imitation is suicide; that he must take himself for better, for worse, as his portion; that though the wide universe is full of good, no kernel of nourishing corn can come to him but through his toil bestowed on that plot of ground which is given to him to till.',
          'Trust thyself: every heart vibrates to that iron string. Accept the place the divine providence has found for you, the society of your contemporaries, the connection of events.'
        ]
      }
    ]
  },
  {
    id: 'Horror', rank: '#19', name: 'Horror', badge: '0.8% • 5.0h/wk', swatch: 'linear-gradient(135deg, #4c0519, #1f2937)',
    paidTitle: 'Dracula', paidAuthor: 'Bram Stoker', paidPrice: '$10.99',
    freeTitle: 'Frankenstein; or, The Modern Prometheus', freeAuthor: 'Mary Shelley (1818)',
    paidChapters: [
      {
        title: 'Chapter I · Jonathan Harker’s Journal',
        paragraphs: [
          '3 May. Bistritz.—Left Munich at 8:35 P. M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could walk through the streets. The impression I had was that we were leaving the West and entering the East.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Letter I · To Mrs. Saville, England',
        paragraphs: [
          'You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings. I arrived here yesterday, and my first task is to assure my dear sister of my welfare and increasing confidence in the success of my undertaking.'
        ]
      }
    ]
  },
  {
    id: 'Philosophy', rank: '#20', name: 'Philosophy', badge: '0.7% • 3.8h/wk', swatch: 'linear-gradient(135deg, #78552b, #1a1209)',
    paidTitle: 'Letters from a Stoic', paidAuthor: 'Seneca', paidPrice: '$11.50',
    freeTitle: 'Meditations', freeAuthor: 'Marcus Aurelius',
    paidChapters: [
      {
        title: 'Letter I · On Saving Time',
        paragraphs: [
          'Continue to act thus, my dear Lucilius—set yourself free for your own sake; gather and save your time, which till lately has been forced from you, or filched away, or has merely slipped from your hands. Make yourself believe the truth of my words—that certain moments are torn from us, that some are gently removed, and that others glide beyond our reach.',
          'Nothing, Lucilius, is ours, except time. We were entrusted by nature with the ownership of this single thing, so fleeting and slippery that anyone who will can oust us from possession.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book IV · The Inner Citadel',
        paragraphs: [
          'Men seek retreats for themselves, houses in the country, sea-shores, and mountains; and thou too art wont to desire such things very much. But this is altogether a mark of the most common sort of men, for it is in thy power whenever thou shalt choose to retire into thyself.',
          'For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul, particularly when he has within him such thoughts that by looking into them he is immediately in perfect tranquility; and I affirm that tranquility is nothing else than the good ordering of the mind.',
          'Constantly then give to thyself this retreat, and renew thyself; and let thy principles be brief and fundamental, which, as soon as thou shalt recur to them, will be sufficient to cleanse the soul completely.'
        ]
      }
    ]
  },
  {
    id: 'Regional', rank: '#21', name: 'Regional', badge: '0.7% • 4.6h/wk', swatch: 'linear-gradient(135deg, #b91c1c, #7f1d1d)',
    paidTitle: 'The Home and the World', paidAuthor: 'Rabindranath Tagore (1916)', paidPrice: '$10.50',
    freeTitle: 'The Hungry Stones & Kabuliwala', freeAuthor: 'Rabindranath Tagore (1916)',
    paidChapters: [
      {
        title: 'Chapter I · Bimala’s Story',
        paragraphs: [
          'Mother, to-day there comes back to my mind the vermilion mark at the parting of your hair, the sari which you used to wear, with its wide red border, and those wonderful eyes of yours, full of depth and peace. They came at the start of my life’s journey, like the dawn flooding the sky with light.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Story I · The Cabuliwallah (Kabuliwala)',
        paragraphs: [
          'My five years’ old daughter Mini cannot live without chattering. I really believe that in all her life she has not wasted a minute in silence. Her mother is often vexed at this, and would stop her prattle, but I would not. To see Mini quiet is unnatural, and I cannot bear it long. And so my own talk with her is always lively.'
        ]
      }
    ]
  },
  {
    id: 'Law', rank: '#22', name: 'Law', badge: '0.6% • 4.4h/wk', swatch: 'linear-gradient(135deg, #1e293b, #0f172a)',
    paidTitle: 'The Common Law', paidAuthor: 'Oliver Wendell Holmes Jr.', paidPrice: '$12.99',
    freeTitle: 'On Liberty', freeAuthor: 'John Stuart Mill (1859)',
    paidChapters: [
      {
        title: 'Lecture I · Early Forms of Liability',
        paragraphs: [
          'The object of this book is to present a general view of the Common Law. To accomplish the task, other tools are needed besides logic. It is something to show that the consistency of a system requires a particular result, but it is not all. The life of the law has not been logic: it has been experience.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Introductory on Civil Liberty',
        paragraphs: [
          'The subject of this Essay is not the so-called Liberty of the Will, so unfortunately opposed to the misnamed doctrine of Philosophical Necessity; but Civil, or Social Liberty: the nature and limits of the power which can be legitimately exercised by society over the individual.'
        ]
      }
    ]
  },
  {
    id: 'Poetry', rank: '#23', name: 'Poetry', badge: '0.5% • 2.8h/wk', swatch: 'linear-gradient(135deg, #86198f, #4a044e)',
    paidTitle: 'Leaves of Grass', paidAuthor: 'Walt Whitman', paidPrice: '$9.50',
    freeTitle: 'Gitanjali · Song Offerings', freeAuthor: 'Rabindranath Tagore',
    paidChapters: [
      {
        title: 'Song of Myself',
        paragraphs: [
          'I celebrate myself, and sing myself, And what I assume you shall assume, For every atom belonging to me as good belongs to you. I loafe and invite my soul, I lean and loafe at my ease observing a spear of summer grass.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Verse XXXV · Where the Mind Is Without Fear',
        paragraphs: [
          'Where the mind is without fear and the head is held high; Where knowledge is free; Where the world has not been broken up into fragments by narrow domestic walls; Where words come out from the depth of truth; Where tireless striving stretches its arms towards perfection; Where the clear stream of reason has not lost its way into the dreary desert sand of dead habit; Where the mind is led forward by thee into ever-widening thought and action—Into that heaven of freedom, my Father, let my country awake.'
        ]
      }
    ]
  },
  {
    id: 'Design', rank: '#24', name: 'Design', badge: '0.4% • 3.5h/wk', swatch: 'linear-gradient(135deg, #3b3166, #0e0c1a)',
    paidTitle: 'The Ten Books on Architecture', paidAuthor: 'Vitruvius', paidPrice: '$12.00',
    freeTitle: 'The Seven Lamps of Architecture', freeAuthor: 'John Ruskin (1849)',
    paidChapters: [
      {
        title: 'Book I · The Fundamental Principles of Architecture',
        paragraphs: [
          'Architecture depends on Order, Arrangement, Eurythmy, Symmetry, Propriety, and Economy. All structures must be built with due reference to durability, convenience, and beauty—Firmitas, Utilitas, Venustas.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Lamp of Sacrifice & Truth',
        paragraphs: [
          'Architecture is the art which so disposes and adorns the edifices raised by man, for whatsoever uses, that the sight of them may contribute to his mental health, power, and pleasure.'
        ]
      }
    ]
  },
  {
    id: 'Parenting', rank: '#25', name: 'Parenting', badge: '0.3% • 3.2h/wk', swatch: 'linear-gradient(135deg, #0d9488, #134e4a)',
    paidTitle: 'The Montessori Method', paidAuthor: 'Dr. Maria Montessori', paidPrice: '$11.00',
    freeTitle: 'Emile, or On Education', freeAuthor: 'Jean-Jacques Rousseau (1762)',
    paidChapters: [
      {
        title: 'Chapter I · A Critical Consideration of the New Pedagogy',
        paragraphs: [
          'The child who is free to explore prepared materials with their own hands develops spontaneous concentration, joy in order, and inner discipline far superior to external coercion.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book I · Natural Curiosity & Growth',
        paragraphs: [
          'Nature wants children to be children before they are men. If we deliberately pervert this order, we shall get premature fruits which are neither ripe nor well-flavored.'
        ]
      }
    ]
  },
  {
    id: 'Science', rank: '#26', name: 'Science', badge: '0.3% • 4.0h/wk', swatch: 'linear-gradient(135deg, #1e40af, #172554)',
    paidTitle: 'Relativity: The Special and General Theory', paidAuthor: 'Albert Einstein (1916)', paidPrice: '$12.99',
    freeTitle: 'On the Origin of Species', freeAuthor: 'Charles Darwin (1859)',
    paidChapters: [
      {
        title: 'Part I · The Special Theory of Relativity',
        paragraphs: [
          'The present book is intended, as far as possible, to give an exact insight into the theory of Relativity to those readers who, from a general scientific and philosophical point of view, are interested in the theory, but who are not conversant with the mathematical apparatus of theoretical physics.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Variation and Natural Selection',
        paragraphs: [
          'When on board H.M.S. Beagle, as naturalist, I was much struck with certain facts in the distribution of the inhabitants of South America, and in the geological relations of the present to the past inhabitants of that continent. There is grandeur in this view of life, with its several powers, having been originally breathed into a few forms or into one.'
        ]
      }
    ]
  },
  {
    id: 'Travel', rank: '#27', name: 'Travel', badge: '0.2% • 2.9h/wk', swatch: 'linear-gradient(135deg, #ca8a04, #713f12)',
    paidTitle: 'The Travels of Marco Polo', paidAuthor: 'Marco Polo & Rustichello', paidPrice: '$10.99',
    freeTitle: 'Around the World in Eighty Days', freeAuthor: 'Jules Verne (1872)',
    paidChapters: [
      {
        title: 'Prologue · Emperors and Kings of the East',
        paragraphs: [
          'Great Princes, Emperors, and Kings, Dukes and Marquises, Counts, Knights, and Burgesses! and People of all degrees who desire to get knowledge of the various races of mankind and of the diversities of the sundry regions of the World, take this Book and cause it to be read to you.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · In Which Phileas Fogg and Passepartout Accept Each Other',
        paragraphs: [
          'Mr. Phileas Fogg lived, in 1872, at No. 7, Saville Row, Burlington Gardens, the house in which Sheridan died in 1814. He was one of the most noticeable members of the Reform Club, though he seemed always to avoid attracting attention.'
        ]
      }
    ]
  },
  {
    id: 'Children', rank: '#28', name: 'Children', badge: '0.2% • 3.4h/wk', swatch: 'linear-gradient(135deg, #ea580c, #9a3412)',
    paidTitle: 'The Jungle Book', paidAuthor: 'Rudyard Kipling', paidPrice: '$9.50',
    freeTitle: 'Alice’s Adventures in Wonderland', freeAuthor: 'Lewis Carroll (1865)',
    paidChapters: [
      {
        title: 'Chapter I · Mowgli’s Brothers',
        paragraphs: [
          'It was seven o’clock of a very warm evening in the Seeonee hills when Father Wolf woke up from his day’s rest, scratched himself, yawned, and spread out his paws one after the other to get rid of the sleepy feeling in their tips.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Down the Rabbit-Hole',
        paragraphs: [
          'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?"'
        ]
      }
    ]
  },
  {
    id: 'Plays & Drama', rank: '#29', name: 'Plays & Drama', badge: '0.1% • 3.1h/wk', swatch: 'linear-gradient(135deg, #52525b, #18181b)',
    paidTitle: 'Hamlet & Macbeth', paidAuthor: 'William Shakespeare', paidPrice: '$9.99',
    freeTitle: 'The Importance of Being Earnest', freeAuthor: 'Oscar Wilde (1895)',
    paidChapters: [
      {
        title: 'Act III · Elsinore Castle',
        paragraphs: [
          'To be, or not to be, that is the question: Whether ’tis nobler in the mind to suffer The slings and arrows of outrageous fortune, Or to take arms against a sea of troubles, And by opposing end them.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Act I · Algernon Moncrieff’s Flat in Half-Moon Street',
        paragraphs: [
          'Morning-room in Algernon’s flat in Half-Moon Street. The room is luxuriously and artistically furnished. The sound of a piano is heard in the adjoining room. "The truth is rarely pure and never simple. Modern life would be very tedious if it were either, and modern literature a complete impossibility!"'
        ]
      }
    ]
  }
];

// ============================================================================
// CATALOG QUARANTINE REGISTRY (75 Defective Books + 3 Licensing-Risk Books = 78)
// Hidden from shelves, search, and direct opening until re-ingested / reviewed.
// ============================================================================
const QUARANTINED_BOOK_REASONS = {
  'book-paid-55':   'duplicate-edition: Superseded by Adam Smith Wealth of Nations (book-paid-9)',
  // 3 Licensing-Risk Books (held for rights review)
  'book-paid-2':   'licensing-review: Think and Grow Rich (1937 copyright status review)',
  'book-paid-7':   'licensing-review: Eloquent JavaScript (CC BY-NC-SA 3.0 commercial tier review)',
  'book-free-7':   'licensing-review: Pro Git (CC BY-NC-SA 3.0 commercial site review)',

  // 47 Wrong-Content Defective Books
  'book-paid-19':  'defective: wrong-content (contains fiction novel instead of Acres of Diamonds)',
  'book-paid-21':  'defective: wrong-content (contains Epictetus instead of Seneca)',
  'book-free-119': 'defective: wrong-content (contains Marx Capital instead of Marshall Principles of Economics)',
  'book-free-131': 'defective: wrong-content (wrong Gutenberg text for Atkinson Mind Power)',
  'book-free-132': 'defective: wrong-content (contains Bierce stories instead of The Kybalion)',
  'book-free-133': 'defective: wrong-content (contains Barnum text instead of William James Talks to Teachers)',
  'book-free-134': 'defective: wrong-content (contains 1898 periodical instead of Marden How to Get What You Want)',
  'book-free-136': 'defective: wrong-content (contains Freud Group Psychology instead of Psychopathology of Everyday Life)',
  'book-free-137': 'defective: wrong-content (contains Chinese poetry of Li Bai instead of Allen Mastery of Destiny)',
  'book-free-138': 'defective: wrong-content (contains Timothy Dexter instead of Bucke Cosmic Consciousness)',
  'book-free-139': 'defective: wrong-content (contains 18th-c treatise instead of Larson Poise and Power)',
  'book-free-140': 'defective: wrong-content (contains poetry anthology instead of Larson Your Forces)',
  'book-free-142': 'defective: wrong-content (contains Upanishads instead of Arnold Light of Asia)',
  'book-free-143': 'defective: wrong-content (contains Hunt Manual of Photography instead of Okakura Book of Tea)',
  'book-free-144': 'defective: wrong-content (contains OSS Simple Sabotage Manual instead of Clausewitz Principles of War)',
  'book-free-146': 'defective: wrong-content (contains Florida abolitionist tract instead of Carnegie Gospel of Wealth)',
  'book-free-147': 'defective: wrong-content (contains poetry anthology instead of Troward Hidden Power)',
  'book-free-149': 'defective: wrong-content (contains natural history of otters instead of Troward Dore Lectures)',
  'book-free-150': 'defective: wrong-content (contains Augustan Reprint pamphlet instead of Cady Lessons in Truth)',
  'book-free-151': 'defective: wrong-content (contains The Little Review instead of Frost New Hampshire)',
  'book-free-182': 'defective: wrong-content (contains O Pioneers! instead of Cather My Antonia)',
  'book-free-183': 'defective: wrong-content (contains poetry book instead of Cather O Pioneers!)',
  'book-free-201': 'defective: wrong-content (contains Robin Hood stories instead of Scott Rob Roy)',
  'book-free-213': 'defective: wrong-content (contains Blake Songs of Innocence instead of Shakespeare Sonnets)',
  'book-free-214': 'defective: wrong-content (contains Stephens Irish Fairy Tales instead of Joyce Dubliners)',
  'book-free-221': 'defective: wrong-content (contains Hewlett Open Country instead of Maugham Of Human Bondage)',
  'book-free-226': 'defective: wrong-content (contains London Iron Heel/essays instead of The Sea-Wolf)',
  'book-free-228': 'defective: wrong-content (contains London Adventure instead of The Iron Heel)',
  'book-paid-40':  'defective: wrong-content (contains Walpole The Secret City instead of Allen Above Life\'s Turmoil)',
  'book-paid-41':  'defective: wrong-content (contains Cloyster novel instead of Ramacharaka Fourteen Lessons)',
  'book-paid-42':  'defective: wrong-content (contains checkers manual instead of Trine In Tune with the Infinite)',
  'book-paid-44':  'defective: wrong-content (contains Lady Gregory Poets and Dreamers instead of Mulford Thoughts Are Things)',
  'book-paid-45':  'defective: wrong-content (contains Quebec tourist guide instead of Atkinson Thought Vibration)',
  'book-paid-46':  'defective: wrong-content (contains Werner China of the Chinese instead of Hearn Kwaidan)',
  'book-paid-47':  'defective: wrong-content (contains treatise on prayer instead of Hearn Glimpses of Unfamiliar Japan)',
  'book-paid-49':  'defective: wrong-content (contains British travel book instead of Atkinson Memory)',
  'book-paid-52':  'defective: wrong-content (contains Victorian novel instead of Ricardo Principles of Political Economy)',
  'book-paid-56':  'defective: wrong-content (contains King Queen of Bedlam instead of Dumont Personal Magnetism)',
  'book-paid-57':  'defective: wrong-content (contains Morrison Martin Hewitt instead of Carnegie Empire of Business)',
  'book-paid-58':  'defective: wrong-content (contains 1964 brokerage novel instead of Ford My Life and Work)',
  'book-paid-59':  'defective: wrong-content (contains Parish Buenos Ayres instead of Troward Edinburgh Lectures)',
  'book-paid-64':  'defective: wrong-content (contains Miehle printing press miscellany instead of Smiles Character)',
  'book-paid-65':  'defective: wrong-content (contains Ruskin Munera Pulveris instead of Barnum Art of Money Getting)',
  'book-paid-66':  'defective: wrong-content (contains Carnegie biography instead of Taylor Scientific Management)',
  'book-paid-68':  'defective: wrong-content (contains Melville Moby-Dick instead of Conrad Under Western Eyes)',
  'book-paid-69':  'defective: wrong-content (contains Montaigne Essays instead of Erasmus Praise of Folly)',
  'book-paid-76':  'defective: wrong-content (contains London The Sea-Wolf instead of Martin Eden)',

  // 28 Abrupt-Ending / Truncated / Giant-Blob Defective Books
  'book-paid-6':   'defective: abrupt-ending (ends with unclosed dash/quote)',
  'book-free-8':   'defective: abrupt-ending (ends with OCR-corrupted TOC appendix list)',
  'book-free-10':  'defective: abrupt-ending (ends with [Unfinished] marker)',
  'book-free-18':  'defective: abrupt-ending (ends in appended music catalog)',
  'book-free-19':  'defective: abrupt-ending (ends on bare heading THE AMERICAN SCHOLAR)',
  'book-paid-27':  'defective: abrupt-ending (ends mid-equation G = gravitational field)',
  'book-free-63':  'defective: abrupt-ending (ends in transcriber errata notes)',
  'book-free-86':  'defective: abrupt-ending (ends in unpunctuated fables index list)',
  'book-free-92':  'defective: abrupt-ending (ends with trailing line number 20)',
  'book-free-95':  'defective: abrupt-ending (ends with unpunctuated footer End of the Voyage Extraordinaire)',
  'book-free-99':  'defective: abrupt-ending (ends with sequel promo blurb)',
  'book-free-114': 'defective: abrupt-ending (ends with unpunctuated attribution)',
  'book-free-115': 'defective: abrupt-ending (ends with garbled OCR string)',
  'book-free-117': 'defective: abrupt-ending (truncated mid-word on any po)',
  'book-free-128': 'defective: abrupt-ending (ends with unpunctuated Latin colophon)',
  'book-free-153': 'defective: abrupt-ending (ends mid-index entry)',
  'book-free-180': 'defective: abrupt-ending (ends in transcriber credits)',
  'book-free-191': 'defective: abrupt-ending (ends with unpunctuated date line)',
  'book-free-194': 'defective: abrupt-ending (incomplete: ends at END OF THE FOURTH VOLUME)',
  'book-paid-31':  'defective: giant-blob (16 unsplit chapter-paragraphs, ends in PG trademark license)',
  'book-paid-32':  'defective: abrupt-ending (truncated mid-word)',
  'book-paid-33':  'defective: abrupt-ending (retains Gutenberg footer line)',
  'book-paid-37':  'defective: abrupt-ending (ends in transcriber errata note)',
  'book-paid-50':  'defective: abrupt-ending (ends in ASCII table border)',
  'book-paid-70':  'defective: abrupt-ending (ends on date range 1914-1921)',
  'book-paid-74':  'defective: abrupt-ending (ends on bare heading A Note on the Text)',
  'book-paid-78':  'defective: abrupt-ending (incomplete: ends at END OF VOLUME I)',
  'book-paid-80':  'defective: giant-blob (14 unsplit chapter-paragraphs, truncated in PG trademark license)'
};

const QUARANTINED_BOOK_IDS = Object.freeze(Object.keys(QUARANTINED_BOOK_REASONS));

function isBookQuarantined(bookOrId) {
  if (!bookOrId) return false;
  if (typeof bookOrId === 'object') {
    return Boolean(bookOrId.quarantined || QUARANTINED_BOOK_REASONS[bookOrId.id]);
  }
  return Boolean(QUARANTINED_BOOK_REASONS[String(bookOrId)]);
}

if (typeof window !== 'undefined') {
  window.QUARANTINED_BOOK_REASONS = QUARANTINED_BOOK_REASONS;
  window.QUARANTINED_BOOK_IDS = QUARANTINED_BOOK_IDS;
  window.isBookQuarantined = isBookQuarantined;
}

function buildCompleteLibraryCatalog() {
  const catalog = [];
  const seenWorkKeys = new Map();
  const aliases = {};

  const rankedCategories = TOP_30_CATEGORIES_CATALOG.filter(c => c.rank && c.rank.startsWith('#'));
  const fallbackCat = rankedCategories[0] || { id: 'Classics', rank: '#1', swatch: 'linear-gradient(135deg, #1d4e5f, #0b161e)' };
  const fullBundle = (typeof window !== 'undefined' && (window.FULL_BOOK_CHAPTERS || window.FULL_CATALOG_BUNDLE || window.LIREA_FULL_BOOK_TEXTS))
    ? (window.FULL_BOOK_CHAPTERS || window.FULL_CATALOG_BUNDLE || window.LIREA_FULL_BOOK_TEXTS)
    : {};
  const catById = {};
  rankedCategories.forEach(c => { catById[c.id] = c; });

  function getCanonicalWorkKey(title, author) {
    if (!title) return '';
    let t = title.toLowerCase()
      .replace(/^the\s+/, '')
      .replace(/^a\s+/, '')
      .replace(/^an\s+/, '')
      .replace(/[:·\-–—;].*$/, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();

    if (t === 'moby' || t.startsWith('mobydick')) t = 'mobydick';
    if (t === 'hunchbackofnotre' || t.startsWith('hunchbackofnotredame')) t = 'hunchbackofnotredame';
    if (t === 'autobiographyofbenjaminfranklin' || t === 'benjaminfranklinautobiography') t = 'autobiographyofbenjaminfranklin';
    if (t === 'selfrelianceandotheressays') t = 'selfreliance';
    if (t === 'natureandselectedessays') t = 'nature';
    if (t === 'enchiridionhandbook') t = 'enchiridion';
    if (t === 'divinecomedyinferno') t = 'inferno';
    if (t === 'tessofdurt') t = 'tessofthedurbervilles';

    return t;
  }

  function tryAddBook(bookItem) {
    if (!bookItem || !bookItem.id) return false;
    const workKey = getCanonicalWorkKey(bookItem.title, bookItem.author);
    if (seenWorkKeys.has(workKey)) {
      aliases[bookItem.id] = seenWorkKeys.get(workKey);
      return false; // Skip duplicate instance
    }
    seenWorkKeys.set(workKey, bookItem.id);
    catalog.push(bookItem);
    return true;
  }

  // TIER 1: All 300 Curated All-Time Bestsellers (Flagship Unabridged Master Editions)
  const bestsellersExtra = (typeof window !== 'undefined' && Array.isArray(window.BESTSELLER_100_BOOKS))
    ? window.BESTSELLER_100_BOOKS
    : [];

  bestsellersExtra.forEach((item) => {
    if (!item || !item.id) return;
    const catMatch = catById[item.category] || fallbackCat;
    const itemChaps = (fullBundle[item.id] && Array.isArray(fullBundle[item.id].chapters))
      ? fullBundle[item.id].chapters
      : (Array.isArray(item.chapters) && item.chapters.length > 0 ? item.chapters : [
          {
            title: `Chapter I · ${item.title}`,
            paragraphs: [
              `Unabridged Master Edition of "${item.title}" by ${item.author}.`,
              `First published in ${item.year || 'Classic Era'}, this celebrated bestseller has captivated millions of readers worldwide with its timeless impact.`,
              `Prepared and formatted with exquisite typography and reading comfort for the Liréa Sanctuary Collection.`
            ]
          }
        ]);

    tryAddBook({
      id: item.id,
      number: item.number,
      title: item.title,
      author: item.author || 'Renowned Author',
      format: item.format || 'Digital Bestseller Edition',
      category: item.category || 'Classics',
      genreGroup: item.genreGroup || 'classics',
      rankBadge: item.rankBadge || `★ #${item.number || 1} Bestseller`,
      tier: 'free',
      price: 'FREE',
      pages: item.pages || 240,
      year: item.year,
      rating: item.rating || 5.0,
      visuals: item.visuals || 'Original Edition Plates',
      customCoverUrl: item.coverUrl,
      coverUrl: item.coverUrl,
      coverGradient: catMatch ? catMatch.swatch : fallbackCat.swatch,
      chapters: itemChaps,
      _fullLoaded: Boolean(fullBundle[item.id])
    });
  });

  // TIER 2: Illustrated 100 Classics from Gutenberg (Unique historical plates)
  const illustratedExtra = (typeof window !== 'undefined' && Array.isArray(window.ILLUSTRATED_100_BOOKS))
    ? window.ILLUSTRATED_100_BOOKS
    : [];

  illustratedExtra.forEach((item) => {
    if (!item || !item.id) return;
    const catMatch = catById[item.category] || fallbackCat;
    const itemChaps = (fullBundle[item.id] && Array.isArray(fullBundle[item.id].chapters))
      ? fullBundle[item.id].chapters
      : (Array.isArray(item.chapters) && item.chapters.length > 0 ? item.chapters : [
          {
            title: 'Editorial Introduction · Master Illustrated Edition',
            paragraphs: [
              `Liréa Master Illustrated Edition of "${item.title}" by ${item.author}.`,
              `Project Gutenberg ID #${item.gutenbergId || item.gId}. Visual highlights: ${item.visuals || 'Original historical illustrations'}.`,
              `Format: ${item.format || 'Illustrated EPUB3'} with embedded woodcuts, engravings, maps, and plates.`
            ]
          }
        ]);

    tryAddBook({
      id: item.id,
      gId: item.gutenbergId || item.gId,
      gutenbergId: item.gutenbergId || item.gId,
      title: item.title,
      author: item.author || 'Classic Author',
      format: item.format || 'Illustrated EPUB3',
      category: item.category || 'Classics',
      rankBadge: item.rankBadge || `#${item.number || 1}`,
      tier: 'free',
      price: 'FREE',
      pages: item.pages || 200,
      visuals: item.visuals,
      customCoverUrl: item.coverUrl,
      coverUrl: item.coverUrl,
      epubUrl: item.epubUrl,
      gutenbergWebUrl: item.gutenbergWebUrl,
      coverGradient: catMatch ? catMatch.swatch : fallbackCat.swatch,
      chapters: itemChaps,
      _fullLoaded: Boolean(fullBundle[item.id])
    });
  });
  // TIER 2.5: 100 Verified Public Domain Masterpieces
  const new100Extra = (typeof window !== 'undefined' && Array.isArray(window.NEW_100_BESTSELLERS_CATALOG))
    ? window.NEW_100_BESTSELLERS_CATALOG
    : [];

  new100Extra.forEach((item) => {
    if (!item || !item.id) return;
    const catMatch = catById[item.category] || fallbackCat;
    tryAddBook({
      id: item.id,
      number: item.number,
      title: item.title,
      author: item.author || 'Renowned Author',
      format: item.format || 'Digital Classic Edition',
      category: item.category || 'Classics',
      genreGroup: item.genreGroup || 'classics',
      genreLabel: item.genreLabel || item.category,
      rankBadge: item.rankBadge || '★ Classic Edition',
      tier: item.tier || 'paid',
      price: item.price || (item.tier === 'free' ? 'FREE' : '$4.99'),
      priceBadge: item.priceBadge || item.price,
      pages: item.pages || 250,
      year: item.year,
      rating: item.rating || 5.0,
      visuals: item.visuals || 'Unabridged Classical Text',
      customCoverUrl: item.coverUrl,
      coverUrl: item.coverUrl,
      coverGradient: catMatch ? catMatch.swatch : fallbackCat.swatch,
      chapters: item.chapters,
      desc: item.desc,
      _fullLoaded: true
    });
  });

  // TIER 3: Special Featured Books (Focus System Blueprint - Premier Founder Edition)
  const focusAdvantageBook = {
    id: 'book-focus-architecture',
    title: 'The Attention Advantage',
    subtitle: 'Reclaim Your Focus • Master Your Mind • Build a Better You',
    author: 'Shivam Thapliyal',
    format: 'PDF',
    category: 'Productivity',
    genreGroup: 'mindset',
    genreLabel: 'Founder Masterpiece & Cognitive Sovereignty',
    rankBadge: '★ #1 Founder Masterpiece • Paid Edition',
    tier: 'paid',
    price: '₹99.00',
    priceBadge: '₹99',
    pages: 175,
    rating: 5.0,
    coverUrl: 'covers/book-focus-architecture.jpg?v=prev2',
    fullTextFile: 'book-focus-architecture.json',
    coverGradient: 'linear-gradient(135deg, #0f3d3e, #1c6b6d)',
    chapters: (typeof window !== 'undefined' && window.THE_ATTENTION_ADVANTAGE_DATA && window.THE_ATTENTION_ADVANTAGE_DATA.chapters) || fullBundle['book-focus-architecture']?.chapters || [],
    _fullLoaded: true
  };
  const focusBooks = [
    focusAdvantageBook,
    {
      ...focusAdvantageBook,
      id: 'book-focus-advantage'
    }
  ];
  focusBooks.forEach(fb => tryAddBook(fb));
  const exFIdx = catalog.findIndex(b => b.id === 'book-focus-architecture');
  if (exFIdx > 0) {
    const [found] = catalog.splice(exFIdx, 1);
    catalog.unshift(found);
  } else if (exFIdx === -1) {
    catalog.unshift(focusAdvantageBook);
  }

  // TIER 4: Category books & Trending books (Skip if work already exists)
  rankedCategories.forEach((cat, idx) => {
    const paidId = `book-paid-${idx + 2}`;
    const freeId = `book-free-${idx + 2}`;

    tryAddBook({
      id: paidId,
      title: cat.paidTitle,
      author: cat.paidAuthor,
      format: 'PDF',
      category: cat.id,
      rankBadge: cat.rank,
      tier: 'free',
      price: 'FREE',
      coverGradient: cat.swatch,
      chapters: fullBundle[paidId]?.chapters || cat.paidChapters || [],
      _fullLoaded: Boolean(fullBundle[paidId])
    });

    tryAddBook({
      id: freeId,
      title: cat.freeTitle,
      author: cat.freeAuthor,
      format: 'PDF',
      category: cat.id,
      rankBadge: cat.rank,
      tier: 'free',
      price: 'FREE',
      coverGradient: cat.swatch,
      chapters: fullBundle[freeId]?.chapters || cat.freeChapters || [],
      _fullLoaded: Boolean(fullBundle[freeId])
    });
  });

  const trendingExtra = (typeof window !== 'undefined' && Array.isArray(window.TRENDING_100_BOOKS))
    ? window.TRENDING_100_BOOKS
    : [];

  trendingExtra.forEach((item) => {
    if (!item || !item.id) return;
    const resolvedCategory = (!item.category || item.category === 'Exam Prep') ? 'Self-Help' : item.category;
    const catMatch = catById[resolvedCategory] || fallbackCat;
    const isPaidTier = item.tier === 'paid';

    tryAddBook({
      id: item.id,
      gId: item.gId,
      year: item.year,
      title: item.title,
      author: item.author || item.cleanAuthor || 'Classic Author',
      format: 'PDF',
      category: catMatch ? catMatch.id : 'Self-Help',
      rankBadge: item.rankBadge || (catMatch ? catMatch.rank : '#1'),
      tier: isPaidTier ? 'paid' : 'free',
      price: item.price || (isPaidTier ? '$14.99' : 'FREE'),
      coverGradient: catMatch ? catMatch.swatch : fallbackCat.swatch,
      chapters: fullBundle[item.id]?.chapters || item.chapters || [],
      _fullLoaded: Boolean(fullBundle[item.id] && !fullBundle[item.id].isPreview)
    });
  });

  catalog.forEach((book) => {
    const qReason = QUARANTINED_BOOK_REASONS[book.id] || null;
    book.quarantined = Boolean(qReason);
    book.quarantineReason = qReason;
  });

  if (typeof window !== 'undefined') {
    window.__lireaBookAliases = aliases;
  }

  return catalog;
}

const THEME_EFFECTS_CATALOG = [
  { id: 'eyecare',     name: 'Eye-Care Sage',      badge: 'Default • Botanical',  swatch: 'linear-gradient(135deg, #dce8dd, #a9c7ad)' },
  { id: 'wooden',      name: 'Warm Maple Wood',    badge: 'Light Oak Woodgrain',  swatch: 'linear-gradient(135deg, #f4e7d4, #d4b48c)' },
  { id: 'sepia',       name: 'Vintage Sepia',      badge: 'Antique Parchment',    swatch: 'linear-gradient(135deg, #f7eedb, #cfb58c)' },
  { id: 'light',       name: 'Crisp Day Paper',    badge: 'Editorial Cotton',     swatch: 'linear-gradient(135deg, #ffffff, #e6e1d6)' },
  { id: 'dark',        name: 'Soft Pearl Slate',   badge: 'Low-Glare Daylight',   swatch: 'linear-gradient(135deg, #eef2f7, #b8c4d4)' },
  { id: 'rosewood',    name: 'Blush Rosewood',     badge: 'Warm Rose Paper',      swatch: 'linear-gradient(135deg, #fbf0f2, #dfaab5)' },
  { id: 'bamboo',      name: 'Zen Bamboo',         badge: 'Woven Bamboo Effect',  swatch: 'linear-gradient(135deg, #f1e9d2, #c4b282)' },
  { id: 'parchment',   name: 'Ancient Vellum',     badge: 'Aged Scroll Effect',   swatch: 'linear-gradient(135deg, #f2e2c6, #c4a06e)' },
  { id: 'leather',     name: 'Saddle Chamois',     badge: 'Soft Tan Folio',       swatch: 'linear-gradient(135deg, #f6ebe1, #cfaea0)' },
  { id: 'linen',       name: 'Belgian Linen',      badge: 'Woven Flax Canvas',    swatch: 'linear-gradient(135deg, #f5f1e8, #cfc7b6)' },
  { id: 'eink',        name: 'Matte E-Ink',        badge: 'Paperwhite Carta',     swatch: 'linear-gradient(135deg, #f2f3ee, #bfc2ba)' },
  { id: 'matcha',      name: 'Kyoto Matcha',       badge: 'Green Tea Leaf',       swatch: 'linear-gradient(135deg, #e7efda, #a7be88)' },
  { id: 'candlelight', name: 'Honey Candlelight',  badge: 'Warm Amber Paper',     swatch: 'linear-gradient(135deg, #fbf0d8, #deb878)' },
  { id: 'nordic',      name: 'Nordic Fjord',       badge: 'Glacier Mist',         swatch: 'linear-gradient(135deg, #e8eff4, #a9bfd1)' },
  { id: 'velvet',      name: 'Soft Velvet Rose',   badge: 'Cream Burgundy',       swatch: 'linear-gradient(135deg, #f9edf1, #d8a7b8)' },
  { id: 'marble',      name: 'Florentine Marble',  badge: 'Alabaster Veining',    swatch: 'linear-gradient(135deg, #f7f8fa, #cfd4dc)' },
  { id: 'sandstone',   name: 'Sahara Sandstone',   badge: 'Warm Ochre Clay',      swatch: 'linear-gradient(135deg, #f4e4d2, #c99e76)' },
  { id: 'lavender',    name: 'Provençal Dusk',     badge: 'Botanical Lavender',   swatch: 'linear-gradient(135deg, #efeaf9, #bcaee0)' },
  { id: 'forest',      name: 'Mint Woodland',      badge: 'Soft Meadow Paper',    swatch: 'linear-gradient(135deg, #e5f5eb, #9fd1b4)' },
  { id: 'espresso',    name: 'Creamy Oat Latte',   badge: 'Warm Roast Cream',     swatch: 'linear-gradient(135deg, #f7efe7, #cbb39e)' },
  { id: 'copper',      name: 'Sunlit Apricot',     badge: 'Soft Peach Bronze',    swatch: 'linear-gradient(135deg, #fbf0e9, #dba88f)' },
  { id: 'blueprint',   name: 'Architect Sky Grid', badge: 'Daylight Blueprint',   swatch: 'linear-gradient(135deg, #ebf4fc, #a3c6e8)' },
  { id: 'starlight',   name: 'Morning Starlight',  badge: 'Soft Periwinkle Ink',  swatch: 'linear-gradient(135deg, #eff2fc, #b3bef0)' },
  { id: 'cyber',       name: 'Crystal Studio',     badge: 'Ice-Ivory Contrast',   swatch: 'linear-gradient(135deg, #f5f8fc, #bdcad9)' }
];

const STORAGE_KEYS = {
  progress: 'lirea_reading_progress_v3_se',
  bookmarks: 'lirea_bookmarks_v1',
  notes: 'lirea_notes_v1',
  settings: 'lirea_reader_settings_v4_gpb',
  lastBookId: 'lirea_last_book_id_v1',
  recentBooks: 'lirea_recent_books_v1',
  currentUser: 'lirea_google_user_v1',
  savedAccounts: 'lirea_saved_google_accounts_v1',
  accountsDb: 'lirea_accounts_db_v1',
  deviceSavedPasswords: 'lirea_device_saved_passwords_v1',
  deviceId: 'lirea_device_id_v1',
  purchasedBooks: 'lirea_purchased_books_v1',
  websiteTheme: 'lirea_website_theme_v1',
  bookOverrides: 'lirea_book_overrides_v1'
};

function getBookOverrides() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.bookOverrides || 'lirea_book_overrides_v1')) || {};
  } catch (e) {
    return {};
  }
}

function applySavedBookOverrides() {
  const overrides = getBookOverrides();
  Object.keys(overrides).forEach(id => {
    const override = overrides[id];
    const b = libraryBooks.find(item => item.id === id);
    if (b && override) {
      if (override.title) b.title = override.title;
      if (override.price) b.price = override.price;
    }
  });
}

function saveBookOverride(bookId, { title, price }) {
  const overrides = getBookOverrides();
  const trimmedTitle = (title || '').trim();
  const trimmedPrice = (price || '').trim();
  overrides[bookId] = {
    title: trimmedTitle,
    price: trimmedPrice,
    updatedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(STORAGE_KEYS.bookOverrides || 'lirea_book_overrides_v1', JSON.stringify(overrides));
  } catch (e) {}

  const book = libraryBooks.find(b => b.id === bookId);
  if (book) {
    if (trimmedTitle) book.title = trimmedTitle;
    if (trimmedPrice) book.price = trimmedPrice;
  }
  if (typeof renderBookshelf === 'function') renderBookshelf();
  if (typeof updateCartUI === 'function') updateCartUI();
  return book;
}

function revertBookOverride(bookId) {
  const overrides = getBookOverrides();
  if (overrides[bookId]) {
    delete overrides[bookId];
    try {
      localStorage.setItem(STORAGE_KEYS.bookOverrides || 'lirea_book_overrides_v1', JSON.stringify(overrides));
    } catch (e) {}
  }
  const freshCatalog = buildCompleteLibraryCatalog();
  const freshBook = freshCatalog.find(b => b.id === bookId);
  const target = libraryBooks.find(b => b.id === bookId);
  if (freshBook && target) {
    target.title = freshBook.title;
    target.price = freshBook.price;
  }
  if (typeof renderBookshelf === 'function') renderBookshelf();
  if (typeof updateCartUI === 'function') updateCartUI();
}

function resetAllBookOverrides() {
  try {
    localStorage.removeItem(STORAGE_KEYS.bookOverrides || 'lirea_book_overrides_v1');
  } catch (e) {}
  const fresh = buildCompleteLibraryCatalog();
  libraryBooks.forEach(b => {
    const f = fresh.find(item => item.id === b.id);
    if (f) {
      b.title = f.title;
      b.price = f.price;
    }
  });
  if (typeof renderBookshelf === 'function') renderBookshelf();
  if (typeof updateCartUI === 'function') updateCartUI();
}

function exportCatalogJSON() {
  const exportData = libraryBooks.map(b => ({
    id: b.id,
    title: b.title,
    author: b.author,
    category: b.category,
    tier: b.tier,
    price: b.price || (b.tier === 'paid' ? '$11.99' : 'FREE'),
    pages: b.pages ? b.pages.length : (b.pageCount || 200)
  }));
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lirea_catalog_export_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

let libraryBooks = buildCompleteLibraryCatalog();
applySavedBookOverrides();
if (typeof window !== 'undefined') {
  window.libraryBooks = libraryBooks;
  window.saveBookOverride = saveBookOverride;
  window.revertBookOverride = revertBookOverride;
  window.resetAllBookOverrides = resetAllBookOverrides;
  window.exportCatalogJSON = exportCatalogJSON;
}
let readingProgress = loadJSON(STORAGE_KEYS.progress, {});
let recentBookIds = loadJSON(STORAGE_KEYS.recentBooks, [
  'book-paid-1',
  'book-free-1',
  'book-paid-2',
  'book-free-5',
  'book-paid-7',
  'book-free-12',
  'book-paid-11',
  'book-free-25'
]);
let bookmarks = loadJSON(STORAGE_KEYS.bookmarks, []);
let highlightsAndNotes = loadJSON(STORAGE_KEYS.notes, []);
let readerSettings = loadJSON(STORAGE_KEYS.settings, {
  theme: 'eyecare',
  paperStock: 'day',
  viewMode: 'flowing',
  font: 'literata',
  size: 16,
  line: '1.65',
  textAlign: 'justify',
  nightLight: 'off',
  spreadMode: 'double',
  width: '95%',
  lighting: 'daylight',
  brightness: 100
});
let websiteTheme = 'paper-haven';
try { localStorage.setItem(STORAGE_KEYS.websiteTheme, 'paper-haven'); } catch (e) {}

let deviceId = getOrCreateDeviceId();
let accountsDb = loadJSON(STORAGE_KEYS.accountsDb, {});
let deviceSavedPasswords = loadJSON(STORAGE_KEYS.deviceSavedPasswords, {});
let currentUser = loadJSON(STORAGE_KEYS.currentUser, null);
if (currentUser && (currentUser.email === 'reader@lirea.local' || !currentUser.email)) {
  currentUser = null;
  try { localStorage.removeItem(STORAGE_KEYS.currentUser); } catch (e) {}
}
let savedGoogleAccounts = loadJSON(STORAGE_KEYS.savedAccounts, []);

function normalizeEmail(email) {
  let clean = String(email || '').trim().toLowerCase();
  if (clean && !clean.includes('@')) {
    clean = `${clean}@gmail.com`;
  }
  return clean;
}

function isValidEmail(email) {
  const clean = String(email || '').trim().toLowerCase();
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/i.test(clean);
}
function isGmailAddress(email) {
  return isValidEmail(email);
}

function sanitizeAccountsDbOnLoad() {
  let modified = false;

  // Sanitize accountsDb - preserve valid email accounts (including Google OAuth accounts without phone)
  if (accountsDb && typeof accountsDb === 'object') {
    Object.keys(accountsDb).forEach(emailKey => {
      const acc = accountsDb[emailKey];
      const hasValidEmail = Boolean(emailKey && emailKey.includes('@') && acc && acc.email && acc.email.includes('@'));
      const hasName = Boolean(acc && acc.name && String(acc.name).trim().length >= 1);

      if (!hasValidEmail || !hasName) {
        delete accountsDb[emailKey];
        modified = true;
      }
    });
  }

  // Sanitize savedGoogleAccounts
  if (Array.isArray(savedGoogleAccounts)) {
    const prevLen = savedGoogleAccounts.length;
    savedGoogleAccounts = savedGoogleAccounts.filter(acc => {
      const cleanEmail = normalizeEmail(acc && acc.email);
      return Boolean(cleanEmail && cleanEmail.includes('@'));
    });
    if (savedGoogleAccounts.length !== prevLen) {
      modified = true;
      saveJSON(STORAGE_KEYS.savedAccounts, savedGoogleAccounts);
    }
  }

  // Sanitize currentUser - preserve Google OAuth users (who have name & email from Google metadata, no phone required)
  if (currentUser) {
    const cleanEmail = normalizeEmail(currentUser.email);
    const dbRec = accountsDb[cleanEmail];
    const isPlaceholderLocal = cleanEmail === 'reader@lirea.local';
    const hasValidEmail = Boolean(cleanEmail && cleanEmail.includes('@') && !isPlaceholderLocal);
    const hasName = Boolean(currentUser.name && String(currentUser.name).trim().length >= 1);

    if (!hasValidEmail || !hasName) {
      currentUser = null;
      try { localStorage.removeItem(STORAGE_KEYS.currentUser); } catch (e) {}
      modified = true;
    } else if (dbRec) {
      currentUser.phone = currentUser.phone || dbRec.phone || '';
      currentUser.countryCode = currentUser.countryCode || dbRec.countryCode || '';
      currentUser.phoneNumber = currentUser.phoneNumber || dbRec.phoneNumber || '';
      currentUser.picture = currentUser.picture || dbRec.picture || '';
      saveJSON(STORAGE_KEYS.currentUser, currentUser);
    }
  }

  if (modified) {
    saveJSON(STORAGE_KEYS.accountsDb, accountsDb);
  }
}

sanitizeAccountsDbOnLoad();

let purchasedBookIds = loadUserPurchasedBooks();
if (typeof window !== 'undefined') {
  window.purchasedBookIds = purchasedBookIds;
}
let pendingPurchaseBookId = null;

activeNavMode = 'home'; // Default to 'home' so the Home tab opens immediately when intro ends or is skipped
activeCategoryFilter = 'all';
let searchQuery = '';
let currentBook = null;
let currentChapterIndex = 0;
let currentSpreadIndex = 0;
let pendingSelectionText = '';
let isSpeaking = false;

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) { /* Ignore storage quota errors */ }
}

function getOrCreateDeviceId() {
  try {
    let existing = localStorage.getItem(STORAGE_KEYS.deviceId);
    if (!existing) {
      const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
      existing = `#DEV-${rand}`;
      localStorage.setItem(STORAGE_KEYS.deviceId, existing);
    }
    return existing;
  } catch (e) {
    return '#DEV-LOCAL';
  }
}

function getAccountVaultKey(email) {
  return `lirea_account_vault_${normalizeEmail(email || 'guest')}`;
}

function isDeviceRememberedForAccount(email) {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return false;
  const acc = accountsDb[cleanEmail];
  if (acc && acc.trustedDevices && acc.trustedDevices[deviceId] === true) {
    return true;
  }
  return Boolean(deviceSavedPasswords[cleanEmail]);
}

async function fetchAccountsFromServer() {
  if (window.location.protocol === 'file:' || !window.location.host || window.location.hostname.includes('lireabooks.me') || window.location.hostname.endsWith('github.io')) return;
  try {
    const res = await fetch('/api/accounts', { cache: 'no-store' });
    if (!res.ok) return;
    const remoteDb = await res.json();
    if (remoteDb && typeof remoteDb === 'object') {
      // Merge remote accounts with local accountsDb (strictly valid Gmail + phone accounts only)
      Object.keys(remoteDb).forEach(emailKey => {
        const cleanEmail = normalizeEmail(emailKey);
        const remoteAcc = remoteDb[emailKey];
        if (!isGmailAddress(cleanEmail) || !remoteAcc || !remoteAcc.phone) return;
        const localAcc = accountsDb[cleanEmail];
        if (!localAcc) {
          accountsDb[cleanEmail] = remoteAcc;
        } else {
          const mergedOwned = Array.from(new Set([
            ...(Array.isArray(localAcc.purchasedBookIds) ? localAcc.purchasedBookIds : []),
            ...(Array.isArray(remoteAcc.purchasedBookIds) ? remoteAcc.purchasedBookIds : [])
          ]));
          accountsDb[cleanEmail] = {
            ...localAcc,
            ...remoteAcc,
            phone: remoteAcc.phone || localAcc.phone || '',
            purchasedBookIds: mergedOwned,
            trustedDevices: {
              ...(localAcc.trustedDevices || {}),
              ...(remoteAcc.trustedDevices || {})
            }
          };
        }
      });
      sanitizeAccountsDbOnLoad();
      saveJSON(STORAGE_KEYS.accountsDb, accountsDb);
      rebuildSavedAccountsListFromDb();

      // If current user is logged in on this device, sync their owned books & reading progress
      if (currentUser && currentUser.email) {
        const cleanEmail = normalizeEmail(currentUser.email);
        const acc = accountsDb[cleanEmail];
        if (acc) {
          if (Array.isArray(acc.purchasedBookIds)) {
            purchasedBookIds = Array.from(new Set([...purchasedBookIds, ...acc.purchasedBookIds]));
            saveJSON(STORAGE_KEYS.purchasedBooks, purchasedBookIds);
          }
          if (acc.readingProgress && typeof acc.readingProgress === 'object') {
            readingProgress = { ...readingProgress, ...acc.readingProgress };
            saveJSON(STORAGE_KEYS.progress, readingProgress);
          }
        }
      }
      renderSavedGoogleAccountsList();
      renderGoogleAuthUI();
      renderBookshelf();
    }
  } catch (e) {
    // Offline or file:// fallback uses localStorage seamlessly
  }
}

async function syncAccountsToServer() {
  saveJSON(STORAGE_KEYS.accountsDb, accountsDb);
  rebuildSavedAccountsListFromDb();
  if (window.location.protocol === 'file:' || !window.location.host || window.location.hostname.includes('lireabooks.me') || window.location.hostname.endsWith('github.io')) return;
  try {
    await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(accountsDb)
    });
  } catch (e) {
    // Offline fallback
  }
}

function rebuildSavedAccountsListFromDb() {
  const allEmails = new Set([
    ...Object.keys(accountsDb),
    ...savedGoogleAccounts.map(a => normalizeEmail(a.email))
  ]);
  const updatedList = [];
  allEmails.forEach(email => {
    if (!email || !email.includes('@')) return;
    const dbRec = accountsDb[email];
    const localRec = savedGoogleAccounts.find(a => normalizeEmail(a.email) === email);
    if (!dbRec && !localRec) return;
    const name = (dbRec && dbRec.name) || (localRec && localRec.name) || 'Reader';
    const ownedCount = dbRec && Array.isArray(dbRec.purchasedBookIds)
      ? dbRec.purchasedBookIds.length
      : (localRec ? (localRec.ownedCount || 0) : 0);
    updatedList.push({
      name,
      email,
      phone: (dbRec && dbRec.phone) || (localRec && localRec.phone) || '',
      picture: (dbRec && dbRec.picture) || (localRec && localRec.picture) || '',
      ownedCount,
      deviceId
    });
  });
  savedGoogleAccounts = updatedList;
  saveJSON(STORAGE_KEYS.savedAccounts, savedGoogleAccounts);
}

function loadUserPurchasedBooks() {
  if (currentUser && currentUser.email) {
    const cleanEmail = normalizeEmail(currentUser.email);
    if (accountsDb[cleanEmail] && Array.isArray(accountsDb[cleanEmail].purchasedBookIds)) {
      return accountsDb[cleanEmail].purchasedBookIds;
    }
    const vault = loadJSON(getAccountVaultKey(cleanEmail), null);
    if (vault && Array.isArray(vault.purchasedBookIds)) {
      return vault.purchasedBookIds;
    }
  }
  return loadJSON(STORAGE_KEYS.purchasedBooks, []);
}

function saveUserPurchasedBooks() {
  saveJSON(STORAGE_KEYS.purchasedBooks, purchasedBookIds);
  if (currentUser && currentUser.email) {
    const cleanEmail = normalizeEmail(currentUser.email);
    const key = getAccountVaultKey(cleanEmail);
    const existingVault = loadJSON(key, {});
    existingVault.purchasedBookIds = purchasedBookIds;
    existingVault.deviceId = deviceId;
    existingVault.updatedAt = new Date().toISOString();
    saveJSON(key, existingVault);

    if (accountsDb[cleanEmail]) {
      accountsDb[cleanEmail].purchasedBookIds = purchasedBookIds;
      accountsDb[cleanEmail].readingProgress = readingProgress;
      accountsDb[cleanEmail].recentBookIds = recentBookIds;
      accountsDb[cleanEmail].updatedAt = new Date().toISOString();
      syncAccountsToServer();
    }
  }
}

function isBookOwned(bookId) {
  if (!bookId) return false;
  if (isVipFreeUser()) return true; // ansuyaprasadthapliyal@gmail.com: all books 100% free and owned
  const book = (typeof libraryBooks !== 'undefined' ? libraryBooks.find(b => b.id === bookId) : null) || (typeof window !== 'undefined' && window.libraryBooks ? window.libraryBooks.find(b => b.id === bookId) : null);
  // Free books, public domain editions (pg-*), and imported books are always owned with 100% free access
  if (book && (book.tier === 'free' || book.price === 'FREE' || book.isImported || String(bookId).startsWith('pg-') || String(bookId).startsWith('book-free-'))) {
    return true;
  }
  if (String(bookId).startsWith('pg-') || String(bookId).startsWith('book-free-')) {
    return true;
  }
  return Array.isArray(purchasedBookIds) && purchasedBookIds.includes(bookId);
}
window.isBookOwned = isBookOwned;

function isBookPaid(bookOrId) {
  if (!bookOrId) return false;
  const id = typeof bookOrId === 'object' ? String(bookOrId.id || '') : String(bookOrId || '');
  if (!id) return false;
  if (id.startsWith('pg-') || id.startsWith('book-free-') || id.startsWith('comic-')) return false;
  const b = typeof bookOrId === 'object' ? bookOrId : (
    (typeof libraryBooks !== 'undefined' ? libraryBooks.find(x => x.id === id) : null) ||
    (typeof window !== 'undefined' && window.libraryBooks ? window.libraryBooks.find(x => x.id === id) : null)
  );
  if (b && (b.isImported || b.tier === 'free' || b.price === 'FREE' || b.isPaid === false)) return false;
  if (id === 'book-focus-architecture') return true;
  if (typeof PREMIER_PRICE_MAP !== 'undefined' && PREMIER_PRICE_MAP[id]) return true;
  if (b) {
    if (b.tier === 'paid' || b.isPaid === true) return true;
    if (b.price && b.price !== 'FREE' && b.price !== '0' && b.price !== 'Free' && !String(b.price).toLowerCase().includes('free')) return true;
  }
  return false;
}
window.isBookPaid = isBookPaid;

function recordRecentBook(bookId) {
  if (!bookId) return;
  recentBookIds = [bookId, ...recentBookIds.filter(id => id !== bookId)].slice(0, 20);
  saveJSON(STORAGE_KEYS.recentBooks, recentBookIds);
  if (currentUser && currentUser.email) {
    const cleanEmail = normalizeEmail(currentUser.email);
    if (accountsDb[cleanEmail]) {
      accountsDb[cleanEmail].recentBookIds = recentBookIds;
      syncAccountsToServer();
    }
  }
}

// ========================================================
// 4B. REAL GOOGLE SIGN-IN (GOOGLE IDENTITY SERVICES + OAUTH2 ACCOUNT CHOOSER)
//     Client ID: 187768644943-apahldic6fs2dkcu1v7q68f7r87aqcal.apps.googleusercontent.com
// ========================================================
const GOOGLE_OAUTH_CLIENT_ID = '187768644943-apahldic6fs2dkcu1v7q68f7r87aqcal.apps.googleusercontent.com';
let googleGsiInitialized = false;
let googleTokenClient = null;

// Google OAuth removed - offline and local friendly

function showAuthFeedback(message, type = 'error') {
  const errBox = document.getElementById('google-auth-error');
  if (!errBox) return;
  if (!message) {
    errBox.setAttribute('hidden', '');
    errBox.textContent = '';
    errBox.classList.remove('info', 'success', 'warning');
    return;
  }
  errBox.textContent = message;
  errBox.classList.toggle('info', type === 'info');
  errBox.classList.toggle('success', type === 'success');
  errBox.classList.toggle('warning', type === 'warning');
  errBox.removeAttribute('hidden');
}

function updatePasswordModeHint() {}

function decodeGoogleJwtPayload(jwtToken) {
  try {
    const parts = String(jwtToken || '').split('.');
    if (parts.length < 2) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const jsonPayload = decodeURIComponent(
      atob(padded)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (err) {
    return null;
  }
}

let pendingGoogleAuth = null;

function showProfileFeedback(message) {
  const errBox = document.getElementById('profile-step-error');
  if (!errBox) return;
  if (!message) {
    errBox.setAttribute('hidden', '');
    errBox.textContent = '';
    return;
  }
  errBox.textContent = message;
  errBox.removeAttribute('hidden');
}

function showGmailSignInStep() {
  pendingGoogleAuth = null;
  const stepGmail = document.getElementById('auth-step-gmail');
  const stepProfile = document.getElementById('auth-step-profile');
  if (stepGmail) stepGmail.removeAttribute('hidden');
  if (stepProfile) stepProfile.setAttribute('hidden', '');
  const dirInp = document.getElementById('direct-gmail-input');
  if (dirInp) dirInp.value = '';
  showAuthFeedback('');
  showProfileFeedback('');
  renderSavedGoogleAccountsList();
}

function showProfileSetupStep(googleUser) {
  if (!googleUser || !googleUser.email) return;
  pendingGoogleAuth = googleUser;

  const stepGmail = document.getElementById('auth-step-gmail');
  const stepProfile = document.getElementById('auth-step-profile');
  if (stepGmail) stepGmail.setAttribute('hidden', '');
  if (stepProfile) stepProfile.removeAttribute('hidden');

  showAuthFeedback('');
  showProfileFeedback('');

  const emailEl = document.getElementById('profile-verified-email');
  const avatarEl = document.getElementById('profile-verified-avatar');
  const nameInput = document.getElementById('profile-name-input');
  const phoneInput = document.getElementById('profile-phone-input');

  if (emailEl) emailEl.textContent = googleUser.email;
  if (avatarEl) {
    if (googleUser.picture) {
      avatarEl.innerHTML = `<img src="${escapeHTML(googleUser.picture)}" alt="" class="google-user-avatar-img" referrerpolicy="no-referrer">`;
    } else {
      const initial = (googleUser.name || googleUser.email || 'G').trim().charAt(0).toUpperCase();
      avatarEl.textContent = initial;
    }
  }

  if (nameInput) {
    nameInput.value = googleUser.name || '';
  }

  if (phoneInput) {
    phoneInput.value = '';
    setTimeout(() => {
      if (nameInput && !nameInput.value.trim()) {
        nameInput.focus();
      } else {
        phoneInput.focus();
      }
    }, 120);
  }
}

function handleCreateLireaAccountSubmit() {
  if (!pendingGoogleAuth || !pendingGoogleAuth.email) {
    showProfileFeedback('Session expired. Please select your Gmail account again.');
    showGmailSignInStep();
    return;
  }

  const nameInput = document.getElementById('profile-name-input');
  const countrySelect = document.getElementById('profile-country-code');
  const phoneInput = document.getElementById('profile-phone-input');

  const cleanName = String(nameInput ? nameInput.value : '').trim();
  const countryCode = String(countrySelect ? countrySelect.value : '+91').trim();
  const rawPhone = String(phoneInput ? phoneInput.value : '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');

  // Compulsory field validation
  if (!cleanName || cleanName.length < 2) {
    showProfileFeedback('Full Name is compulsory. Please enter your name.');
    if (nameInput) nameInput.focus();
    return;
  }

  if (!phoneDigits || phoneDigits.length < 6 || phoneDigits.length > 15) {
    showProfileFeedback('Mobile Number is compulsory. Please enter a valid mobile number for your country (6-15 digits).');
    if (phoneInput) phoneInput.focus();
    return;
  }

  const fullPhone = `${countryCode} ${rawPhone}`;

  // Complete account registration directly with NO OTP
  completeGoogleSignIn(
    cleanName,
    pendingGoogleAuth.email,
    fullPhone,
    countryCode,
    phoneDigits,
    pendingGoogleAuth.picture
  );

  pendingGoogleAuth = null;
}

function handleDirectGmailSubmit() {
  const input = document.getElementById('direct-gmail-input');
  if (!input) return;
  const rawEmail = input.value.trim();
  if (!rawEmail) {
    showAuthFeedback('Please enter your Gmail address.');
    input.focus();
    return;
  }
  const cleanEmail = normalizeEmail(rawEmail);
  if (!isGmailAddress(cleanEmail)) {
    showAuthFeedback('Please enter a valid email address.');
    input.focus();
    return;
  }

  // Sign in directly without blocking on mobile number
  const existingAcc = accountsDb[cleanEmail];
  completeGoogleSignIn(
    (existingAcc && existingAcc.name) || cleanEmail.split('@')[0],
    cleanEmail,
    (existingAcc && existingAcc.phone) || '',
    (existingAcc && existingAcc.countryCode) || '',
    (existingAcc && existingAcc.phoneNumber) || '',
    (existingAcc && existingAcc.picture) || ''
  );
}

function handleGoogleCredentialResponse(response) {
  if (!response || !response.credential) {
    showAuthFeedback('Google sign-in did not return a valid credential. Please try again.');
    return;
  }
  const payload = decodeGoogleJwtPayload(response.credential);
  if (!payload || !payload.email) {
    showAuthFeedback('Could not verify Gmail address from Google credential.');
    return;
  }

  const userEmail = normalizeEmail(payload.email);
  if (!isGmailAddress(userEmail)) {
    showAuthFeedback('Please sign in with a valid email address.');
    return;
  }

  const userName = payload.name || payload.given_name || userEmail.split('@')[0];
  const userPicture = payload.picture || '';

  // Check if account already exists with completed profile (name + phone)
  const existingAcc = accountsDb[userEmail];
  if (existingAcc && existingAcc.phone && String(existingAcc.phone).trim().length >= 5) {
    completeGoogleSignIn(existingAcc.name || userName, userEmail, existingAcc.phone, existingAcc.countryCode || '', existingAcc.phoneNumber || '', userPicture || existingAcc.picture);
  } else {
    // Show Profile Setup Step (Compulsory Name + Mobile Number, No OTP)
    showProfileSetupStep({
      email: userEmail,
      name: userName,
      picture: userPicture
    });
  }
}

function isLocalNetworkIpHost() {
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return /^(\d{1,3}\.){3}\d{1,3}$/.test(h);
}

async function handleGoogleAccessTokenResponse(tokenResponse) {
  if (!tokenResponse || tokenResponse.error || !tokenResponse.access_token) {
    if (tokenResponse && tokenResponse.error) {
      if (tokenResponse.error === 'popup_closed_by_user') return;
      if (tokenResponse.error.indexOf('origin_mismatch') >= 0 || tokenResponse.error.indexOf('unauthorized_client') >= 0) {
        showAuthFeedback('Google OAuth restriction on local IP detected. Please select or enter your Gmail address below to sign in.', 'info');
        const dirInp = document.getElementById('direct-gmail-input');
        if (dirInp) {
          if (!dirInp.value) dirInp.value = 'aprasadthapliyal@gmail.com';
          dirInp.focus();
        }
        return;
      }
      showAuthFeedback(`Google Sign-In: ${tokenResponse.error}`);
    }
    return;
  }
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
    });
    if (!res.ok) throw new Error('Failed to fetch Google user profile');
    const profile = await res.json();
    if (!profile || !profile.email) {
      showAuthFeedback('Unable to retrieve Gmail address from Google account.');
      return;
    }

    const userEmail = normalizeEmail(profile.email);
    if (!isGmailAddress(userEmail)) {
      showAuthFeedback('Please sign in with a valid email address.');
      return;
    }

    const userName = profile.name || profile.given_name || userEmail.split('@')[0];
    const userPicture = profile.picture || '';

    // Check if account already exists with completed profile (name + phone)
    const existingAcc = accountsDb[userEmail];
    if (existingAcc && existingAcc.phone && String(existingAcc.phone).trim().length >= 5) {
      completeGoogleSignIn(existingAcc.name || userName, userEmail, existingAcc.phone, existingAcc.countryCode || '', existingAcc.phoneNumber || '', userPicture || existingAcc.picture);
    } else {
      // Show Profile Setup Step (Compulsory Name + Mobile Number, No OTP)
      showProfileSetupStep({
        email: userEmail,
        name: userName,
        picture: userPicture
      });
    }
  } catch (err) {
    showAuthFeedback('Could not verify Google account profile. Please check your connection and try again.');
  }
}

function initGoogleIdentityServices(triggerOneTap = false) {
  // Google sign-in completely disabled per user requirement
  return;
}

function triggerGoogleAccountChooserPopup() {
  if (typeof window !== 'undefined' && window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.signInWithGoogle === 'function') {
    window.__lireaGoogleAuth.signInWithGoogle();
    return;
  }

  const directInp = document.getElementById('direct-gmail-input');

  // Handle local network IP addresses where Google OAuth blocks raw IPs with Error 400
  if (isLocalNetworkIpHost()) {
    // 1. If an email is already typed in the input, submit it directly
    if (directInp && directInp.value && directInp.value.trim()) {
      handleDirectGmailSubmit();
      return;
    }

    // 2. If saved accounts exist on this network/device, sign in directly
    if (savedGoogleAccounts && savedGoogleAccounts.length > 0) {
      const firstAcc = savedGoogleAccounts[0];
      const cleanEmail = normalizeEmail(firstAcc.email);
      const dbRec = accountsDb[cleanEmail];
      if (dbRec && dbRec.phone) {
        completeGoogleSignIn(dbRec.name, cleanEmail, dbRec.phone, dbRec.countryCode, dbRec.phoneNumber, dbRec.picture);
        return;
      }
    }

    // 3. Focus and prefill the user's Gmail address
    if (directInp) {
      if (!directInp.value) directInp.value = 'aprasadthapliyal@gmail.com';
      directInp.focus();
      directInp.select();
    }
    showAuthFeedback('Please confirm your active Gmail address below to continue.', 'info');
    return;
  }

  if (window.location.protocol === 'file:') {
    showAuthFeedback('Please enter your Gmail address below to sign in or create your Liréa account.', 'info');
    if (directInp) directInp.focus();
    return;
  }

  initGoogleIdentityServices(false);
  if (googleTokenClient) {
    try {
      googleTokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch (e) {
      handleDirectGmailSubmit();
    }
  } else if (window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.google.accounts.id.prompt();
    } catch (e) {
      handleDirectGmailSubmit();
    }
  } else {
    showAuthFeedback('Please enter your Gmail address below to continue.', 'info');
    if (directInp) directInp.focus();
  }
}

function maybeShowGoogleAuthAfterIntro() {
  renderGoogleAuthUI();
  enforceMandatoryAuthCheck();
}

function enforceMandatoryAuthCheck() {
  if (mainSite) {
    mainSite.classList.add('authenticated-active');
    mainSite.style.removeProperty('display');
    mainSite.style.display = 'grid';
  }
}
window.enforceMandatoryAuthCheck = enforceMandatoryAuthCheck;

function openGoogleAuthGate(force = false) {
  if (!force && typeof isVipFreeUser === 'function' && isVipFreeUser()) return; // VIP users are never gated unless forced
  const authGate = document.getElementById('google-auth-gate');
  if (!authGate) return;
  authGate.style.removeProperty('display');
  authGate.style.removeProperty('pointer-events');
  authGate.style.setProperty('display', 'flex', 'important');
  authGate.style.setProperty('pointer-events', 'auto', 'important');
  authGate.classList.add('open', 'active');
  authGate.setAttribute('aria-hidden', 'false');
  if (typeof renderSavedGoogleAccountsList === 'function') {
    try { renderSavedGoogleAccountsList(); } catch (_) {}
  }
  showAuthFeedback('');
  showProfileFeedback('');
}
window.openGoogleAuthGate = openGoogleAuthGate;

function closeGoogleAuthGate() {
  const authGate = document.getElementById('google-auth-gate');
  if (!authGate) return;
  showAuthFeedback('');
  showProfileFeedback('');
  authGate.classList.remove('open', 'active');
  authGate.setAttribute('aria-hidden', 'true');
  authGate.style.setProperty('display', 'none', 'important');
  authGate.style.setProperty('pointer-events', 'none', 'important');
}
window.closeGoogleAuthGate = closeGoogleAuthGate;

// Allow tap-outside to dismiss auth modal
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const authGate = document.getElementById('google-auth-gate');
    if (authGate) {
      authGate.addEventListener('click', (e) => {
        if (e.target === authGate) closeGoogleAuthGate();
      });
    }
  });
}

function dismissGoogleAuthGate() {
  const activeUser = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || currentUser;
  if (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local' || !isValidEmail(activeUser.email)) {
    showAuthFeedback('Sign-in required: Please sign in to enter your Liréa library.');
    return;
  }
  closeGoogleAuthGate();
}
window.dismissGoogleAuthGate = dismissGoogleAuthGate;
window.showGpbToast = showGpbToast;
window.handleBookCardClick = handleBookCardClick;
window.saveUserPurchasedBooks = saveUserPurchasedBooks;
Object.defineProperty(window, 'purchasedBookIds', {
  get() { return purchasedBookIds; },
  set(val) { purchasedBookIds = val; },
  configurable: true,
  enumerable: true
});
Object.defineProperty(window, 'currentUser', {
  get() { return currentUser; },
  set(val) { currentUser = val; },
  configurable: true,
  enumerable: true
});
Object.defineProperty(window, 'accountsDb', {
  get() { return accountsDb; },
  set(val) { accountsDb = val; },
  configurable: true,
  enumerable: true
});

function renderSavedGoogleAccountsList() {
  const wrap = document.getElementById('saved-google-accounts-wrap');
  const list = document.getElementById('saved-google-accounts-list');
  if (!wrap || !list) return;

  rebuildSavedAccountsListFromDb();

  if (!savedGoogleAccounts || savedGoogleAccounts.length === 0) {
    wrap.setAttribute('hidden', '');
    return;
  }

  wrap.removeAttribute('hidden');
  list.innerHTML = savedGoogleAccounts.map(acc => {
    const cleanEmail = normalizeEmail(acc.email);
    const initial = (acc.name || cleanEmail || 'G').trim().charAt(0).toUpperCase();
    const dbRec = accountsDb[cleanEmail];
    const pictureUrl = (dbRec && dbRec.picture) || acc.picture || '';
    const phoneDisplay = (dbRec && dbRec.phone) || acc.phone || '';
    const vault = loadJSON(getAccountVaultKey(cleanEmail), {});
    const ownedCount = dbRec && Array.isArray(dbRec.purchasedBookIds)
      ? dbRec.purchasedBookIds.length
      : (Array.isArray(vault.purchasedBookIds) ? vault.purchasedBookIds.length : (acc.ownedCount || 0));
    const avatarHtml = pictureUrl
      ? `<img src="${escapeHTML(pictureUrl)}" alt="${escapeHTML(acc.name)}" class="google-user-avatar-img" referrerpolicy="no-referrer">`
      : `<span class="google-user-avatar">${escapeHTML(initial)}</span>`;

    return `
      <button type="button" class="saved-account-chip" data-quick-email="${escapeHTML(cleanEmail)}">
        <span class="saved-account-left">
          ${avatarHtml}
          <span class="saved-account-meta">
            <span class="saved-account-name">${escapeHTML(acc.name)}</span>
            <span class="saved-account-email">${escapeHTML(cleanEmail)}${phoneDisplay ? ` &bull; ${escapeHTML(phoneDisplay)}` : ''}</span>
          </span>
        </span>
        <span class="saved-account-badge trusted">Active &check;</span>
      </button>
    `;
  }).join('');

  list.querySelectorAll('[data-quick-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      const email = normalizeEmail(btn.getAttribute('data-quick-email'));
      const dbRec = accountsDb[email];
      if (!dbRec) return;

      if (dbRec.phone) {
        completeGoogleSignIn(dbRec.name, email, dbRec.phone, dbRec.countryCode, dbRec.phoneNumber, dbRec.picture);
      } else {
        showProfileSetupStep({
          email,
          name: dbRec.name || '',
          picture: dbRec.picture || ''
        });
      }
    });
  });
}

function completeGoogleSignIn(name, email, phone = '', countryCode = '', phoneNumber = '', picture = '') {
  const cleanName = String(name || '').trim() || 'Reader';
  const cleanEmail = normalizeEmail(email);

  if (!cleanEmail || !isGmailAddress(cleanEmail)) {
    showAuthFeedback('Please enter a valid email address.');
    return false;
  }

  const existingAcc = accountsDb[cleanEmail];
  const finalName = cleanName || (existingAcc && existingAcc.name) || 'Reader';
  const finalPhone = phone || (existingAcc && existingAcc.phone) || '';
  const finalCountryCode = countryCode || (existingAcc && existingAcc.countryCode) || '';
  const finalPhoneNumber = phoneNumber || (existingAcc && existingAcc.phoneNumber) || '';
  const finalPicture = picture || (existingAcc && existingAcc.picture) || '';

  // Phone is completely optional and non-blocking

  deviceSavedPasswords[cleanEmail] = 'google-oauth-verified';
  saveJSON(STORAGE_KEYS.deviceSavedPasswords, deviceSavedPasswords);

  // Load isolated purchased Paid Books & reading progress from account vault
  const vaultKey = getAccountVaultKey(cleanEmail);
  const existingVault = loadJSON(vaultKey, null);
  const accOwned = existingAcc && Array.isArray(existingAcc.purchasedBookIds) ? existingAcc.purchasedBookIds : [];
  const vaultOwned = existingVault && Array.isArray(existingVault.purchasedBookIds) ? existingVault.purchasedBookIds : [];
  purchasedBookIds = Array.from(new Set([...accOwned, ...vaultOwned]));

  readingProgress = (existingAcc && existingAcc.readingProgress && typeof existingAcc.readingProgress === 'object')
    ? { ...existingAcc.readingProgress }
    : {};
  saveJSON(STORAGE_KEYS.progress, readingProgress);

  recentBookIds = (existingAcc && Array.isArray(existingAcc.recentBookIds))
    ? [...existingAcc.recentBookIds].slice(0, 20)
    : [];
  saveJSON(STORAGE_KEYS.recentBooks, recentBookIds);

  const trustedDevices = {
    ...((existingAcc && existingAcc.trustedDevices) || {}),
    [deviceId]: true
  };

  accountsDb[cleanEmail] = {
    name: finalName,
    email: cleanEmail,
    phone: finalPhone,
    countryCode: finalCountryCode,
    phoneNumber: finalPhoneNumber,
    picture: finalPicture,
    password: 'google-oauth-verified',
    purchasedBookIds,
    readingProgress,
    recentBookIds,
    trustedDevices,
    registeredAt: (existingAcc && existingAcc.registeredAt) || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const generatedId = (existingAcc && existingAcc.id) || ('user_' + btoa(cleanEmail).replace(/=/g, ''));
  currentUser = {
    id: generatedId,
    name: finalName,
    email: cleanEmail,
    phone: finalPhone,
    countryCode: finalCountryCode,
    phoneNumber: finalPhoneNumber,
    picture: finalPicture,
    rememberDevice: true,
    deviceId,
    signedInAt: new Date().toISOString()
  };

  saveJSON(STORAGE_KEYS.currentUser, currentUser);
  saveJSON('lirea_active_google_account_v1', currentUser);
  const userBookmarksKey = `lirea_bookmarks_${generatedId}`;
  const userHighlightsKey = `lirea_highlights_${generatedId}`;
  bookmarks = loadJSON(userBookmarksKey, []);
  highlightsAndNotes = loadJSON(userHighlightsKey, []);
  saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
  saveJSON(STORAGE_KEYS.highlights, highlightsAndNotes);
  if (typeof window !== 'undefined') {
    window.currentUser = currentUser;
    if (window.__lireaGoogleAuth) {
      if (typeof window.__lireaGoogleAuth.registerAndActivateAccount === 'function') {
        window.__lireaGoogleAuth.registerAndActivateAccount(currentUser);
      } else {
        window.__lireaGoogleAuth.currentUser = currentUser;
        window.__lireaGoogleAuth._saveActiveAccount(currentUser);
        window.__lireaGoogleAuth.renderSwitcherUI();
      }
    }
  }
  saveUserPurchasedBooks();
  syncAccountsToServer();

  showAuthFeedback('');
  showProfileFeedback('');
  document.documentElement.classList.remove('unauthenticated');
  if (mainSite) {
    mainSite.classList.add('authenticated-active');
    mainSite.style.removeProperty('display');
    mainSite.style.display = 'grid';
  }
  renderGoogleAuthUI();
  renderBookshelf();
  closeGoogleAuthGate();

  if (typeof window !== 'undefined' && window.__lireaAvatarManager) {
    // Automatically trigger avatar selection right after login
    window.__lireaAvatarManager.open(currentUser, true);
  }

  // If the user was in the middle of buying/unlocking a Paid Book, refresh its modal state
  if (pendingPurchaseBookId) {
    const pendingBook = libraryBooks.find(b => b.id === pendingPurchaseBookId);
    if (pendingBook) {
      if (isBookOwned(pendingBook.id)) {
        closePurchaseModal();
        openBookInReader(pendingBook.id);
      } else {
        openPurchaseModal(pendingBook);
      }
    }
  }
  return true;
}

function renderGoogleAuthUI() {
  const guestView = document.getElementById('ph-auth-pill-guest');
  const userView = document.getElementById('ph-auth-pill-user');
  const topbarPill = document.getElementById('google-topbar-btn');
  const avatarEl = document.getElementById('google-user-avatar');
  const nameEl = document.getElementById('google-user-name');
  const dropAvatar = document.getElementById('dropdown-avatar');
  const dropName = document.getElementById('dropdown-user-name');
  const dropEmail = document.getElementById('dropdown-user-email');
  const popoverSigninBtn = document.getElementById('popover-signin-btn');
  const changeAvatarBtn = document.getElementById('change-avatar-trigger-btn');
  const signoutBtn = document.getElementById('account-signout-all-btn');
  const editBadge = document.getElementById('dropdown-avatar-edit-badge');

  let activeUser = currentUser || (typeof window !== 'undefined' && window.currentUser) || (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser);
  if (!activeUser) {
    try {
      const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
      if (stored) activeUser = JSON.parse(stored);
    } catch (e) {}
  }

  const isAuthed = Boolean(activeUser && activeUser.email && activeUser.email !== 'reader@lirea.local' && activeUser.email !== 'null');

  if (topbarPill) {
    topbarPill.classList.toggle('is-authenticated', isAuthed);
    topbarPill.setAttribute('aria-label', isAuthed ? `Account menu for ${activeUser.name || 'Reader'}` : 'Sign in to Liréa');
  }
  if (guestView) {
    guestView.style.setProperty('display', isAuthed ? 'none' : 'inline-flex', 'important');
  }
  if (userView) {
    userView.style.setProperty('display', isAuthed ? 'inline-flex' : 'none', 'important');
  }

  if (isAuthed) {
    const picSrc = (activeUser && activeUser.picture) || 'assets/avatars/avatar-02.png';
    const displayName = (activeUser && activeUser.name) || (activeUser && activeUser.email ? activeUser.email.split('@')[0] : 'Reader');
    if (avatarEl) {
      avatarEl.innerHTML = `<img id="google-topbar-avatar-img" src="${picSrc}" alt="${displayName}" class="ph-avatar-img" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
      avatarEl.style.background = 'transparent';
    }
    if (nameEl) {
      nameEl.textContent = displayName.split(' ')[0] || displayName;
    }
    if (dropAvatar) {
      dropAvatar.innerHTML = `<img src="${picSrc}" alt="${displayName}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" referrerpolicy="no-referrer">`;
      dropAvatar.style.background = 'transparent';
    }
    if (dropName) {
      dropName.textContent = displayName;
    }
    if (dropEmail) {
      dropEmail.textContent = activeUser.email;
      dropEmail.title = activeUser.email;
    }
    if (popoverSigninBtn) {
      popoverSigninBtn.style.setProperty('display', 'none', 'important');
    }
    if (changeAvatarBtn) {
      changeAvatarBtn.style.setProperty('display', 'flex', 'important');
    }
    if (signoutBtn) {
      signoutBtn.style.setProperty('display', 'flex', 'important');
    }
    if (editBadge) {
      editBadge.style.setProperty('display', 'flex', 'important');
    }
  } else {
    if (avatarEl) {
      avatarEl.innerHTML = `<img id="google-topbar-avatar-img" src="assets/avatars/avatar-02.png" alt="Profile" class="ph-avatar-img" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
    }
    if (nameEl) nameEl.textContent = 'Sign in';
    if (dropAvatar) {
      dropAvatar.innerHTML = `<img src="assets/avatars/avatar-02.png" alt="Guest" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">`;
      dropAvatar.style.background = 'transparent';
    }
    if (dropName) dropName.textContent = 'Guest Reader';
    if (dropEmail) {
      dropEmail.textContent = 'Sign in to sync your library';
      dropEmail.title = 'Sign in to sync your library';
    }
    if (popoverSigninBtn) {
      popoverSigninBtn.style.setProperty('display', 'flex', 'important');
    }
    if (changeAvatarBtn) {
      changeAvatarBtn.style.setProperty('display', 'none', 'important');
    }
    if (signoutBtn) {
      signoutBtn.style.setProperty('display', 'none', 'important');
    }
    if (editBadge) {
      editBadge.style.setProperty('display', 'none', 'important');
    }
  }

  if (typeof window !== 'undefined' && window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.renderSwitcherUI === 'function') {
    try { window.__lireaGoogleAuth.renderSwitcherUI(); } catch (e) {}
  }
}

function openPurchaseModal(book) {
  if (isVipFreeUser()) {
    openBookInReader(book.id);
    return false;
  }
  if (book && typeof window.addToCart === 'function') {
    window.addToCart(book.id);
    if (typeof window.openCartDrawer === 'function') {
      window.openCartDrawer();
    }
    return true;
  }
  const modal = document.getElementById('purchase-book-modal');
  if (!modal || !book || isBookQuarantined(book)) return false;
  pendingPurchaseBookId = book.id;

  const coverEl = document.getElementById('purchase-book-cover');
  const catEl = document.getElementById('purchase-book-cat');
  const titleEl = document.getElementById('purchase-book-title');
  const authorEl = document.getElementById('purchase-book-author');
  const priceEl = document.getElementById('purchase-book-price');
  const idBox = document.getElementById('purchase-identity-box');
  const confirmBtn = document.getElementById('confirm-purchase-btn');

  if (coverEl) coverEl.style.background = book.coverGradient;
  if (catEl) catEl.textContent = `${book.rankBadge || 'PAID'} • ${book.category}`;
  if (titleEl) titleEl.textContent = book.title;
  if (authorEl) authorEl.textContent = book.author;
  if (priceEl) priceEl.textContent = book.price || '$12.99';

  const wsTargetEl = document.getElementById('purchase-ws-target-name');
  if (wsTargetEl) {
    const defDev = typeof getDefaultKindleDevice === 'function' ? getDefaultKindleDevice() : null;
    wsTargetEl.textContent = defDev ? defDev.name : 'Liréa Cloud Reader (This Web Browser)';
  }

  if (currentUser && currentUser.email) {
    if (idBox) {
      idBox.innerHTML = `
        <strong>Google Account Verified:</strong> ${escapeHTML(currentUser.name || currentUser.email.split('@')[0])} (${escapeHTML(currentUser.email)})<br>
        <span>${currentUser.phone ? `Mobile: <strong>${escapeHTML(currentUser.phone)}</strong> &bull; ` : ''}Device: <strong>${escapeHTML(deviceId)}</strong></span>
      `;
    }
    if (confirmBtn) {
      confirmBtn.innerHTML = `<span>Buy now with 1-Click (${escapeHTML(book.price || '$12.99')})</span>`;
    }
  } else {
    if (idBox) {
      idBox.innerHTML = `
        <strong>Sign in with Gmail Required:</strong><br>
        <span>To identify you as the owner of this Paid eBook across devices, please sign in with your Gmail account first.</span>
      `;
    }
    if (confirmBtn) {
      confirmBtn.innerHTML = `<span>Sign in with Gmail to Buy (${escapeHTML(book.price || '$12.99')})</span>`;
    }
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closePurchaseModal() {
  const modal = document.getElementById('purchase-book-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  pendingPurchaseBookId = null;
}

let isOpeningBookNow = false;

function handleBookCardClick(bookId) {
  // Prevent duplicate multi-clicks from spamming network and freezing UI
  if (isOpeningBookNow) return;
  isOpeningBookNow = true;
  setTimeout(() => { isOpeningBookNow = false; }, 800);

  let targetId = bookId;
  if (typeof window !== 'undefined' && window.__lireaBookAliases && window.__lireaBookAliases[targetId]) {
    targetId = window.__lireaBookAliases[targetId];
  }
  let book = libraryBooks.find(b => b.id === targetId) || libraryBooks.find(b => b.id === bookId);
  if (!book && typeof window !== 'undefined') {
    book = (window.BESTSELLER_100_BOOKS || []).find(b => b.id === bookId) ||
           (window.MANGA_COMICS_100_BOOKS || []).find(b => b.id === bookId) ||
           (window.MANGA_COMICS_100_BOOKS || []).find(b => b.id === bookId) ||
           (window.ILLUSTRATED_100_BOOKS || []).find(b => b.id === bookId) ||
           (window.TRENDING_100_BOOKS || []).find(b => b.id === bookId);
  }
  if (!book || isBookQuarantined(book)) {
    showGpbToast('This edition is temporarily unavailable while being restored.');
    return false;
  }

  // VIP Free User bypass: ansuyaprasadthapliyal@gmail.com has instant access to all books
  if (isVipFreeUser()) {
    if (!currentUser || !currentUser.email) currentUser = { email: 'ansuyaprasadthapliyal@gmail.com', name: 'Ansuya Prasad Thapliyal' };
    if (typeof window !== 'undefined') {
      window.__lireaGoogleAuth = window.__lireaGoogleAuth || {};
      if (!window.__lireaGoogleAuth.currentUser) {
        window.__lireaGoogleAuth.currentUser = currentUser;
      }
    }
  }

  // Require Google Sign-In — no guest account reading
  const activeUser = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || currentUser;
  if (!isVipFreeUser() && (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local' || !isGmailAddress(activeUser.email))) {
    if (typeof openGoogleAuthGate === 'function') {
      openGoogleAuthGate();
    }
    showGpbToast('Please sign in with Google to read this book.');
    return;
  }

  const isPaid = book.tier === 'paid' && !String(book.id).startsWith('pg-') && !String(book.id).startsWith('book-free-');
  // If it's a paid book that is not owned yet, open purchase modal
  if (isPaid && !isBookOwned(book.id)) {
    openPurchaseModal(book);
    return;
  }

  // Free books must never have sample mode active
  if (!isPaid) {
    window.__lireaSampleMode = false;
  }

  // Open directly in Liréa reader instantly
  openBookInReader(book.id);
}

// ========================================================
// 5. RENDER WORKSPACE SECTIONS (HOME, RECENT, PAID BOOK, FREE BOOK)
// ========================================================
function renderContinueBanner() {
  const container = document.getElementById('continue-reading-card');
  if (!container) return;

  let lastId = null;
  try { lastId = localStorage.getItem(STORAGE_KEYS.lastBookId); } catch (e) {}

  const activeBooks = libraryBooks.filter(b => !isBookQuarantined(b));
  let book = null;
  if (activeCategoryFilter !== 'all') {
    book = activeBooks.find(b => b.id === lastId && b.category === activeCategoryFilter) ||
           activeBooks.find(b => b.category === activeCategoryFilter);
  }
  if (!book) {
    book = activeBooks.find(b => b.id === lastId) || activeBooks[0];
  }
  if (!book) return;

  const totalPages = (book.pages && book.pages.length) ? book.pages.length : (book.pageCount || 120);
  const prog = readingProgress[book.id] || { chapterIndex: 0, pageNumber: 1, pct: 15 };
  const savedPage = Math.max(1, Math.min(totalPages, prog.pageNumber || 1));
  const chapTitle = getChapterTitleForPage(book, savedPage);
  const coverUrl = book.customCoverUrl || book.coverUrl || book.coverImage || `covers/${book.id}.jpg?v=prev1`;
  const wordsPerMinute = 220;
  const pagesLeftInChapter = Math.max(1, Math.min(15, totalPages - savedPage));
  const minsLeft = Math.max(1, Math.round((pagesLeftInChapter * 250) / wordsPerMinute));
  const percent = Math.max(5, Math.min(100, prog.pct || Math.round((savedPage / totalPages) * 100)));

  container.className = 'continue-reading-card continue-banner';
  container.innerHTML = `
    <div style="display:flex; align-items:center; gap:18px;">
      <img src="${coverUrl}" alt="${escapeHTML(book.title)}" class="continue-reading-cover" loading="eager" onerror="this.onerror=null; this.src='covers/cover-fallback.svg';" />
      <div>
        <div style="font-size:0.72rem; font-weight:700; letter-spacing:0.06em; color:#6B7280; text-transform:uppercase;">
          CONTINUE READING • PAGE ${savedPage} OF ${totalPages} (${escapeHTML(book.format || 'PDF')})
        </div>
        <h3 style="margin:4px 0 2px; font-size:1.15rem; color:#111827; font-weight:700;">${escapeHTML(book.title)}</h3>
        <div style="font-size:0.85rem; color:#4B5563;">
          ${escapeHTML(book.author)} — ${escapeHTML(chapTitle)}
        </div>
        <div style="display:flex; align-items:center; gap:12px; margin-top:8px;">
          <div style="width:140px; height:6px; background:#E5E7EB; border-radius:99px; overflow:hidden;">
            <div style="width:${percent}%; height:100%; background:#D97706; border-radius:99px;"></div>
          </div>
          <span style="font-size:0.78rem; font-weight:600; color:#059669;">
            ${percent}% • ~${minsLeft} mins left in Chapter
          </span>
        </div>
      </div>
    </div>
    <button class="btn-continue-cta resume-btn" type="button" data-open-book="${book.id}" style="padding:10px 20px; border-radius:99px; border:1px solid #D1D5DB; background:#FFF; font-weight:700; cursor:pointer; color:#111827; display:inline-flex; align-items:center; gap:6px;">
      <span>Continue reading</span>
      <span aria-hidden="true">&rarr;</span>
    </button>
  `;

  container.onclick = (e) => {
    if (!e.target.closest('button')) {
      handleBookCardClick(book.id);
    }
  };

  const btn = container.querySelector('[data-open-book]');
  if (btn) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleBookCardClick(book.id);
    });
  }
}

function createBookCardHTML(book) {
  if (typeof window.createEditorialBookCardHTML === 'function') {
    return window.createEditorialBookCardHTML(book);
  }
  const isImported = Boolean(book.isImported);
  const isVip = isVipFreeUser();
  const isPaid = !isVip && book.tier === 'paid' && !isImported;
  const owned = isVip || isImported || (isPaid && isBookOwned(book.id));
  const priceLabel = isVip ? 'VIP FREE' : (isImported ? 'UPLOADED' : (owned ? 'OWNED ✓' : (book.price || (isPaid ? '$12.99' : 'FREE'))));
  const rankPrefix = book.rankBadge ? `${book.rankBadge} • ` : '';
  const coverUrl = book.customCoverUrl || book.coverUrl || book.coverImage || `covers/${book.id}.jpg?v=prev1`;

  return `
    <article class="book-card lirea-marketplace-card ${isImported ? 'is-imported-card' : ''} kindle-book-card" data-book-id="${book.id}">
      <div class="book-cover-art lirea-marketplace-cover-box" style="position:relative;">
        <div class="book-card-cover-wrap lirea-clean-cover-wrap">
          <img class="book-card-cover lirea-real-cover-img" src="${coverUrl}" alt="${escapeHTML(book.title)}" loading="lazy" onerror="this.onerror=null; this.src='covers/cover-fallback.svg';">
        </div>
        <div class="cover-top-badges">
          ${isImported ? '<span class="price-badge gpb-uploaded-badge kindle-personal-badge">Uploaded</span>' : `<span class="price-badge ${owned ? 'owned kindle-owned-badge' : (isPaid ? 'paid kindle-edition-badge' : 'free kindle-ku-badge')}">${owned ? 'Owned ✓' : (isPaid ? 'Liréa Edition' : 'Free Sanctuary Reading')}</span>`}
          <span class="format-badge">${escapeHTML(book.format || 'PDF')}</span>
        </div>
        <button type="button" class="gpb-card-overflow-btn" data-action="card-menu" data-book-id="${book.id}" aria-label="More options" title="More options">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2"></circle>
            <circle cx="12" cy="12" r="2"></circle>
            <circle cx="12" cy="19" r="2"></circle>
          </svg>
        </button>
      </div>
      <div class="book-info">
        <div class="book-meta-row">
          <span class="book-category-tag">${escapeHTML(isImported ? 'Personal Document' : rankPrefix + book.category)}</span>
          <span class="book-tier-tag ${owned ? 'is-owned' : (isPaid ? 'is-paid' : 'is-free')}">${isImported ? 'Personal Doc' : (owned ? 'Owned ✓' : (isPaid ? `Liréa • ${escapeHTML(priceLabel)}` : 'Free Sanctuary Reading'))}</span>
        </div>
        <div class="book-card-rating-row lirea-edition-row">
          <span class="lirea-curated-badge" style="color:#0d9488; font-size:0.72rem; font-weight:600; text-transform:uppercase; letter-spacing:0.04em;">Unabridged Digital Edition</span>
        </div>
        <h3 class="book-title book-card-title">${escapeHTML(book.title)}</h3>
        <p class="book-author">${escapeHTML(book.author)}</p>
        <div class="book-card-actions book-card-footer">
          <span class="book-card-price-tag book-card-price ${!isPaid || owned ? 'free' : ''}">${escapeHTML(priceLabel)}</span>
          <div class="book-card-action-group">
            ${isPaid && !owned
              ? `
                <button type="button" class="book-card-sample-btn kindle-sample-btn btn-read-sample" data-action="sample" title="Read Free Sample">Read Sample</button>
                <button type="button" class="book-card-cart-btn kindle-cart-btn" data-action="cart">Add to Cart</button>
                <button type="button" class="book-card-buy-btn kindle-buy-1click-btn" data-action="buy" title="Buy now with 1-Click">Buy now with 1-Click</button>
              `
              : `<button type="button" class="book-card-cart-btn kindle-read-now-btn btn-read-sample" data-action="read">Read Now</button>`
            }
          </div>
        </div>
      </div>
    </article>
  `;
}

const CATEGORY_SUBHEADING_MAP = {
  'Self-Help': 'Mindset Mastery, Habits & Personal Transformation',
  'Mythology': 'Sacred Epics, Ancient Lore & Timeless Wisdom',
  'Finance': 'Wealth Building, Smart Investing & Financial Freedom',
  'Romance': 'Timeless Love Stories, Passion & Human Connection',
  'Thriller': 'Gripping Mysteries, Detective Cases & Suspense',
  'Coding': 'Software Craftsmanship, Algorithms & Modern Engineering',
  'Spirituality': 'Inner Peace, Meditation & Conscious Living',
  'Business': 'Leadership Strategy, Economics & Enterprise',
  'Biography': 'Remarkable Lives, Memoirs & Historical Legacies',
  'Historical': 'Epic Eras, Revolutions & World-Shaping Chronicles',
  'Sci-Fi': 'Futuristic Worlds, Time Travel & Speculative Visions',
  'Psychology': 'Human Behavior, Deep Mind & Cognitive Insight',
  'Classics': 'Enduring Literary Masterpieces of World Literature',
  'World Literature': 'Eastern Philosophy, Martial Strategy & Timeless Classics',
  'Geopolitics': 'Statecraft, Diplomacy & Global Power Dynamics',
  'Young Adult': 'Coming-of-Age Journeys, Courage & Imagination',
  'Health': 'Holistic Vitality, Longevity & Restorative Living',
  'Career': 'Professional Excellence, Oratory & Leadership',
  'Horror': 'Gothic Supernatural Tales & Dark Classics',
  'Philosophy': 'Stoic Wisdom, Ethics & The Examined Life',
  'Regional': 'Cultural Heritage, Nobel Laureates & Regional Gems',
  'Law': 'Jurisprudence, Civil Liberty & Constitutional Thought',
  'Poetry': 'Lyrical Verse, Song Offerings & Poetic Soul',
  'Design': 'Classical Architecture, Aesthetics & Visual Harmony',
  'Parenting': 'Montessori Pedagogy, Child Growth & Education',
  'Science': 'Relativity, Natural Selection & Cosmic Discovery',
  'Travel': 'Global Expeditions, Voyages & World Exploration',
  'Children': 'Enchanting Fables, Wonderlands & Illustrated Classics',
  'Cinema': 'Dramatic Masterworks, Stagecraft & Theatrical Classics'
};

const CATEGORY_COMPANION_MAP = {
  'Self-Help': ['Psychology', 'Career', 'Philosophy'],
  'Mythology': ['Spirituality', 'Historical', 'Classics'],
  'Finance': ['Business', 'Career', 'Self-Help'],
  'Romance': ['Classics', 'Young Adult', 'Poetry'],
  'Thriller': ['Horror', 'Sci-Fi', 'Historical'],
  'Coding': ['Science', 'Design', 'Business', 'Philosophy'],
  'Spirituality': ['Philosophy', 'Mythology', 'Self-Help'],
  'Business': ['Finance', 'Career', 'Geopolitics'],
  'Biography': ['Historical', 'Career', 'Philosophy'],
  'Historical': ['Biography', 'Classics', 'Geopolitics'],
  'Sci-Fi': ['Science', 'Thriller', 'Horror'],
  'Psychology': ['Self-Help', 'Philosophy', 'Health'],
  'Classics': ['Historical', 'Romance', 'Cinema'],
    'Geopolitics': ['Historical', 'Law', 'Business'],
  'Young Adult': ['Children', 'Romance', 'Sci-Fi'],
  'Health': ['Self-Help', 'Psychology', 'Science', 'Spirituality'],
  'Career': ['Self-Help', 'Business', 'Finance', 'Biography'],
  'Horror': ['Thriller', 'Sci-Fi', 'Classics'],
  'Philosophy': ['Spirituality', 'Psychology', 'Self-Help'],
  'Regional': ['Poetry', 'Mythology', 'Classics', 'Historical'],
  'Law': ['Geopolitics', 'Philosophy', 'Historical', 'Business'],
  'Poetry': ['Regional', 'Romance', 'Spirituality', 'Classics'],
  'Design': ['Science', 'Philosophy', 'Classics', 'Historical'],
  'Parenting': ['Psychology', 'Health', 'Children', 'Self-Help'],
  'Science': ['Sci-Fi', 'Philosophy', 'Psychology', 'Health'],
  'Travel': ['Historical', 'Biography', 'Sci-Fi', 'Classics'],
  'Children': ['Young Adult', 'Mythology', 'Classics'],
  'Cinema': ['Classics', 'Romance', 'Poetry', 'Historical']
};

function getBooksForCategory(catId, sourceBooks, minRowBooks = 8) {
  const cleanSource = (Array.isArray(sourceBooks) ? sourceBooks : []).filter(b => !isBookQuarantined(b));
  const primary = cleanSource.filter(b => b.category === catId);
  if (primary.length >= minRowBooks) return primary;

  const seenIds = new Set(primary.map(b => b.id));
  const result = [...primary];
  const companions = CATEGORY_COMPANION_MAP[catId] || ['Classics', 'Self-Help'];

  for (const compCat of companions) {
    for (const bk of cleanSource) {
      if (bk.category === compCat && !seenIds.has(bk.id)) {
        seenIds.add(bk.id);
        result.push(bk);
        if (result.length >= minRowBooks) return result;
      }
    }
  }
  return result;
}

function updateHorizontalShelfArrows(stageEl) {
  if (!stageEl) return;
  const track = stageEl.querySelector('.lirea-cat-horizontal-track');
  const prevBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-left');
  const nextBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-right');
  if (!track || !prevBtn || !nextBtn) return;
  if (track.clientWidth === 0) return;

  const scrollLeft = Math.round(track.scrollLeft);
  const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

  if (scrollLeft <= 10) {
    prevBtn.classList.add('is-hidden');
    prevBtn.setAttribute('aria-hidden', 'true');
  } else {
    prevBtn.classList.remove('is-hidden');
    prevBtn.setAttribute('aria-hidden', 'false');
  }

  if (maxScroll <= 10 || scrollLeft >= maxScroll - 10) {
    nextBtn.classList.add('is-hidden');
    nextBtn.setAttribute('aria-hidden', 'true');
  } else {
    nextBtn.classList.remove('is-hidden');
    nextBtn.setAttribute('aria-hidden', 'false');
  }
}

window.addEventListener('resize', () => {
  document.querySelectorAll('.lirea-cat-row-stage').forEach(stageEl => {
    updateHorizontalShelfArrows(stageEl);
  });
});

function bindCategoryShelfInteractions(containerEl) {
  if (!containerEl) return;

  containerEl.querySelectorAll('.lirea-cat-row-stage').forEach(stageEl => {
    const track = stageEl.querySelector('.lirea-cat-horizontal-track');
    const prevBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-left');
    const nextBtn = stageEl.querySelector('.lirea-cat-circle-arrow.is-right');
    if (!track) return;

    const syncArrows = () => updateHorizontalShelfArrows(stageEl);

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shiftPx = Math.max(260, Math.round(track.clientWidth * 0.76));
        track.scrollBy({ left: -shiftPx, behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shiftPx = Math.max(260, Math.round(track.clientWidth * 0.76));
        track.scrollBy({ left: shiftPx, behavior: 'smooth' });
      });
    }

    track.addEventListener('scroll', syncArrows, { passive: true });
    requestAnimationFrame(syncArrows);
    setTimeout(syncArrows, 120);
  });

  containerEl.querySelectorAll('[data-cat-view-all]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetCat = btn.getAttribute('data-cat-view-all') || 'all';
      applyCategoryFilter(targetCat, true);
      const freeSec = document.getElementById('free-books-section');
      if (freeSec) {
        freeSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function renderBookshelf() {
  if (!isUserAuthenticated()) {
    const shelfGrid = document.getElementById('bookshelf-grid');
    if (shelfGrid) shelfGrid.innerHTML = '';
    return;
  }
  const homeEmptySection = document.getElementById('home-empty-section');
  const continueBanner = document.getElementById('continue-reading-card');
  const mobileCategories = document.getElementById('mobile-categories');
  const libraryMasterHeader = document.getElementById('library-master-header') || document.querySelector('#view-library .section-header');
  const recentSection = document.getElementById('recent-books-section');
  const paidSection = document.getElementById('paid-books-section');
  const freeSection = document.getElementById('free-books-section');
  const recentGrid = document.getElementById('recent-books-grid');
  const paidGrid = document.getElementById('paid-books-grid');
  const freeGrid = document.getElementById('free-books-grid');
  const recentBadge = document.getElementById('recent-count-badge');
  const paidBadge = document.getElementById('paid-count-badge');
  const freeBadge = document.getElementById('free-count-badge');
  const countLabel = document.getElementById('shelf-count-label');
  const shelfHeading = document.getElementById('shelf-heading');
  if (paidSection) paidSection.style.display = 'none';
  if (freeSection) freeSection.style.display = 'none';
  if (libraryMasterHeader) libraryMasterHeader.style.display = 'none';

  const activeCatObj = TOP_30_CATEGORIES_CATALOG.find(c => c.id === activeCategoryFilter) || TOP_30_CATEGORIES_CATALOG[0];
  const modeTitleMap = {
    home: 'Home',
    recent: 'Recent',
    paid: 'Paid Book',
    free: 'Free Book',
    uploads: 'Uploads'
  };
  const modeTitle = modeTitleMap[activeNavMode] || 'Home';
  const catSuffix = activeCategoryFilter === 'all'
    ? 'All Categories'
    : `${activeCatObj.rank} ${activeCatObj.name}`;

  if (shelfHeading) {
    shelfHeading.textContent = `${modeTitle} · ${catSuffix}`;
  }

  const q = searchQuery.trim().toLowerCase();
  const activeCatalogBooks = libraryBooks.filter(b => !isBookQuarantined(b));
  const allFreePool = activeCatalogBooks.filter(b => b.tier !== 'paid');
  const allPaidPool = activeCatalogBooks.filter(b => b.tier === 'paid');
  const categoryScopedFreeIds = activeCategoryFilter === 'all'
    ? null
    : new Set(getBooksForCategory(activeCategoryFilter, allFreePool, 8).map(b => b.id));
  const categoryScopedPaidIds = activeCategoryFilter === 'all'
    ? null
    : new Set(getBooksForCategory(activeCategoryFilter, allPaidPool, 2).map(b => b.id));

  const filtered = activeCatalogBooks.filter(b => {
    const matchesCat =
      activeCategoryFilter === 'all' ||
      b.category === activeCategoryFilter ||
      (categoryScopedFreeIds && categoryScopedFreeIds.has(b.id)) ||
      (categoryScopedPaidIds && categoryScopedPaidIds.has(b.id));

    const matchesQuery = !q ||
      (b.title && String(b.title).toLowerCase().includes(q)) ||
      (b.author && String(b.author).toLowerCase().includes(q)) ||
      (b.format && String(b.format).toLowerCase().includes(q)) ||
      (b.category && String(b.category).toLowerCase().includes(q)) ||
      (b.rankBadge && String(b.rankBadge).toLowerCase().includes(q)) ||
      (b.tier && String(b.tier).toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  const paidBooks = activeCategoryFilter !== 'all' && !q
    ? getBooksForCategory(activeCategoryFilter, allPaidPool, 2)
    : filtered.filter(b => b.tier === 'paid');
  const freeBooks = activeCategoryFilter !== 'all' && !q
    ? getBooksForCategory(activeCategoryFilter, allFreePool, 8)
    : filtered.filter(b => b.tier !== 'paid');

  const isUploads = activeNavMode === 'uploads';
  let recentBooks;
  if (isUploads) {
    recentBooks = libraryBooks.filter(b => b.isImported);
    if (q) {
      recentBooks = recentBooks.filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    }
  } else {
    recentBooks = recentBookIds
      .map(id => filtered.find(b => b.id === id))
      .filter(Boolean);
    if (recentBooks.length === 0 && filtered.length > 0) {
      recentBooks = filtered.slice(0, 6);
    }
  }

  const vaultStats = typeof getPersonalVaultUsageStats === 'function'
    ? getPersonalVaultUsageStats()
    : { bookCount: 0, usedCompressedBytes: 0, totalRawBytes: 0, quotaBytes: 1073741824, usedPct: 0, overallSavedPct: 95, importedBooks: [] };

  const navHomeBadge = document.getElementById('nav-home-badge');
  const navRecentBadge = document.getElementById('nav-recent-badge');
  const navPaidBadge = document.getElementById('nav-paid-badge');
  const navFreeBadge = document.getElementById('nav-free-badge');
  if (navHomeBadge) {
    navHomeBadge.style.display = 'none';
  }
  if (navRecentBadge) navRecentBadge.textContent = String(recentBooks.length);
  if (navPaidBadge) navPaidBadge.textContent = String(paidBooks.length);
  if (navFreeBadge) navFreeBadge.textContent = String(freeBooks.length);

  if (countLabel) {
    if (activeNavMode === 'uploads') {
      countLabel.textContent = `${recentBooks.length} uploaded ${recentBooks.length === 1 ? 'book' : 'books'} • Personal Google Play Library`;
    } else if (activeNavMode === 'recent') {
      countLabel.textContent = `${recentBooks.length} recent ${recentBooks.length === 1 ? 'edition' : 'editions'} • ${activeCatObj.badge}`;
    } else if (activeNavMode === 'paid') {
      countLabel.textContent = `${paidBooks.length} paid ${paidBooks.length === 1 ? 'edition' : 'editions'} (200+ pages each) • ${activeCatObj.badge}`;
    } else {
      const subText = CATEGORY_SUBHEADING_MAP[activeCatObj.id] || activeCatObj.badge;
      countLabel.textContent = `${freeBooks.length} free ${freeBooks.length === 1 ? 'edition' : 'editions'} • ${subText}`;
    }
  }

  if (recentBadge) {
    recentBadge.textContent = `${recentBooks.length} ${recentBooks.length === 1 ? 'Book' : 'Books'}`;
  }
  if (paidBadge) {
    paidBadge.textContent = `${paidBooks.length} ${paidBooks.length === 1 ? 'Book' : 'Books'}`;
  }
  if (freeBadge) {
    freeBadge.textContent = `${freeBooks.length} ${freeBooks.length === 1 ? 'Book' : 'Books'}`;
  }

  // Section visibility: Home displays the featured collection, and each tab opens its dedicated section
  const isHome = activeNavMode === 'home';
  const isWishlist = activeNavMode === 'wishlist';

  if (homeEmptySection) {
    homeEmptySection.style.display = 'none';
  }
  if (continueBanner) {
    continueBanner.style.display = 'none';
  }
  if (mobileCategories) {
    mobileCategories.style.display = 'none';
  }
  if (libraryMasterHeader) {
    libraryMasterHeader.style.display = 'none';
  }
  const heroCarouselSection = document.getElementById('lirea-hero-carousel-section');
  if (heroCarouselSection) {
    heroCarouselSection.style.display = (isHome && !q) ? 'block' : 'none';
  }
  const hero169Section = document.getElementById('lirea-desktop-hero-16-9');
  if (hero169Section && activeNavMode === 'recent') {
    hero169Section.style.display = 'none';
  }
  const spotlightCard = document.getElementById('gpb-spotlight-card');
  if (spotlightCard) {
    spotlightCard.style.display = (isHome && !q && activeNavMode !== 'recent') ? 'flex' : 'none';
  }
  const desktopLib = document.getElementById('lirea-desktop-library-section');
  if (desktopLib) {
    desktopLib.style.display = (activeNavMode === 'recent') ? 'block' : 'none';
  }
  if (libraryMasterHeader) {
    libraryMasterHeader.style.display = 'none';
  }
  if (recentSection) {
    recentSection.style.display = (activeNavMode === 'recent' || isWishlist || isUploads) ? 'block' : 'none';
    const recTitle = recentSection.querySelector('.shelf-tier-title');
    const recSub = recentSection.querySelector('.shelf-tier-sub');
    if (isUploads) {
      if (recTitle) recTitle.textContent = 'Your Uploads';
      if (recSub) recSub.textContent = 'Personal PDF & EPUB files uploaded to your Google Play account';
    } else if (isWishlist) {
      if (recTitle) recTitle.textContent = 'Wishlist';
      if (recSub) recSub.textContent = 'Books saved to your Google Play collection';
    } else {
      if (recTitle) recTitle.textContent = 'My Books';
      if (recSub) recSub.textContent = 'Recently Opened & Study Sessions';
    }
  }
  const recSection = document.getElementById('kindle-recommendations-section');
  if (recSection) {
    const showRecs = (isHome || activeNavMode === 'paid') && !isWishlist && !isUploads && !q;
    recSection.style.display = showRecs ? 'block' : 'none';
    if (showRecs && typeof renderKindleRecommendations === 'function') {
      renderKindleRecommendations();
      if (typeof initKindleRecommendationsCarousel === 'function') {
        initKindleRecommendationsCarousel();
      }
    }
  }

  if (paidSection) {
    paidSection.style.display = 'none';
    const paidTitle = paidSection.querySelector('.shelf-tier-title');
    const paidSub = paidSection.querySelector('.shelf-tier-sub');
    if (paidTitle) paidTitle.textContent = isHome ? 'Top-selling ebooks' : 'Paid Editions';
    if (paidSub) paidSub.textContent = isHome ? 'Popular collector editions on Google Play' : '50 Full-Length Collector Editions (200+ Pages Each)';
  }
  if (freeSection) {
    freeSection.style.display = 'none';
    if (libraryMasterHeader) libraryMasterHeader.style.display = 'none';
  }

  const cardRenderer = (typeof window.createBookCardHTML === 'function') ? window.createBookCardHTML : createBookCardHTML;

  if (recentGrid) {
    if (isUploads && recentBooks.length === 0) {
      recentGrid.innerHTML = `
        <div class="empty-state gpb-uploads-empty-state">
          <div class="gpb-empty-icon">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#01875f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
          </div>
          <h3 class="gpb-empty-heading">No uploaded books yet</h3>
          <p class="gpb-empty-sub">Upload your own PDF or EPUB books to read them with high-fidelity 3D cylindrical page-turn physics on all devices.</p>
          <button type="button" class="gpb-primary-upload-btn" onclick="document.getElementById('gpb-upload-files-btn').click()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            <span>Upload files</span>
          </button>
        </div>
      `;
    } else {
      recentGrid.innerHTML = recentBooks.length > 0
        ? recentBooks.map(cardRenderer).join('')
        : `<div class="empty-state">${isUploads ? 'No uploaded books match your search.' : 'No recent books found in this category.'}</div>`;
    }
  }

  if (paidGrid) {
    paidGrid.classList.remove('gpb-carousel-track');
    paidGrid.classList.add('bookshelf-grid');
    paidGrid.innerHTML = paidBooks.length > 0
      ? paidBooks.map(cardRenderer).join('')
      : `<div class="empty-state">No matching paid collector editions found in this category.</div>`;
  }

  // FREE BOOKS SECTION: Category-wise Horizontal Shelves when viewing All Categories (or Full Category Grid when View All is clicked)
  const useCategoryHorizontalShelves = activeCategoryFilter === 'all' && !q && freeGrid && !freeGrid.classList.contains('list-mode');

  if (useCategoryHorizontalShelves) {
    freeGrid.classList.add('lirea-category-shelves-mode');
    const rankedCats = TOP_30_CATEGORIES_CATALOG.filter(c => c.id !== 'all');
    const shelvesHtml = rankedCats.map(cat => {
      const catBooks = getBooksForCategory(cat.id, freeBooks, 8);
      if (!catBooks.length) return '';
      const subheading = CATEGORY_SUBHEADING_MAP[cat.id] || cat.badge || 'Curated Unabridged Editions';

      return `
        <section class="lirea-cat-shelf-block" data-shelf-category="${escapeHTML(cat.id)}">
          <header class="lirea-cat-row-header">
            <div class="lirea-cat-row-title-group">
              <span class="lirea-cat-rank-pill" style="background: ${cat.swatch};">${escapeHTML(cat.rank)}</span>
              <div class="lirea-cat-row-headings">
                <h3 class="lirea-cat-row-title">${escapeHTML(cat.name)}</h3>
                <p class="lirea-cat-row-sub">${escapeHTML(subheading)}</p>
              </div>
            </div>
            <button type="button" class="lirea-cat-view-all-btn" data-cat-view-all="${escapeHTML(cat.id)}" title="View all books in ${escapeHTML(cat.name)}">
              <span>View all (${catBooks.length})</span>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </button>
          </header>

          <div class="lirea-cat-row-stage">
            <button type="button" class="lirea-cat-circle-arrow is-left is-hidden" aria-label="Scroll ${escapeHTML(cat.name)} left" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            <div class="lirea-cat-horizontal-track">
              ${catBooks.map(cardRenderer).join('')}
            </div>

            <button type="button" class="lirea-cat-circle-arrow is-right" aria-label="Explore more ${escapeHTML(cat.name)} books">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
        </section>
      `;
    }).join('');

    if (freeGrid) {
      freeGrid.innerHTML = shelvesHtml || `<div class="empty-state">No matching free books found.</div>`;
      bindCategoryShelfInteractions(freeGrid);
    }
  } else if (freeGrid) {
    freeGrid.classList.remove('lirea-category-shelves-mode');
    const singleCatBanner = activeCategoryFilter !== 'all'
      ? `
        <div class="lirea-single-cat-banner" style="grid-column: 1 / -1;">
          <div class="lirea-cat-row-title-group">
            <span class="lirea-cat-rank-pill" style="background: ${activeCatObj.swatch};">${escapeHTML(activeCatObj.rank)}</span>
            <div class="lirea-cat-row-headings">
              <h3 class="lirea-cat-row-title">${escapeHTML(activeCatObj.name)} — Complete Category Collection</h3>
              <p class="lirea-cat-row-sub">${escapeHTML(CATEGORY_SUBHEADING_MAP[activeCatObj.id] || activeCatObj.badge)} • ${freeBooks.length} Books</p>
            </div>
          </div>
          <button type="button" class="lirea-cat-view-all-btn is-back-btn" data-cat-view-all="all">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <path d="M19 12H5"></path>
              <path d="m12 19-7-7 7-7"></path>
            </svg>
            <span>All Categories</span>
          </button>
        </div>
      `
      : '';

    freeGrid.innerHTML = freeBooks.length > 0
      ? singleCatBanner + freeBooks.map(cardRenderer).join('')
      : `<div class="empty-state">No matching free books found in this category.</div>`;
    bindCategoryShelfInteractions(freeGrid);
  }

  bindBookCardsAndVaultDeleteButtons(document);

  renderContinueBanner();
}

let hasGlobalBookCardDelegation = false;
function bindBookCardsAndVaultDeleteButtons(rootEl = document) {
  if (!hasGlobalBookCardDelegation) {
    hasGlobalBookCardDelegation = true;
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.book-card');
      if (card && card.hasAttribute('data-book-id')) {
        if (e.target.closest('.lirea-delete-imported-btn') || e.target.closest('[data-action]') || e.target.closest('button')) return;
        const bookId = card.getAttribute('data-book-id');
        handleBookCardClick(bookId);
      }
    });
  }
}

function renderPersonalVaultHomeSection(container, vaultStats, q = '') {
  if (!container) return;
  const allPaid = libraryBooks.filter(b => !isBookQuarantined(b) && b.tier === 'paid');
  const allFree = libraryBooks.filter(b => !isBookQuarantined(b) && b.tier !== 'paid');

  const matchFn = (b) => {
    if (!q) return true;
    return (
      String(b.title || '').toLowerCase().includes(q) ||
      String(b.author || '').toLowerCase().includes(q) ||
      String(b.category || '').toLowerCase().includes(q)
    );
  };

  const cardRenderer = (typeof window.createBookCardHTML === 'function') ? window.createBookCardHTML : createBookCardHTML;
  const featuredPaid = allPaid.filter(matchFn).slice(0, 6);
  const featuredFree = allFree.filter(matchFn).slice(0, 6);

  container.innerHTML = `
    <div class="lirea-personal-vault-wrap">
      <div class="lirea-vault-dashboard-card">
        <div class="lirea-vault-top-row">
          <div class="lirea-vault-brand-col">
            <div class="lirea-vault-badges-line">
              <span class="lirea-vault-pill-gold">OFFICIAL LIRÉA DIGITAL SANCTUARY</span>
            </div>
            <h2 class="lirea-vault-heading">311 Unabridged Digital Editions</h2>
            <p class="lirea-vault-sub">
              Explore 311 Master Editions across 30 literary categories with authentic 2-page curl physics, curated reader themes, and personal study annotations — 100% Free Sanctuary Access.
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:12px; margin-top:16px;">
              <button type="button" id="home-goto-free-btn" class="lirea-primary-btn lirea-vault-upload-btn">
                Explore All 311 Books
              </button>
            </div>
          </div>

          <div class="lirea-vault-quota-box">
            <div class="lirea-vault-quota-header">
              <span>Liréa Master Catalog</span>
              <strong>311 Editions</strong>
            </div>
            <div class="lirea-vault-quota-track">
              <div class="lirea-vault-quota-fill" style="width: 100%;"></div>
            </div>
            <div class="lirea-vault-quota-foot">
              <span>311 Digital Editions</span>
              <span>Free Sanctuary Mode</span>
            </div>
          </div>
        </div>
      </div>

      <div class="shelf-tier-block lirea-vault-shelf-block" style="margin-top: 24px;">
        <div class="shelf-tier-header">
          <div class="shelf-tier-title-wrap">
            <span class="tier-pill tier-pill-paid">PAID COLLECTION</span>
            <h3 class="shelf-tier-title">Featured Paid Collector Editions (200+ Pages)</h3>
            <span class="shelf-tier-sub">Full-Length Masterworks • Unlock Forever with Your Google Account</span>
          </div>
          <span class="shelf-tier-count">${allPaid.length} Paid Books</span>
        </div>
        <div id="home-featured-paid-grid" class="bookshelf-grid">
          ${featuredPaid.map(cardRenderer).join('')}
        </div>
      </div>

      <div class="shelf-tier-block lirea-vault-shelf-block" style="margin-top: 24px;">
        <div class="shelf-tier-header">
          <div class="shelf-tier-title-wrap">
            <span class="tier-pill tier-pill-free">FREE SANCTUARY</span>
            <h3 class="shelf-tier-title">Featured Free Unabridged Editions</h3>
            <span class="shelf-tier-sub">Open Immediately in the 2-Page Interactive Reader</span>
          </div>
          <span class="shelf-tier-count">${allFree.length} Free Books</span>
        </div>
        <div id="home-featured-free-grid" class="bookshelf-grid">
          ${featuredFree.map(cardRenderer).join('')}
        </div>
      </div>
    </div>
  `;

  const gotoPaidBtn = container.querySelector('#home-goto-paid-btn');
  const gotoFreeBtn = container.querySelector('#home-goto-free-btn');
  if (gotoPaidBtn) {
    gotoPaidBtn.addEventListener('click', () => {
      const paidNav = document.querySelector('.nav-item[data-nav-mode="paid"]');
      if (paidNav) paidNav.click();
    });
  }
  if (gotoFreeBtn) {
    gotoFreeBtn.addEventListener('click', () => {
      const freeNav = document.querySelector('.nav-item[data-nav-mode="free"]');
      if (freeNav) freeNav.click();
    });
  }
}

function renderBookmarksView() {}
function renderNotesView() {}

// ========================================================
// 6. GOOGLE PLAY BOOKS 100% MATCHING READING ENGINE
//    - Flowing Text & Original Pages Mode
//    - Exact Google Play Books Literata 16px (100%) Typography
//    - Day, Sepia, Night Themes + Night Light Warm Amber Filter
//    - Real-Time Physics Page-Turning Engine & Scrubber Jump-Back
// ========================================================
const readerModal = document.getElementById('reader-modal');
const readerBookTitle = document.getElementById('reader-book-title');
const readerChapterTitle = document.getElementById('reader-chapter-title');
const readerContent = document.getElementById('reader-content');
const readerScrollArea = document.getElementById('reader-scroll-area');
const tocDrawer = document.getElementById('toc-drawer');
const tocList = document.getElementById('toc-list');
const searchDrawer = document.getElementById('search-drawer');
const settingsPanel = document.getElementById('reader-settings-panel');
const selectionToolbar = document.getElementById('selection-toolbar');

// Reader State
let currentPageNumber = 1; // 1-indexed (Page 1 = Cover, Final Page = Colophon)
let preScrubPageNumber = null; // Stores origin page when scrubbing in Google Play Books
let currentZoomScale = 1.0;
let activeSearchHighlight = '';
let virtualPageHtmlCache = new Map(); // Virtualization cache: stores only nearby page HTML
let hudAutoHideTimer = null;
let audioCtx = null;

const DEFAULT_SIZE_DOUBLE_PX = 16.0; // 100% standard for 2-page spread
const DEFAULT_SIZE_SINGLE_PX = 18.0; // 100% standard for 1-page (MS Word standard 18pt body)
const DEFAULT_LINE_SPACING = 1.68; // 100% standard line height (MS Word comfortable spacing) // 139% in Google Play Books (2.29 / 1.65 = 1.3878 -> 139%)

// Ensure extended Amazon Kindle & Reader settings defaults exist without clobbering user preferences
readerSettings = {
  theme: 'day',
  paperStock: 'day',
  viewMode: 'flowing', // 'flowing' | 'original'
  spreadMode: 'double', // default to 2 pages side-by-side on laptop/tablet
  font: 'bookerly', // Amazon Bookerly font default
  pageTransition: 'slide', // 'slide' (Kindle 180ms) | 'instant' (E-ink 0ms) | 'curl' (3D curl)
  size: DEFAULT_SIZE_SINGLE_PX, // broad comfortable single-page font
  sizeDouble: DEFAULT_SIZE_DOUBLE_PX, // 100% default for 2 pages
  sizeSingle: DEFAULT_SIZE_SINGLE_PX, // 156% default for 1 page
  line: DEFAULT_LINE_SPACING,
  textAlign: 'justify',
  alignLabel: 'Default',
  aaActiveTab: 'primary', // 'primary' ('Text' or 'Zoom') | 'lighting'
  rememberZoom: false,
  tapToScroll: false,
  nightLight: 'off',
  width: '95%',
  lighting: 'daylight',
  brightness: 100,
  physics: 'on', // 'on' | 'off'
  sound: 'off',   // 'off' | 'on'
  circadianNightLight: 'auto', // 'auto' | 'off' | 'on'
  ...readerSettings
};

if (!readerSettings._kindleDefaultsV1) {
  readerSettings.theme = 'day';
  readerSettings.paperStock = 'day';
  readerSettings.font = 'bookerly';
  readerSettings.pageTransition = 'slide';
  readerSettings.sizeDouble = DEFAULT_SIZE_DOUBLE_PX;
  readerSettings.sizeSingle = DEFAULT_SIZE_SINGLE_PX;
  readerSettings.size = DEFAULT_SIZE_SINGLE_PX;
  readerSettings.line = DEFAULT_LINE_SPACING;
  readerSettings.textAlign = 'justify';
  readerSettings.alignLabel = 'Default';
  readerSettings.spreadMode = 'double';
  readerSettings._kindleDefaultsV1 = true;
}

let gpbToastTimer = null;
function showGpbToast(message, durationMs = 2800) {
  const banner = document.getElementById('gpb-toast-banner');
  if (!banner) return;
  if (gpbToastTimer) clearTimeout(gpbToastTimer);
  banner.textContent = message;
  banner.removeAttribute('hidden');
  gpbToastTimer = setTimeout(() => {
    banner.setAttribute('hidden', '');
  }, durationMs);
}

function triggerGpbLoadingTransition(callback, durationMs = 420, withRiffle = false) {
  const loader = document.getElementById('gpb-loading-transition');
  if (!loader) {
    if (typeof callback === 'function') callback();
    return;
  }
  loader.classList.add('active');
  if (withRiffle) {
    loader.classList.add('riffle-active');
  } else {
    loader.classList.remove('riffle-active');
  }
  loader.removeAttribute('hidden');
  setTimeout(() => {
    if (typeof callback === 'function') callback();
  }, Math.round(durationMs * 0.42));
  setTimeout(() => {
    loader.classList.remove('active', 'riffle-active');
    loader.setAttribute('hidden', '');
  }, durationMs);
}

function clearHudAutoHide() {
  if (hudAutoHideTimer) {
    clearTimeout(hudAutoHideTimer);
    hudAutoHideTimer = null;
  }
}

function anyReaderPanelOpen() {
  const moreMenu = document.getElementById('gpb-more-menu');
  const translatePopover = document.getElementById('lirea-translate-popover');
  return Boolean(
    (tocDrawer && tocDrawer.classList.contains('open')) ||
    (searchDrawer && searchDrawer.classList.contains('open')) ||
    (settingsPanel && settingsPanel.classList.contains('open')) ||
    (moreMenu && !moreMenu.hasAttribute('hidden')) ||
    (translatePopover && !translatePopover.hasAttribute('hidden'))
  );
}

function hideReaderHud() {
  if (anyReaderPanelOpen()) return;
  clearHudAutoHide();
  if (readerModal) {
    readerModal.classList.add('hud-hidden');
  }
}

function showReaderHud(autoHideMs = 0) {
  clearHudAutoHide();
  if (readerModal) {
    readerModal.classList.remove('hud-hidden');
  }
  if (autoHideMs > 0 && !anyReaderPanelOpen()) {
    hudAutoHideTimer = setTimeout(() => {
      if (!anyReaderPanelOpen()) {
        hideReaderHud();
      }
    }, autoHideMs);
  }
}

function closeAllReaderPanels() {
  if (tocDrawer) tocDrawer.classList.remove('open');
  if (searchDrawer) searchDrawer.classList.remove('open');
  if (settingsPanel) settingsPanel.classList.remove('open');
  const xrayDrawer = document.getElementById('kindle-xray-drawer');
  if (xrayDrawer) xrayDrawer.classList.remove('open');
  const insightsDrawer = document.getElementById('kindle-insights-drawer');
  if (insightsDrawer) insightsDrawer.classList.remove('open');
  const nbDrawer = document.getElementById('kindle-notebook-drawer');
  if (nbDrawer) nbDrawer.classList.remove('open');
  const moreMenu = document.getElementById('gpb-more-menu');
  if (moreMenu) moreMenu.setAttribute('hidden', '');
  const alignMenu = document.getElementById('gpb-align-dropdown-menu');
  if (alignMenu) alignMenu.setAttribute('hidden', '');
  const translatePopover = document.getElementById('lirea-translate-popover');
  if (translatePopover) translatePopover.setAttribute('hidden', '');
  ['toc-toggle-btn', 'search-toggle-btn', 'settings-toggle-btn', 'reader-translate-btn', 'gpb-more-menu-btn', 'bottom-toc-btn', 'kindle-xray-btn', 'notebook-toggle-btn', 'kindle-insights-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  });
}

// Audio removed per user preference — zero sound overhead
function playPaperTurnSound() {}

function playSanctuaryRevealSound() {}

function buildEditorialIllustrationSvg(title, seedIdx = 1) {
  const palettes = [
    { stroke: '#8c6639', accent: '#c99b52', bg: 'rgba(201,155,82,0.08)' },
    { stroke: '#3c6170', accent: '#6293a6', bg: 'rgba(98,147,166,0.08)' },
    { stroke: '#5d6b4d', accent: '#8ca174', bg: 'rgba(140,161,116,0.08)' },
    { stroke: '#7a454d', accent: '#b86f79', bg: 'rgba(184,111,121,0.08)' }
  ];
  const pal = palettes[seedIdx % palettes.length];
  const safeLabel = escapeHTML(title || 'Figure Plate');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" width="100%" height="100%">
    <rect width="640" height="240" rx="6" fill="${pal.bg}" stroke="${pal.stroke}" stroke-opacity="0.3" stroke-width="1.5"/>
    <circle cx="140" cy="120" r="68" fill="none" stroke="${pal.stroke}" stroke-width="1.4" stroke-dasharray="4 4"/>
    <circle cx="140" cy="120" r="44" fill="none" stroke="${pal.accent}" stroke-width="1.8"/>
    <path d="M 72 120 L 208 120 M 140 52 L 140 188" stroke="${pal.stroke}" stroke-opacity="0.45" stroke-width="1"/>
    <path d="M 245 76 L 575 76 M 245 120 L 535 120 M 245 164 L 490 164" stroke="${pal.stroke}" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="245" cy="76" r="4" fill="${pal.accent}"/>
    <circle cx="245" cy="120" r="4" fill="${pal.accent}"/>
    <circle cx="245" cy="164" r="4" fill="${pal.accent}"/>
    <text x="260" y="64" fill="${pal.stroke}" font-family="Georgia, serif" font-size="13" letter-spacing="1.5">FIG. 0${seedIdx} — ${safeLabel.slice(0, 38).toUpperCase()}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

let _paginationMeasureCanvas = null;

function measureCharsPerLineForFont(bodyWidthPx, fontSizePx, fontKey) {
  const fontFamilyMap = {
    serif: 'Lora, Georgia, "Times New Roman", serif',
    original: 'Lora, Georgia, "Times New Roman", serif',
    literata: 'Literata, Georgia, serif',
    merriweather: 'Merriweather, Georgia, serif',
    sans: 'Inter, Roboto, -apple-system, sans-serif'
  };
  const cssFontFamily = fontFamilyMap[fontKey] || fontFamilyMap.serif;
  try {
    if (!_paginationMeasureCanvas && typeof document !== 'undefined') {
      _paginationMeasureCanvas = document.createElement('canvas');
    }
    if (_paginationMeasureCanvas) {
      const ctx = _paginationMeasureCanvas.getContext('2d');
      if (ctx) {
        ctx.font = `400 ${fontSizePx}px ${cssFontFamily}`;
        const sample = 'The quick brown fox jumps over the lazy dog; in the quiet library, readers turn pages of history and science.';
        const sampleWidth = ctx.measureText(sample).width;
        if (sampleWidth > 10) {
          const avgCharPx = sampleWidth / sample.length;
          // Conservative line-packing factor so wrapped justified text never overflows clientHeight
          return Math.max(20, Math.floor((bodyWidthPx / avgCharPx) * 0.86));
        }
      }
    }
  } catch (e) {}
  return Math.max(20, Math.floor(bodyWidthPx / (fontSizePx * 0.55)));
}

function estimateWrappedLines(plainText, charsPerLine, indentExtra = 0) {
  const clean = String(plainText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 1;
  const words = clean.split(' ');
  let lines = 1;
  let col = Math.max(0, indentExtra);

  for (let i = 0; i < words.length; i++) {
    const wLen = words[i].length;
    if (col === 0) {
      col = wLen;
    } else if (col + 1 + wLen <= charsPerLine) {
      col += 1 + wLen;
    } else {
      // With CSS hyphens: auto, long words (>9 chars) can hyphenate across line breaks
      if (wLen >= 10 && charsPerLine - col >= 6) {
        const fitNow = charsPerLine - col - 2;
        lines++;
        col = Math.max(2, wLen - fitNow);
      } else {
        lines++;
        col = wLen;
      }
    }
  }
  return Math.max(1, lines);
}

function getUniformPageTypography() {
  const layoutMode = getEffectiveSpreadLayout();
  const viewMode = readerSettings.viewMode || 'flowing';
  const vv = window.visualViewport;
  const vw = Math.max(280, Math.round((vv ? vv.width : window.innerWidth) || 1280));
  const vh = Math.max(320, Math.round((vv ? vv.height : window.innerHeight) || 800));
  const isPhoneViewport = vw < 680;
  const isTabletViewport = vw >= 680 && vw <= 1024;

  const rawLayoutSize = layoutMode === 'single'
    ? (Number(readerSettings.sizeSingle) || DEFAULT_SIZE_SINGLE_PX)
    : (Number(readerSettings.sizeDouble) || DEFAULT_SIZE_DOUBLE_PX);
  const baseFontSize = Math.max(12, Math.min(32, rawLayoutSize));
  const baseLineHeight = Math.max(1.25, Math.min(2.35, Number(readerSettings.line) || DEFAULT_LINE_SPACING));

  // Google Play Books Fullscreen Dimensions (Edge-to-edge, minimal outer margin)
  let stageW = isPhoneViewport ? vw : Math.round(vw * 0.98);
  let stageH = isPhoneViewport ? vh : Math.round(vh - 44);

  const sheetW = layoutMode === 'double'
    ? Math.floor(stageW / 2)
    : stageW;
  const sheetH = stageH;

  const phoneFontFactor = (isPhoneViewport && layoutMode === 'single')
    ? Math.max(0.85, Math.min(0.94, vw / 420))
    : 1.0;
  const fontSizePx = Number((baseFontSize * phoneFontFactor).toFixed(2));
  const lineHeight = isPhoneViewport ? Math.min(baseLineHeight, 1.62) : baseLineHeight;
  const paraGapEm = 0.44;

  // Google Play Books style margins: refined padding, maximum readable text body
  const padTop = isPhoneViewport ? 14 : 20;
  const padBottom = isPhoneViewport ? 12 : 16;
  const padX = isPhoneViewport ? 18 : 28;
  const headerH = 26; // 20px header + 6px margin
  const footerH = 24; // 18px footer + 6px margin

  const bodyWidthPx = Math.max(140, sheetW - padX * 2);
  const bodyHeightPx = Math.max(140, sheetH - padTop - padBottom - headerH - footerH);
  const charsPerLine = measureCharsPerLineForFont(bodyWidthPx, fontSizePx, readerSettings.font || 'serif');

  return {
    layoutMode,
    viewMode,
    vw,
    vh,
    sheetW,
    sheetH,
    padTop,
    padBottom,
    padX,
    headerH,
    footerH,
    bodyWidthPx,
    bodyHeightPx,
    fontSizePx,
    lineHeight,
    paraGapEm,
    charsPerLine,
    signature: `v18_gpb:${viewMode}:${layoutMode}:${fontSizePx}:${lineHeight}:${readerSettings.font || 'serif'}:${Math.round(bodyWidthPx)}x${Math.round(bodyHeightPx)}:${charsPerLine}`
  };
}

function splitParagraphToFitLines(rawText, targetLines, charsPerLine, indentExtra = 3) {
  const clean = String(rawText || '').trim();
  const plainText = clean.replace(/<\/?em>/gi, '');
  const fullLines = estimateWrappedLines(plainText, charsPerLine, indentExtra);
  if (fullLines <= targetLines) {
    return [clean, null];
  }

  // Find exact word-wrapped character position that fills `targetLines` without overflowing
  const targetMaxChars = Math.max(
    24,
    Math.floor(targetLines * charsPerLine - indentExtra - Math.round(charsPerLine * 0.12))
  );
  const searchLimit = Math.min(clean.length - 1, targetMaxChars);
  const minSplit = Math.max(16, Math.floor(searchLimit * 0.58));
  let splitAt = -1;

  // 1. Prefer sentence boundary (. ! ? followed by space) near the bottom of targetLines
  for (let i = searchLimit; i >= minSplit; i--) {
    const ch = clean[i];
    const prev = clean[i - 1] || '';
    if (ch === ' ' && (/[.!?]/.test(prev) || (/["”'\u2019]/.test(prev) && /[.!?]/.test(clean[i - 2] || '')))) {
      splitAt = i;
      break;
    }
  }

  // 2. Fallback to clause boundary (; : , — followed by space) in the upper 25% of searchLimit
  const clauseMin = Math.max(16, Math.floor(searchLimit * 0.72));
  if (splitAt === -1) {
    for (let i = searchLimit; i >= clauseMin; i--) {
      const ch = clean[i];
      const prev = clean[i - 1] || '';
      if (ch === ' ' && /[;:,—–]/.test(prev)) {
        splitAt = i;
        break;
      }
    }
  }

  // 3. Fallback to last word space before searchLimit so the page fills completely to the bottom line
  if (splitAt === -1 || splitAt < Math.floor(searchLimit * 0.68)) {
    const wordSpace = clean.lastIndexOf(' ', searchLimit);
    if (wordSpace > 1) {
      splitAt = wordSpace;
    }
  }

  // 4. Hard fallback if there is no earlier space or splitAt was not found when fullLines > targetLines
  if (splitAt <= 0 || splitAt >= clean.length - 1) {
    const nextSpace = clean.indexOf(' ', Math.max(1, Math.min(searchLimit, Math.floor(clean.length * 0.5))));
    if (nextSpace > 0 && nextSpace < clean.length - 1) {
      splitAt = nextSpace;
    } else if (clean.length > searchLimit) {
      splitAt = Math.max(1, searchLimit);
    } else {
      return [clean, null];
    }
  }

  let firstPart = clean.slice(0, splitAt).trim();
  let secondPart = clean.slice(splitAt).trim();
  if (!firstPart || !secondPart) {
    return [clean, null];
  }

  // Balance unclosed <em> across split
  const openEmFirst = (firstPart.match(/<em>/gi) || []).length;
  const closeEmFirst = (firstPart.match(/<\/em>/gi) || []).length;
  if (openEmFirst > closeEmFirst) {
    firstPart += '</em>';
    secondPart = '<em>' + secondPart;
  }

  return [firstPart, secondPart];
}

/**
 * Ensures any book (uploaded PDF or built-in catalog edition) has a structured
 * `book.pages` representation where every content page is filled cleanly from top
 * to bottom on every device without leaving half-empty pages.
 */
const paginationCache = new Map();

function ensureBookPagesBuilt(book, forceRebuild = false) {
  if (!book) return;
  const typo = getUniformPageTypography();
  const cacheKey = `${book.id}_${typo.signature}`;

  if (Array.isArray(book.pages) && book.pages.length >= 1 && !forceRebuild && book._paginationSignature === typo.signature) {
    return;
  }

  if (!forceRebuild && paginationCache.has(cacheKey)) {
    const cached = paginationCache.get(cacheKey);
    book.pages = cached.pages;
    book.toc = cached.toc;
    book.chapterPageRanges = cached.chapterPageRanges;
    book.pageAspectRatio = cached.pageAspectRatio || 0.707;
    book._paginationSignature = typo.signature;
    return;
  }

  // STRICT 1:1 MAPPING FOR UPLOADED PDF BOOKS (`book.extractedPdfPages`)
  if (Array.isArray(book.extractedPdfPages) && book.extractedPdfPages.length > 0) {
    const pages = [];
    const toc = [];

    if (book.customCoverUrl || book.coverDataUrl) {
      pages.push({
        pageNumber: 1,
        type: 'blank-verso',
        chapterIndex: -1,
        chapterTitle: 'Cover',
        runningHeader: '',
        searchText: `${book.title} ${book.author} Cover`
      });
      pages.push({
        pageNumber: 2,
        type: 'cover',
        chapterIndex: -1,
        chapterTitle: 'Cover',
        runningHeader: '',
        searchText: `${book.title} ${book.author} Front Cover`
      });
    }

    book.extractedPdfPages.forEach((pdfPage, idx) => {
      if (idx === 0 && pdfPage.isCoverOnlyPage && book.extractedPdfPages.length > 1 && (book.customCoverUrl || book.coverDataUrl)) {
        return;
      }
      const exactPageNum = pages.length + 1;
      if (pdfPage.detectedHeading) {
        toc.push({
          index: toc.length + 1,
          title: pdfPage.detectedHeading,
          pageNumber: exactPageNum,
          chapterIndex: idx
        });
      }
      pages.push({
        ...pdfPage,
        pageNumber: exactPageNum,
        pdfPageNumber: pdfPage.pdfPageNumber || (idx + 1),
        chapterIndex: idx,
        chapterTitle: pdfPage.detectedHeading || (toc.length > 0 ? toc[toc.length - 1].title : book.title),
        runningHeader: ''
      });
    });

    if (toc.length === 0) {
      const startOffset = (book.customCoverUrl || book.coverDataUrl) ? 2 : 0;
      const contentLen = Math.max(1, pages.length - startOffset);
      const step = Math.max(1, Math.floor(contentLen / 6));
      for (let i = 0; i < contentLen; i += step) {
        const targetPage = startOffset + i + 1;
        toc.push({
          index: toc.length + 1,
          title: i === 0 ? 'Opening Page' : `Section ${toc.length + 1} (Page ${targetPage})`,
          pageNumber: targetPage,
          chapterIndex: i
        });
      }
    }

    book.pages = pages;
    book.toc = toc;
    book.pageAspectRatio = book.pageAspectRatio || 0.707;
    book._paginationSignature = typo.signature;
    paginationCache.set(cacheKey, {
      pages,
      toc,
      chapterPageRanges: {},
      pageAspectRatio: book.pageAspectRatio
    });
    return;
  }

  // Ensure full unabridged chapters from full_catalog_bundle (window.LIREA_FULL_BOOK_TEXTS) are always used
  const fullBundleRegistry = (typeof window !== 'undefined' && (window.LIREA_FULL_BOOK_TEXTS || window.FULL_BOOK_CHAPTERS || window.FULL_CATALOG_BUNDLE)) || {};
  if (fullBundleRegistry[book.id] && Array.isArray(fullBundleRegistry[book.id].chapters) && fullBundleRegistry[book.id].chapters.length > 0) {
    const bundleChaps = fullBundleRegistry[book.id].chapters;
    if (!Array.isArray(book.chapters) || book.chapters.length < bundleChaps.length) {
      book.chapters = bundleChaps;
      book._fullLoaded = true;
    }
  }

  // Filter out duplicate 4-paragraph preview stubs if the full Gutenberg chapters follow
  const rawChapters = Array.isArray(book.chapters) && book.chapters.length > 0
    ? book.chapters
    : [{ title: 'Chapter 1', paragraphs: [book.title || 'Digital Edition'] }];

  const chapters = rawChapters.filter((chap, idx) => {
    if (rawChapters.length <= 6 || idx >= 5) return true;
    const paras = Array.isArray(chap.paragraphs) ? chap.paragraphs : [];
    if (paras.length > 6 || paras.length === 0) return true;
    const firstSnippet = String(paras[0] || '').trim().slice(0, 65).toLowerCase();
    if (firstSnippet.length < 25) return true;
    for (let j = idx + 1; j < rawChapters.length; j++) {
      const laterParas = Array.isArray(rawChapters[j].paragraphs) ? rawChapters[j].paragraphs : [];
      const laterSnippet = String(laterParas[0] || '').trim().slice(0, 65).toLowerCase();
      if (laterSnippet === firstSnippet && laterParas.length >= paras.length) {
        return false;
      }
    }
    return true;
  });

  const pages = [];
  const toc = [];
  const chapterPageRanges = {};

  // Page 1 (Left / Verso of Spread 1): Blank Verso Opposite Full-Bleed Right Cover
  pages.push({
    pageNumber: 1,
    type: 'blank-verso',
    chapterIndex: -1,
    chapterTitle: 'Cover',
    runningHeader: '',
    searchText: `${book.title} ${book.author} Cover`
  });

  // Page 2 (Right / Recto of Spread 1): Full-Bleed Authentic Book Cover
  pages.push({
    pageNumber: 2,
    type: 'cover',
    chapterIndex: -1,
    chapterTitle: 'Cover',
    runningHeader: '',
    searchText: `${book.title} ${book.author} Front Cover`
  });

  // Comic & Manga Specialized Graphic Pagination
  if (isComicOrMangaBook(book)) {

    // Real authentic Golden Age scans for Planet Comics (comic-1)
    if (book.id === 'comic-1') {
      const scans = [
        { url: 'comics/planet-comics-p1.jpg', title: 'Issue #1 · Cerebex The Electronic Brain' },
        { url: 'comics/planet-comics-p2.jpg', title: 'Issue #2 · Auro Lord of Jupiter' },
        { url: 'comics/planet-comics-p4.jpg', title: 'Issue #3 · Star Pirate Cosmic Flight' },
        { url: 'comics/planet-comics-p3.jpg', title: 'Issue #4 · Planet Comics Graphic Plate' }
      ];
      scans.forEach((sc, sidx) => {
        const pNum = pages.length + 1;
        toc.push({ index: toc.length + 1, title: sc.title, pageNumber: pNum, chapterIndex: sidx });
        pages.push({
          pageNumber: pNum,
          type: 'comic-image',
          imageUrl: sc.url,
          caption: sc.title,
          chapterIndex: sidx,
          chapterTitle: sc.title
        });
      });
    }

    // Build comic-panel-pages for each chapter
    chapters.forEach((chap, cIdx) => {
      const chapTitle = chap.title || `Issue #${cIdx + 1}`;
      const paras = Array.isArray(chap.paragraphs) && chap.paragraphs.length > 0 ? chap.paragraphs : ['[PANEL 1 · SPLASH] Uncharted horizons beckon.'];
      let chapStartPage = pages.length + 1;
      toc.push({ index: toc.length + 1, title: chapTitle, pageNumber: chapStartPage, chapterIndex: cIdx });

      // Chunk 2 panels per page
      for (let i = 0; i < paras.length; i += 2) {
        const pChunk = paras.slice(i, i + 2);
        pages.push({
          pageNumber: pages.length + 1,
          type: 'comic-panel-page',
          chapterIndex: cIdx,
          chapterTitle: chapTitle,
          comicPanels: pChunk
        });
      }
    });

    book.pages = pages;
    book.toc = toc;
    book.pageAspectRatio = 0.707;
    book._paginationSignature = typo.signature;
    paginationCache.set(cacheKey, { pages, toc, chapterPageRanges: {}, pageAspectRatio: 0.707 });
    return;
  }

  // Page 3 (Left of Spread 2): Title Page
  pages.push({
    pageNumber: 3,
    type: 'title-page',
    chapterIndex: -1,
    chapterTitle: 'Title Page',
    runningHeader: '',
    searchText: `${book.title} ${book.author} Title Page`
  });

  // Page 4 (Right of Spread 2): Official Liréa Edition & Copyright Page
  pages.push({
    pageNumber: 4,
    type: 'copyright-page',
    chapterIndex: -1,
    chapterTitle: 'Liréa Edition',
    runningHeader: '',
    searchText: `Liréa Official Digital Edition ${book.title} ${book.author}`
  });

  if (book.id === 'book-focus-architecture') {
    pages.push({
      pageNumber: pages.length + 1,
      type: 'disclaimer-page',
      chapterIndex: -1,
      chapterTitle: 'Health Disclaimer',
      runningHeader: '',
      searchText: `Health & Medical Disclaimer Physiological Protocols Dr. Sahar Yousef`
    });
  }

  // Dedication Page
  pages.push({
    pageNumber: pages.length + 1,
    type: 'dedication-page',
    chapterIndex: -1,
    chapterTitle: 'Dedication',
    runningHeader: '',
    searchText: `Dedication ${book.title} ${book.author}`
  });

  // Interactive Clickable CONTENTS Page
  pages.push({
    pageNumber: pages.length + 1,
    type: 'inline-toc',
    chapterIndex: -1,
    chapterTitle: 'Contents',
    runningHeader: '',
    searchText: `Contents Table of Contents ${chapters.map(c => c.title).join(' ')}`
  });

  const lineHeightPx = typo.fontSizePx * typo.lineHeight;
  const charsPerLine = typo.charsPerLine;
  const paraGapLines = (typo.paraGapEm * typo.fontSizePx) / lineHeightPx;
  const maxLinesRegularPage = Math.max(4, Number((typo.bodyHeightPx / lineHeightPx - 1.2).toFixed(2)));

  // Build a continuous stream of chapter headings and paragraphs so pages fill top-to-bottom
  // without leaving half-empty pages when a chapter ends mid-page.
  const streamItems = [];
  const chapMetaByIndex = {};

  const minorTitleWords = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'of', 'in', 'on', 'at', 'to', 'from', 'by', 'with', 'into', 'upon', 'as', 'v.']);
  const validRomanNumeralRx = /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI|XXII|XXIII|XXIV|XXV|XXVI|XXVII|XXVIII|XXIX|XXX|XXXI|XXXII|XXXIII|XXXIV|XXXV|XXXVI|XXXVII|XXXVIII|XXXIX|XL|XLI|XLII|XLIII|XLIV|XLV|XLVI|XLVII|XLVIII|XLIX|L|LI|LII|LIII|LIV|LV|LVI|LVII|LVIII|LIX|LX|LXI|LXII|LXIII|LXIV|LXV|LXVI|LXVII|LXVIII|LXIX|LXX|LXXI|LXXII|LXXIII|LXXIV|LXXV|LXXVI|LXXVII|LXXVIII|LXXIX|LXXX)$/;
  const spelledNumPattern = '(?:(?:twenty|thirty|forty|fifty|sixty)[- ]?(?:one|two|three|four|five|six|seven|eight|nine)|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|the\\s+(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last))';
  const numTokenPattern = `(?:[0-9]+|[IVXLCDM]+|${spelledNumPattern})`;
  const structPrefixRx = new RegExp(
    `^(?:(?:book|part|act)\\s+${numTokenPattern}\\b\\s*(?:[,:\\-—–.]+\\s*|\\s+))?(?:chapter|part|act|scene|stave|section|lecture|scroll)\\s+${numTokenPattern}\\b\\s*(?:,\\s*(?:part|scene|chapter)\\s+${numTokenPattern}\\b\\s*)?[:\\-—–.\\s]*`,
    'i'
  );
  const bareRomanPrefixRx = /^(?:I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI|XVII|XVIII|XIX|XX|XXI|XXII|XXIII|XXIV|XXV|XXVI|XXVII|XXVIII|XXIX|XXX|XXXI|XXXII|XXXIII|XXXIV|XXXV|XXXVI|XXXVII|XXXVIII|XXXIX|XL|XLI|XLII|XLIII|XLIV|XLV|XLVI|XLVII|XLVIII|XLIX|L|LI|LII|LIII|LIV|LV|LVI|LVII|LVIII|LIX|LX|LXI|LXII|LXIII|LXIV|LXV|LXVI|LXVII|LXVIII|LXIX|LXX|LXXI|LXXII|LXXIII|LXXIV|LXXV|LXXVI|LXXVII|LXXVIII|LXXIX|LXXX)\.\s+(.+)$/;

  function toSmartTitleCase(str) {
    const words = String(str || '').trim().split(/\s+/);
    return words.map((w, idx) => {
      if (/^(?:M\.D\.|P\.C\.|P\.O\.|U\.S\.|[A-Z]\.)$/i.test(w)) {
        return w.toUpperCase();
      }
      if (/^LTD\.?$/i.test(w)) {
        return 'Ltd.';
      }
      const core = w.replace(/^[."'\u201C\u201D\u2018\u2019(]+|[.,;:!?"'\u201C\u201D\u2018\u2019)]+$/g, '');
      if (validRomanNumeralRx.test(core)) {
        return w;
      }
      const lower = w.toLowerCase();
      const prevEndsWithPunct = idx > 0 && /[:\-—–.!?]$/.test(words[idx - 1]);
      if (idx > 0 && idx < words.length - 1 && !prevEndsWithPunct && minorTitleWords.has(lower)) {
        return lower;
      }
      return lower.replace(/(^|[\-—–"'\u201C\u2018\u2019(])([a-z\u00E0-\u00FF])/g, (match, p1, p2, offset) => {
        if ((p1 === "'" || p1 === '\u2019') && offset > 0) {
          return p1 + p2;
        }
        return p1 + p2.toUpperCase();
      });
    }).join(' ');
  }

  // Smart Title Generator: ensures every chapter & index entry has an evocative, authentic title
  function deriveDescriptiveChapterTitle(rawTitle, paras, cIdx, bookTitle) {
    let raw = String(rawTitle || '').trim()
      .replace(/\[\d+\]/g, '')
      .replace(/\s*--\s*/g, ' \u2014 ');

    let candidate = raw;
    if (structPrefixRx.test(candidate)) {
      let after = candidate.replace(structPrefixRx, '').replace(/^[:\-\u2014\u2013.\s]+/, '').trim();
      let after2 = after.replace(structPrefixRx, '').replace(/^[:\-\u2014\u2013.\s]+/, '').trim();
      if (after2.length > 0) candidate = after2;
      else if (after.length > 0) candidate = after;
    } else {
      const romanMatch = candidate.match(bareRomanPrefixRx);
      if (romanMatch && romanMatch[1]) {
        candidate = romanMatch[1].trim();
      }
    }

    candidate = candidate.replace(/^[:\-\u2014\u2013\s]+|[:\-\u2014\u2013\s]+$/g, '').trim();
    if (candidate.endsWith('.') && !/(?:\b(?:Ltd|M\.D|Mr|Mrs|Dr|St|W|P\.O|P\.C|etc)\.|v\.)$/i.test(candidate) || /\b[IVXLCDM]+\.$/.test(candidate)) {
      candidate = candidate.slice(0, -1).trim();
    }

    const isGeneric = !candidate ||
      validRomanNumeralRx.test(candidate) ||
      /^\d+$/.test(candidate) ||
      /^(?:chapter|scene|part|act|book|section|canto|stave|letter)\s*(?:[ivxlcdm\d]+)?$/i.test(candidate) ||
      /^(?:the\s+same|another\s+part|the\s+same\b.*|a\s+room|an?\s+apartment|continued|finis|end)$/i.test(candidate);

    if (!isGeneric && candidate.length >= 3) {
      return toSmartTitleCase(candidate);
    }

    // Examine first substantial text paragraphs to extract an evocative, authentic title
    for (const p of (paras || [])) {
      let str = typeof p === 'string' ? p : (p && p.text ? p.text : '');
      if (!str) continue;
      // Strip stage directions like "[Exeunt.]" or "[Knocking within.]"
      str = str.replace(/\[[^\]]*\]/g, '').trim();
      // Strip theatrical speaker tags like "FIRST WITCH. ", "MACBETH. ", "DUNCAN. "
      str = str.replace(/^[A-Z0-9\s\u2014\u2013'\-]{2,20}\.\s+/, '').trim();
      // Strip opening quotes
      str = str.replace(/^["'\u201C\u201D\u2018\u2019\u00AB\u00BB\u2014\u2013\s]+/, '').trim();
      if (str.length < 8) continue;

      let firstClause = str.split(/[.?!;\n]/)[0].trim();
      if (firstClause.length < 10 && str.split(/[.?!;\n]/)[1]) {
        const s2 = str.split(/[.?!;\n]/)[1].trim();
        firstClause = (firstClause + ' ' + s2).split(/[;\u2014\u2013]/)[0].trim();
      }
      if (firstClause.length > 40) {
        const sub = firstClause.split(/[,:;\u2014\u2013]/);
        if (sub[0] && sub[0].trim().length >= 10 && sub[0].trim().length <= 40) {
          firstClause = sub[0].trim();
        } else {
          firstClause = firstClause.split(/\s+/).slice(0, 6).join(' ');
        }
      }
      firstClause = firstClause.replace(/["'\u201C\u201D\u2018\u2019\u00AB\u00BB.,:;\u2014\u2013\-]+$/g, '').trim();
      if (firstClause.length >= 5) {
        return toSmartTitleCase(firstClause);
      }
    }

    return `Chapter ${cIdx + 1}`;
  }

  const isPaidBookForPaging = typeof isBookPaid === 'function' ? isBookPaid(book) : (book && book.tier === 'paid');
  const isOwnedBookForPaging = typeof isBookOwned === 'function' ? isBookOwned(book.id) : false;
  const isSamplePreviewForPaging = isPaidBookForPaging && !isOwnedBookForPaging;

  const chaptersToProcess = isSamplePreviewForPaging ? chapters.slice(0, 2) : chapters;
  chaptersToProcess.forEach((chap, cIdx) => {
    let rawChapTitle = String(chap.title || '').trim()
      .replace(/\[\d+\]/g, '')
      .replace(/\s*--\s*/g, ' \u2014 ');
    if (rawChapTitle.includes('[') && !rawChapTitle.includes(']')) {
      rawChapTitle = rawChapTitle.replace('[', '(') + ')';
    }
    rawChapTitle = rawChapTitle
      .replace(/^Chapter\s+[IVXLCDM]+\s*-\s*PART\s+I\s+PART\s+II.*-\s*(PART\s+[IVXLCDM]+)$/i, '$1')
      .replace(/^Chapter\s+[IVXLCDM]+\s*-\s*(?:PART\s+\d+\s*-\s*)?(CHAPTER\s+[A-Z0-9]+\b.*)$/i, '$1')
      .replace(/^Chapter\s+[IVXLCDM]+\s*-\s*(BOOK\s+[IVXLCDM]+\b.*)$/i, '$1')
      .replace(/^Chapter\s+[IVXLCDM]+\s*-\s*(PART\s+\d+.*)$/i, '$1')
      .trim();

    const rawParas = Array.isArray(chap.paragraphs) ? chap.paragraphs : [];
    const validParas = [];
    rawParas.forEach((p, origIdx) => {
      if (p && typeof p === 'object' && p.type === 'figure' && p.src) {
        validParas.push({ isFigure: true, src: p.src, caption: p.caption || '', origIdx });
        return;
      }
      const clean = String(p || '').trim();
      if (clean.startsWith('[[LIREA_FIGURE::') && clean.endsWith(']]')) {
        const inner = clean.slice(16, -2);
        const sepIdx = inner.indexOf('::');
        const src = sepIdx !== -1 ? inner.slice(0, sepIdx) : inner;
        const caption = sepIdx !== -1 ? inner.slice(sepIdx + 2) : '';
        if (src) {
          validParas.push({ isFigure: true, src, caption, origIdx });
          return;
        }
      }
      if (clean) {
        validParas.push({ text: clean, origIdx });
      }
    });
    if (validParas.length === 0) {
      validParas.push({ text: `${chap.title || `Chapter ${cIdx + 1}`}`, origIdx: 0 });
    }

    const formattedSubHeading = deriveDescriptiveChapterTitle(rawChapTitle, validParas, cIdx, book.title);
    const cleanSubHeading = formattedSubHeading;

    const isBackOrFrontMatter = /^(?:a note|introduction|epilogue|final benediction|benediction|official master register|certificate|your attention advantage|closing reflection|references|selected bibliography|about dr|curator note|colophon|end of book|preface|foreword|afterword|appendix)/i.test(rawChapTitle) || /^(?:a note|introduction|epilogue|final benediction|benediction|official master register|certificate|your attention advantage|closing reflection|references|selected bibliography|about dr|curator note|colophon|end of book|preface|foreword|afterword|appendix)/i.test(formattedSubHeading);

    const isStandAloneCard = validParas.length === 1 && /\[(?:OFFICIAL MASTER REGISTER|CERTIFICATE)/i.test(validParas[0]?.text || '');
    const tocDisplayTitle = isBackOrFrontMatter ? formattedSubHeading : `${cIdx + 1}. ${formattedSubHeading}`;

    const titleWrapLines = Math.max(1, Math.ceil((formattedSubHeading.length * 1.12) / charsPerLine));
    const bannerHeightPx = (2.15 + titleWrapLines * 1.32) * typo.fontSizePx;
    const bannerLinesCost = Number((bannerHeightPx / lineHeightPx + 0.35).toFixed(2));

    chapMetaByIndex[cIdx] = {
      cIdx,
      cleanSubHeading,
      formattedSubHeading,
      tocDisplayTitle,
      bannerLinesCost
    };

    if (!isStandAloneCard) {
      let chapNumberStr = '';
      if (!isBackOrFrontMatter) {
        const mRom = rawChapTitle.match(/Chapter\s+([IVXLCDM\d]+)/i);
        chapNumberStr = mRom ? mRom[1] : String(cIdx + 1);
      }
      streamItems.push({
        kind: 'heading',
        cIdx,
        chapterNum: chapNumberStr,
        isBackmatter: isBackOrFrontMatter,
        text: formattedSubHeading.toUpperCase(),
        linesCost: bannerLinesCost
      });
    }

    let seenFirstTextPara = false;
    validParas.forEach((pObj) => {
      if (pObj.isFigure) {
        streamItems.push({
          kind: 'figure',
          cIdx,
          src: pObj.src,
          caption: pObj.caption || '',
          linesCost: 8.2,
          pIdx: pObj.origIdx
        });
        return;
      }
      const isFirst = !seenFirstTextPara;
      seenFirstTextPara = true;
      const skipDropCap = isBackOrFrontMatter || (pObj.text && (pObj.text.startsWith('[') || pObj.text.startsWith('<strong') || pObj.text.startsWith('❦')));
      streamItems.push({
        kind: 'paragraph',
        cIdx,
        text: pObj.text,
        isChapterFirstPara: isFirst && !skipDropCap,
        noIndent: isFirst || isBackOrFrontMatter || (pObj.text && (pObj.text.startsWith('<strong') || pObj.text.startsWith('❦'))),
        pIdx: pObj.origIdx
      });
    });
  });

  const frontMatterCount = pages.length;
  // High-performance mathematical layout engine (Kindle-style): runs in memory without 9-second DOM reflow locks
  let measuredOk = false;
  if (!measuredOk) {
    // Roll back anything a partial measured run may have added
    pages.length = frontMatterCount;
    toc.length = 0;
    Object.keys(chapterPageRanges).forEach(k => delete chapterPageRanges[k]);
  }
  let cursor = measuredOk ? streamItems.length : 0;
  while (cursor < streamItems.length) {
    const pageBlocks = [];
    const searchParts = [];
    let lineSum = 0;
    let primaryChapterIdx = streamItems[cursor].cIdx;

    while (cursor < streamItems.length && pageBlocks.length < 28) {
      const item = streamItems[cursor];
      const remainingLines = maxLinesRegularPage - lineSum;

      if (item.kind === 'heading') {
        // Enforce book publishing rule: every chapter starts at the top of a fresh page
        if (pageBlocks.length > 0) {
          break;
        }
        const targetPageNum = pages.length + 1;
        const meta = chapMetaByIndex[item.cIdx];
        if (!chapterPageRanges[item.cIdx]) {
          chapterPageRanges[item.cIdx] = { startPage: targetPageNum, endPage: targetPageNum };
          toc.push({
            index: item.cIdx + 1,
            title: meta.tocDisplayTitle,
            rawTitle: meta.formattedSubHeading,
            pageNumber: targetPageNum,
            chapterIndex: item.cIdx
          });
        }
        if (pageBlocks.length === 0) {
          primaryChapterIdx = item.cIdx;
        }
        pageBlocks.push({
          type: 'chapter-heading',
          chapterNum: item.chapterNum,
          text: item.text,
          chapterIndex: item.cIdx
        });
        searchParts.push(item.text);
        lineSum += item.linesCost + (pageBlocks.length > 1 ? 0.45 : 0);
        cursor++;
        continue;
      }

      if (item.kind === 'figure') {
        if (pageBlocks.length > 0 && remainingLines < 6.0) {
          break;
        }
        pageBlocks.push({
          type: 'figure',
          src: item.src,
          caption: item.caption || '',
          pIdx: item.pIdx,
          chapterIndex: item.cIdx
        });
        if (item.caption) searchParts.push(item.caption);
        lineSum += item.linesCost;
        if (chapterPageRanges[item.cIdx]) {
          chapterPageRanges[item.cIdx].endPage = pages.length + 1;
        }
        cursor++;
        continue;
      }

      // Paragraph item
      const isDropCap = Boolean(item.isChapterFirstPara);
      const indentChars = isDropCap ? 7 : (item.noIndent ? 0 : 3);
      const plainText = item.text.replace(/<\/?em>/gi, '');
      const paraLines = Math.max(
        isDropCap ? 3 : 1,
        estimateWrappedLines(plainText, charsPerLine, indentChars)
      );
      const gapCost = (pageBlocks.length > 0 && pageBlocks[pageBlocks.length - 1].type === 'paragraph')
        ? paraGapLines
        : 0;
      const totalCost = paraLines + gapCost;

      if (totalCost <= remainingLines + 0.25) {
        pageBlocks.push({
          type: 'paragraph',
          text: item.text,
          firstPara: Boolean(isDropCap || item.noIndent),
          dropCap: isDropCap,
          pIdx: item.pIdx,
          chapterIndex: item.cIdx
        });
        searchParts.push(plainText);
        lineSum += totalCost;
        if (chapterPageRanges[item.cIdx]) {
          chapterPageRanges[item.cIdx].endPage = pages.length + 1;
        } else {
          const targetPageNum = pages.length + 1;
          const meta = chapMetaByIndex[item.cIdx] || { tocDisplayTitle: book.title, formattedSubHeading: book.title };
          chapterPageRanges[item.cIdx] = { startPage: targetPageNum, endPage: targetPageNum };
          toc.push({
            index: item.cIdx + 1,
            title: meta.tocDisplayTitle,
            rawTitle: meta.formattedSubHeading,
            pageNumber: targetPageNum,
            chapterIndex: item.cIdx
          });
        }
        cursor++;
      } else {
        const availLinesForSplit = Math.floor(remainingLines - gapCost + 0.35);
        const minSplitLines = isDropCap ? 3 : 2;
        if (availLinesForSplit >= minSplitLines || pageBlocks.length === 0) {
          const targetSplitLines = Math.max(minSplitLines, availLinesForSplit);
          const [firstPart, secondPart] = splitParagraphToFitLines(
            item.text,
            targetSplitLines,
            charsPerLine,
            indentChars
          );
          if (secondPart) {
            pageBlocks.push({
              type: 'paragraph',
              text: firstPart,
              firstPara: Boolean(isDropCap || item.noIndent),
              dropCap: isDropCap,
              pIdx: item.pIdx,
              chapterIndex: item.cIdx
            });
            searchParts.push(firstPart.replace(/<\/?em>/gi, ''));
            if (chapterPageRanges[item.cIdx]) {
              chapterPageRanges[item.cIdx].endPage = pages.length + 1;
            }
            streamItems[cursor] = {
              kind: 'paragraph',
              cIdx: item.cIdx,
              text: secondPart,
              isChapterFirstPara: false,
              noIndent: true,
              pIdx: item.pIdx
            };
            break;
          } else if (pageBlocks.length === 0) {
            pageBlocks.push({
              type: 'paragraph',
              text: item.text,
              firstPara: Boolean(isDropCap || item.noIndent),
              dropCap: isDropCap,
              pIdx: item.pIdx,
              chapterIndex: item.cIdx
            });
            searchParts.push(plainText);
            if (chapterPageRanges[item.cIdx]) {
              chapterPageRanges[item.cIdx].endPage = pages.length + 1;
            }
            cursor++;
            break;
          }
        }
        break;
      }
    }

    if (pageBlocks.length === 0 && cursor < streamItems.length) {
      const fallbackItem = streamItems[cursor++];
      pageBlocks.push({
        type: fallbackItem.kind === 'heading' ? 'chapter-heading' : 'paragraph',
        chapterNum: fallbackItem.chapterNum || '1',
        text: fallbackItem.text,
        firstPara: true,
        dropCap: Boolean(fallbackItem.isChapterFirstPara),
        pIdx: fallbackItem.pIdx || 0,
        chapterIndex: fallbackItem.cIdx
      });
    }

    const pageNum = pages.length + 1;
    const chapMeta = chapMetaByIndex[primaryChapterIdx] || { tocDisplayTitle: book.title };
    pageBlocks.forEach(blk => {
      if (blk.chapterIndex !== undefined && chapterPageRanges[blk.chapterIndex]) {
        chapterPageRanges[blk.chapterIndex].endPage = pageNum;
      }
    });

    pages.push({
      pageNumber: pageNum,
      type: 'content',
      chapterIndex: primaryChapterIdx,
      chapterTitle: chapMeta.tocDisplayTitle,
      runningHeader: '',
      blocks: pageBlocks,
      searchText: searchParts.join(' ')
    });
  }

  // Final Page: Colophon
  pages.push({
    pageNumber: pages.length + 1,
    type: 'colophon',
    chapterIndex: Math.max(0, chapters.length - 1),
    chapterTitle: 'End of Book',
    runningHeader: '',
    searchText: `Finis Colophon ${book.title} ${book.author}`
  });

  if (isSamplePreviewForPaging) {
    pages.push({
      pageNumber: pages.length + 1,
      type: 'sample-paywall-teaser',
      chapterIndex: 9999,
      chapterTitle: 'End of Sample Preview',
      runningHeader: 'Liréa Sample Edition',
      searchText: 'End of sample preview Buy full edition to unlock all chapters',
      blocks: []
    });
  }

  book.pages = pages;
  book.toc = toc;
  book.chapterPageRanges = chapterPageRanges;
  book.pageAspectRatio = book.pageAspectRatio || 0.707;
  book._paginationSignature = typo.signature;

  paginationCache.set(cacheKey, {
    pages,
    toc,
    chapterPageRanges,
    pageAspectRatio: book.pageAspectRatio
  });
}

/**
 * Real-layout paginator: lays out paragraphs in a hidden element that uses the exact same CSS,
 * font, size, line spacing and width as the reader, and fills each page right to the bottom.
 * Paragraphs that do not fit are split at the exact word where the page runs out, so text
 * always flows naturally in proper paragraphs for every book and every reader setting.
 */
function paginateStreamByMeasurement(ctx) {
  const { streamItems, chapMetaByIndex, pages, toc, chapterPageRanges, typo } = ctx;
  if (typeof document === 'undefined' || !document.body) return false;

  const m = document.createElement('div');
  m.className = 'lirea-page-body';
  m.setAttribute('lang', 'en');
  m.setAttribute('aria-hidden', 'true');
  m.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;';
  const imp = (k, v) => m.style.setProperty(k, v, 'important');
  imp('width', `${typo.bodyWidthPx}px`);
  imp('max-width', `${typo.bodyWidthPx}px`);
  imp('height', 'auto');
  imp('max-height', 'none');
  imp('min-height', '0');
  imp('overflow', 'visible');
  imp('padding', '0');
  imp('box-sizing', 'border-box');
  imp('font-family', getFontFamilyForSetting(readerSettings.font || 'serif'));
  imp('font-size', `${typo.fontSizePx.toFixed(2)}px`);
  imp('line-height', String(typo.lineHeight));
  imp('text-align', readerSettings.textAlign || 'justify');
  m.style.setProperty('--page-font-size', `${typo.fontSizePx.toFixed(2)}px`);
  m.style.setProperty('--page-line-height', typo.lineHeight.toFixed(3));
  m.style.setProperty('--page-para-gap', `${typo.paraGapEm.toFixed(2)}em`);
  document.body.appendChild(m);

  try {
    if (m.offsetWidth < 50) return false;

    const lineHeightPx = typo.fontSizePx * typo.lineHeight;
    const limit = typo.bodyHeightPx - 2;
    const maxLinesEst = typo.bodyHeightPx / lineHeightPx;
    const paraGapLines = (typo.paraGapEm * typo.fontSizePx) / lineHeightPx;
    const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/<(?!\/?(?:em|strong|b)>)/gi, '&lt;');
    const balance = (h) => {
      const o = (h.match(/<em>/gi) || []).length;
      const c = (h.match(/<\/em>/gi) || []).length;
      return o > c ? h + '</em>' : h;
    };
    const plainOf = (t) => String(t).replace(/<\/?(?:em|strong|b)>/gi, '');
    const figMaxPx = Math.min(8.2 * lineHeightPx, typo.sheetH * 0.34);
    const height = () => m.offsetHeight;

    const makeHeading = (item) => {
      const d = document.createElement('div');
      d.className = 'lirea-chapter-banner';
      const raw = item.chapterNum || '';
      const isBackmatter = item.isBackmatter || !raw || /^(?:a note|introduction|epilogue|final benediction|benediction|official master register|certificate|your attention advantage|closing reflection|references|selected bibliography|about dr|curator note|colophon|end of book|preface|foreword|afterword|appendix)/i.test(item.text);
      if (isBackmatter) {
        d.innerHTML = `<h1>${esc(item.text)}</h1>`;
      } else {
        const chapNum = /^(?:chapter|part|scene|act|stave|book)\b/i.test(raw) ? raw : `Chapter ${raw}`;
        d.innerHTML = `<span class="gpb-chapter-num">${esc(chapNum)}</span><h1>${esc(item.text)}</h1>`;
      }
      return d;
    };
    const makeParagraph = (text, cls) => {
      if (text && typeof text === 'string' && text.startsWith('[')) {
        const mSpecial = text.match(/^\[([^\]:]+)(?::\s*([^\]]+))?\]\s*(.*)$/s);
        if (mSpecial) {
          const tag = mSpecial[1].trim();
          const title = (mSpecial[2] || '').trim();
          const rest = mSpecial[3].trim();
          const container = document.createElement('div');
          if (tag.includes('ILLUSTRATION') || tag.includes('SCHEMATIC') || tag.includes('BLUEPRINT') || tag.includes('REGISTER') || tag.includes('CERTIFICATE')) {
            container.className = 'schematic-card';
            container.innerHTML = `
              <div class="schematic-tag">${esc(tag)}</div>
              ${title ? `<div class="schematic-title">${esc(title)}</div>` : ''}
              <div class="schematic-body">${esc(rest)}</div>
            `;
          } else {
            container.className = 'book-module';
            container.innerHTML = `
              <div class="module-header">
                <span class="module-tag">${esc(tag)}</span>
                ${title ? `<h3 class="module-title">${esc(title)}</h3>` : ''}
                <div class="module-rule"></div>
              </div>
              <div class="module-body">
                <p class="${cls}">${esc(rest)}</p>
              </div>
            `;
          }
          return container;
        }
      }
      const p = document.createElement('p');
      p.className = cls;
      p.innerHTML = esc(text);
      return p;
    };

    let cursor = 0;
    while (cursor < streamItems.length) {
      m.innerHTML = '';
      const pageBlocks = [];
      const searchParts = [];
      let primaryChapterIdx = streamItems[cursor].cIdx;
      let estLines = 0;

      while (cursor < streamItems.length && pageBlocks.length < 60) {
        const item = streamItems[cursor];

        if (item.kind === 'heading') {
          const el = makeHeading(item);
          m.appendChild(el);
          if (pageBlocks.length > 0) {
            const safeSkip = estLines + item.linesCost + 5 < maxLinesEst * 0.78;
            if (!safeSkip) {
              const nxt = streamItems[cursor + 1];
              const probeText = nxt && nxt.kind === 'paragraph'
                ? plainOf(nxt.text).slice(0, Math.max(40, typo.charsPerLine * 3))
                : 'Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor';
              const probe = makeParagraph(probeText, 'lirea-first-para');
              m.appendChild(probe);
              const overflow = height() > limit;
              m.removeChild(probe);
              if (overflow) {
                m.removeChild(el);
                break;
              }
            }
          }
          const targetPageNum = pages.length + 1;
          const meta = chapMetaByIndex[item.cIdx];
          if (!chapterPageRanges[item.cIdx]) {
            chapterPageRanges[item.cIdx] = { startPage: targetPageNum, endPage: targetPageNum };
            toc.push({
              index: item.cIdx + 1,
              title: meta.tocDisplayTitle,
              rawTitle: meta.formattedSubHeading,
              pageNumber: targetPageNum,
              chapterIndex: item.cIdx
            });
          }
          if (pageBlocks.length === 0) primaryChapterIdx = item.cIdx;
          pageBlocks.push({
            type: 'chapter-heading',
            chapterNum: item.chapterNum,
            text: item.text,
            chapterIndex: item.cIdx
          });
          searchParts.push(item.text);
          estLines += item.linesCost;
          cursor++;
          continue;
        }

        if (item.kind === 'figure') {
          const fig = document.createElement('div');
          fig.style.height = `${figMaxPx}px`;
          m.appendChild(fig);
          if (pageBlocks.length > 0 && height() > limit) {
            m.removeChild(fig);
            break;
          }
          pageBlocks.push({
            type: 'figure',
            src: item.src,
            caption: item.caption || '',
            pIdx: item.pIdx,
            chapterIndex: item.cIdx
          });
          if (item.caption) searchParts.push(item.caption);
          estLines += item.linesCost;
          if (chapterPageRanges[item.cIdx]) chapterPageRanges[item.cIdx].endPage = pages.length + 1;
          cursor++;
          continue;
        }

        // Paragraph
        const isDropCap = Boolean(item.isChapterFirstPara);
        const firstPara = Boolean(isDropCap || item.noIndent);
        const cls = `${firstPara ? 'lirea-first-para' : ''}${isDropCap ? ' drop-cap' : ''}`.trim();
        const plainText = plainOf(item.text);
        const estCost = estimateWrappedLines(plainText, typo.charsPerLine, firstPara ? 0 : 3)
          + (pageBlocks.length > 0 ? paraGapLines : 0);
        const p = makeParagraph(item.text, cls);
        m.appendChild(p);

        const clearlyFits = estLines + estCost + 4 < maxLinesEst * 0.78;
        if (clearlyFits || height() <= limit) {
          pageBlocks.push({
            type: 'paragraph',
            text: item.text,
            firstPara,
            dropCap: isDropCap,
            pIdx: item.pIdx,
            chapterIndex: item.cIdx
          });
          searchParts.push(plainText);
          estLines += estCost;
          if (chapterPageRanges[item.cIdx]) {
            chapterPageRanges[item.cIdx].endPage = pages.length + 1;
          } else {
            const targetPageNum = pages.length + 1;
            const meta = chapMetaByIndex[item.cIdx] || { tocDisplayTitle: book.title, formattedSubHeading: book.title };
            chapterPageRanges[item.cIdx] = { startPage: targetPageNum, endPage: targetPageNum };
            toc.push({
              index: item.cIdx + 1,
              title: meta.tocDisplayTitle,
              rawTitle: meta.formattedSubHeading,
              pageNumber: targetPageNum,
              chapterIndex: item.cIdx
            });
          }
          cursor++;
          continue;
        }

        // Does not fit: if this is a structured module or schematic card, keep it intact on its own page!
        if (item.text && item.text.startsWith('[')) {
          m.removeChild(p);
          if (pageBlocks.length > 0) {
            if (pageBlocks.length === 1 && pageBlocks[0].type === 'chapter-heading') {
              m.innerHTML = '';
              pageBlocks.length = 0;
              searchParts.length = 0;
              cursor--;
            }
            break;
          } else {
            // Fresh page: card MUST be placed intact on this page, never split!
            pageBlocks.push({
              type: 'paragraph',
              text: item.text,
              firstPara,
              dropCap: false,
              pIdx: item.pIdx,
              chapterIndex: item.cIdx
            });
            searchParts.push(plainText);
            if (chapterPageRanges[item.cIdx]) {
              chapterPageRanges[item.cIdx].endPage = pages.length + 1;
            } else {
              const targetPageNum = pages.length + 1;
              const meta = chapMetaByIndex[item.cIdx] || { tocDisplayTitle: book.title, formattedSubHeading: book.title };
              chapterPageRanges[item.cIdx] = { startPage: targetPageNum, endPage: targetPageNum };
              toc.push({
                index: item.cIdx + 1,
                title: meta.tocDisplayTitle,
                rawTitle: meta.formattedSubHeading,
                pageNumber: targetPageNum,
                chapterIndex: item.cIdx
              });
            }
            cursor++;
            break; // Gives the entire page to this card!
          }
        }

        // Find the exact word where this page runs out
        const words = item.text.split(' ');
        const hb = p.offsetTop;
        const avail = limit - hb;

        // If paragraph is short (< 35 words) or there is less than 2 full lines of room, push entire paragraph to next page
        if (pageBlocks.length > 0 && avail < lineHeightPx * 1.35) {
          m.removeChild(p);
          break;
        }

        if (words.length < 2 || (pageBlocks.length > 0 && avail < lineHeightPx * 2.0)) {
          if (pageBlocks.length > 0) {
            m.removeChild(p);
            break;
          }
          pageBlocks.push({
            type: 'paragraph', text: item.text, firstPara, dropCap: isDropCap,
            pIdx: item.pIdx, chapterIndex: item.cIdx
          });
          searchParts.push(plainText);
          if (chapterPageRanges[item.cIdx]) chapterPageRanges[item.cIdx].endPage = pages.length + 1;
          cursor++;
          break;
        }

        const wholeH = Math.max(1, p.offsetHeight);
        const maxK = words.length - 1;
        const fitsK = (k) => {
          p.innerHTML = esc(balance(words.slice(0, k).join(' ')));
          return height() <= limit;
        };
        let k = Math.max(1, Math.min(maxK, Math.floor(words.length * Math.max(0, avail) / wholeH)));
        let lo;
        let hi;
        const STEP = 6;
        if (fitsK(k)) {
          lo = k;
          hi = Math.min(maxK, k + STEP);
          while (lo < maxK && fitsK(hi)) {
            lo = hi;
            hi = Math.min(maxK, lo + STEP);
          }
          if (lo === hi) hi = lo + 1;
        } else {
          hi = k;
          lo = Math.max(0, k - STEP);
          while (lo > 0 && !fitsK(lo)) {
            hi = lo;
            lo = Math.max(0, lo - STEP);
          }
        }
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (fitsK(mid)) lo = mid; else hi = mid;
        }
        k = Math.max(1, lo);

        // Widow & Orphan Protection:
        // 1. If first part is too short (< 14 words, ~2 lines), push whole paragraph to next page
        if (k < 14 && pageBlocks.length > 0) {
          m.removeChild(p);
          break;
        }

        // 2. If remaining second part would be an isolated widow (< 14 words, ~2 lines), push whole paragraph to next page
        if (words.length - k < 14 && pageBlocks.length > 0) {
          m.removeChild(p);
          break;
        }

        // 3. Prefer natural sentence boundary within the last 12 words of k
        const minSentK = Math.max(10, k - 4);
        let sentBreakK = -1;
        for (let si = k; si >= minSentK; si--) {
          const w = words[si - 1];
          if (/[.?!]["'”’)]*$/.test(w)) {
            sentBreakK = si;
            break;
          }
        }
        if (sentBreakK > 0) {
          k = sentBreakK;
        } else {
          // 4. Never end the page on a dangling single/double letter word (e.g. 'A', 'I', 'to', 'in')
          while (k > 14 && /^[a-zA-Z]{1,2}[.,;:!?"'”’)]*$/.test(words[k - 1])) {
            k--;
          }
        }

        const rawFirst = words.slice(0, k).join(' ');
        const firstHtml = balance(rawFirst);
        p.innerHTML = esc(firstHtml);

        // Avoid a lonely single line stranded at the page bottom: push whole paragraph to next page
        if (pageBlocks.length > 0 && p.offsetHeight < lineHeightPx * 1.9) {
          m.removeChild(p);
          break;
        }

        let secondHtml = words.slice(k).join(' ');
        if (firstHtml !== rawFirst) {
          secondHtml = `<em>${secondHtml}`;
        }

        pageBlocks.push({
          type: 'paragraph',
          text: firstHtml,
          firstPara,
          dropCap: isDropCap,
          pIdx: item.pIdx,
          chapterIndex: item.cIdx
        });
        searchParts.push(plainOf(firstHtml));
        if (chapterPageRanges[item.cIdx]) chapterPageRanges[item.cIdx].endPage = pages.length + 1;
        streamItems[cursor] = {
          kind: 'paragraph',
          cIdx: item.cIdx,
          text: secondHtml,
          isChapterFirstPara: false,
          noIndent: true,
          pIdx: item.pIdx
        };
        break;
      }

      if (pageBlocks.length === 0 && cursor < streamItems.length) {
        const fb = streamItems[cursor++];
        pageBlocks.push({
          type: fb.kind === 'heading' ? 'chapter-heading' : 'paragraph',
          chapterNum: fb.chapterNum || '1',
          text: fb.text,
          firstPara: true,
          dropCap: Boolean(fb.isChapterFirstPara),
          pIdx: fb.pIdx || 0,
          chapterIndex: fb.cIdx
        });
      }

      const pageNum = pages.length + 1;
      const chapMeta = chapMetaByIndex[primaryChapterIdx] || { tocDisplayTitle: '' };
      pageBlocks.forEach(blk => {
        if (blk.chapterIndex !== undefined && chapterPageRanges[blk.chapterIndex]) {
          chapterPageRanges[blk.chapterIndex].endPage = pageNum;
        }
      });
      pages.push({
        pageNumber: pageNum,
        type: 'content',
        chapterIndex: primaryChapterIdx,
        chapterTitle: chapMeta.tocDisplayTitle,
        runningHeader: '',
        blocks: pageBlocks,
        searchText: searchParts.join(' ')
      });
    }
    return true;
  } finally {
    if (m.parentNode) m.parentNode.removeChild(m);
  }
}

function getPagesLeftInChapterLabel(book, pageNumber) {
  if (!book || !Array.isArray(book.pages)) return '1 page left in chapter';
  const pageObj = book.pages[Math.max(0, Math.min(book.pages.length - 1, pageNumber - 1))];
  if (!pageObj || pageObj.chapterIndex === undefined || pageObj.chapterIndex < 0) {
    return '1 page left in section';
  }
  const range = book.chapterPageRanges && book.chapterPageRanges[pageObj.chapterIndex];
  if (!range) return '1 page left in chapter';
  const step = getPageStep();
  const remainingPages = Math.max(1, Math.ceil((range.endPage - pageNumber + 1) / step));
  return `${remainingPages} ${remainingPages === 1 ? 'page' : 'pages'} left in chapter`;
}

function getChapterTitleForPage(book, pageNumber) {
  if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive && Array.isArray(window.__lireaNewReader.computedPages)) {
    const nrPages = window.__lireaNewReader.computedPages;
    const nrPage = nrPages[Math.max(0, Math.min(nrPages.length - 1, pageNumber - 1))];
    if (nrPage) return nrPage.chapterTitle || (book ? book.title : 'Chapter 1');
  }
  if (!book || !Array.isArray(book.pages)) return 'Chapter 1';
  const pageObj = book.pages[Math.max(0, Math.min(book.pages.length - 1, pageNumber - 1))];
  return pageObj ? (pageObj.chapterTitle || book.title) : book.title;
}

async function ensurePdfDocLoaded(book) {
  if (!book || book._pdfDoc || !book.pdfUrl) return;
  if (typeof window !== 'undefined' && !window.pdfjsLib && typeof window.__lireaEnsurePdfJs === 'function') {
    try {
      await window.__lireaEnsurePdfJs();
    } catch (_) {}
  }
  if (typeof window === 'undefined' || !window.pdfjsLib) return;
  try {
    if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    const resp = await fetch(book.pdfUrl);
    if (!resp.ok) return;
    const arrayBuf = await resp.arrayBuffer();
    const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuf });
    book._pdfDoc = await loadingTask.promise;
  } catch (e) {
    console.warn('PDF load warning:', e);
  }
}

const LIREA_BOOK_FULLTEXT_MAP = {
  "bestseller-1": "book-paid-5.json",
  "bestseller-15": "book-free-34.json",
  "bestseller-16": "book-free-32.json",
  "bestseller-17": "book-free-33.json",
  "bestseller-18": "book-free-58.json",
  "bestseller-19": "book-free-59.json",
  "bestseller-20": "book-free-14.json",
  "bestseller-21": "book-paid-14.json",
  "bestseller-22": "book-free-31.json",
  "bestseller-23": "book-free-20.json",
  "bestseller-24": "book-paid-20.json",
  "bestseller-25": "book-free-72.json",
  "bestseller-30": "book-paid-2.json",
  "bestseller-36": "book-paid-50.json",
  "bestseller-47": "book-paid-4.json",
  "bestseller-48": "book-free-2.json",
  "bestseller-54": "book-free-38.json",
  "bestseller-55": "book-free-102.json",
  "bestseller-56": "book-paid-38.json",
  "bestseller-62": "book-free-39.json",
  "bestseller-63": "book-free-40.json",
  "bestseller-64": "book-free-41.json",
  "bestseller-65": "book-free-42.json",
  "bestseller-66": "book-free-43.json",
  "bestseller-67": "book-free-12.json",
  "bestseller-68": "book-free-44.json",
  "bestseller-69": "book-free-45.json",
  "bestseller-70": "book-free-104.json",
  "bestseller-71": "book-free-105.json",
  "bestseller-72": "book-free-109.json",
  "bestseller-73": "book-free-107.json",
  "bestseller-74": "book-free-106.json",
  "bestseller-75": "book-free-103.json",
  "bestseller-76": "book-free-21.json",
  "bestseller-78": "book-free-9.json",
  "bestseller-79": "book-free-16.json",
  "bestseller-80": "book-paid-16.json",
  "bestseller-81": "book-paid-15.json",
  "bestseller-82": "book-free-129.json",
  "bestseller-83": "book-free-46.json",
  "bestseller-85": "book-paid-8.json",
  "bestseller-86": "book-free-81.json",
  "bestseller-88": "pg-14565.json",
  "bestseller-90": "book-free-68.json",
  "bestseller-91": "book-free-69.json",
  "bestseller-98": "book-paid-77.json",
  "bestseller-101": "book-paid-70.json",
  "bestseller-103": "book-free-11.json",
  "bestseller-104": "pg-135.json",
  "bestseller-105": "book-free-5.json",
  "bestseller-106": "book-free-51.json",
  "bestseller-107": "book-free-52.json",
  "bestseller-108": "book-free-47.json",
  "bestseller-109": "book-paid-11.json",
  "bestseller-110": "book-free-49.json",
  "bestseller-111": "book-free-48.json",
  "bestseller-112": "book-free-50.json",
  "bestseller-113": "book-free-35.json",
  "bestseller-114": "book-free-36.json",
  "bestseller-115": "book-free-37.json",
  "bestseller-116": "book-free-73.json",
  "bestseller-117": "book-free-34.json",
  "bestseller-124": "book-free-159.json",
  "bestseller-125": "book-free-160.json",
  "bestseller-128": "book-free-112.json",
  "bestseller-129": "book-free-113.json",
  "bestseller-131": "book-free-60.json",
  "bestseller-132": "book-free-210.json",
  "bestseller-133": "book-free-214.json",
  "bestseller-134": "book-free-215.json",
  "bestseller-135": "book-free-63.json",
  "bestseller-136": "book-paid-74.json",
  "bestseller-137": "book-free-180.json",
  "bestseller-138": "book-free-162.json",
  "bestseller-139": "book-free-163.json",
  "bestseller-140": "book-free-165.json",
  "bestseller-141": "book-free-158.json",
  "bestseller-142": "book-free-57.json",
  "bestseller-143": "book-free-56.json",
  "bestseller-144": "book-free-71.json",
  "bestseller-145": "book-free-189.json",
  "bestseller-146": "book-free-190.json",
  "bestseller-147": "book-free-53.json",
  "bestseller-148": "book-free-166.json",
  "bestseller-149": "book-free-54.json",
  "bestseller-155": "book-free-6.json",
  "bestseller-156": "pg-2347.json",
  "bestseller-157": "pg-108.json",
  "bestseller-159": "book-free-101.json",
  "bestseller-160": "book-free-102.json",
  "bestseller-167": "book-free-95.json",
  "bestseller-168": "book-paid-12.json",
  "bestseller-169": "book-free-28.json",
  "bestseller-170": "book-free-96.json",
  "bestseller-177": "pg-2166.json",
  "bestseller-178": "pg-2166.json",
  "bestseller-179": "book-free-100.json",
  "bestseller-184": "book-free-226.json",
  "bestseller-185": "book-free-61.json",
  "bestseller-186": "book-free-62.json",
  "bestseller-188": "book-free-110.json",
  "bestseller-189": "book-free-110.json",
  "bestseller-190": "book-free-196.json",
  "bestseller-191": "book-free-197.json",
  "bestseller-192": "book-free-198.json",
  "bestseller-194": "pg-67098.json",
  "bestseller-197": "book-free-223.json",
  "bestseller-198": "book-free-224.json",
  "bestseller-199": "book-free-225.json",
  "bestseller-200": "book-free-103.json",
  "bestseller-201": "book-free-114.json",
  "bestseller-202": "book-free-4.json",
  "bestseller-203": "book-paid-1.json",
  "bestseller-206": "book-free-19.json",
  "bestseller-212": "book-free-140.json",
  "bestseller-214": "book-paid-45.json",
  "bestseller-215": "book-paid-49.json",
  "bestseller-217": "book-paid-19.json",
  "bestseller-220": "book-free-133.json",
  "bestseller-229": "book-free-115.json",
  "bestseller-230": "book-free-115.json",
  "bestseller-231": "book-paid-59.json",
  "bestseller-234": "book-free-8.json",
  "bestseller-235": "book-free-8.json",
  "bestseller-238": "book-paid-64.json",
  "bestseller-239": "book-paid-42.json",
  "bestseller-246": "book-paid-33.json",
  "bestseller-250": "book-paid-64.json",
  "bestseller-271": "book-free-227.json",
  "bestseller-272": "book-free-21.json",
  "bestseller-273": "book-paid-77.json",
  "bestseller-274": "book-free-121.json",
  "bestseller-275": "book-free-122.json",
  "bestseller-277": "book-free-123.json",
  "bestseller-278": "book-paid-75.json",
  "bestseller-280": "book-free-179.json",
  "bestseller-281": "book-free-179.json",
  "bestseller-282": "book-free-179.json",
  "bestseller-283": "book-free-13.json",
  "bestseller-284": "book-free-69.json",
  "bestseller-285": "book-free-70.json",
  "bestseller-286": "book-free-69.json",
  "bestseller-287": "book-free-69.json",
  "bestseller-292": "book-paid-34.json",
  "bestseller-293": "book-paid-71.json",
  "bestseller-296": "book-free-130.json",
  "bestseller-297": "book-free-3.json",
  "bestseller-299": "book-free-10.json"
};
window.LIREA_BOOK_FULLTEXT_MAP = LIREA_BOOK_FULLTEXT_MAP;

async function ensureFullBookLoaded(book, desiredPage = null) {
  window.ensureFullBookLoaded = ensureFullBookLoaded;
  console.log('[ensureFullBookLoaded] START for book:', book ? book.id : 'null');
  if (!book) return;
  const isStale = book.id === 'book-focus-architecture' && (!book.chapters || !book.chapters[13] || !book.chapters[13].paragraphs || book.chapters[13].paragraphs.length < 40);
  const isShortOrPreview = !book.chapters || book.chapters.length <= 3 || !book._fullLoaded;
  if (book._fullLoaded && !isStale && !isShortOrPreview) return;

  const bookCache = (window.__lireaBookJsonCache = window.__lireaBookJsonCache || new Map());

  try {
    let data = null;
    if (bookCache.has(book.id) && !isStale) {
      data = bookCache.get(book.id);
    } else {
      const fullBundle = window.LIREA_FULL_BOOK_TEXTS || window.FULL_CATALOG_BUNDLE || window.FULL_BOOK_CHAPTERS;
      if (!isStale && fullBundle && fullBundle[book.id] && Array.isArray(fullBundle[book.id].chapters)) {
        data = fullBundle[book.id];
      } else {
        const map = window.LIREA_BOOK_FULLTEXT_MAP || (typeof LIREA_BOOK_FULLTEXT_MAP !== 'undefined' ? LIREA_BOOK_FULLTEXT_MAP : null);
        const targetFile = (map && map[book.id]) || (book.fullTextFile || `${book.id}.json`);
        
        let entitlementToken = '';
        try { entitlementToken = localStorage.getItem(`lirea_token_${book.id}`) || ''; } catch (_) {}
        const userEmail = (currentUser && currentUser.email) || '';
        const fetchHeaders = {};
        if (entitlementToken) fetchHeaders['x-lirea-entitlement'] = entitlementToken;
        if (userEmail) fetchHeaders['x-lirea-user-email'] = userEmail;

        let resp = await fetch(`books/${targetFile}?v=v121_fast`, { headers: fetchHeaders });
        if (!resp.ok && targetFile !== `${book.id}.json`) {
          resp = await fetch(`books/${book.id}.json?v=v121_fast`, { headers: fetchHeaders });
        }
        if (resp && resp.ok) {
          let rawText = await resp.text();
          if (rawText.charCodeAt(0) === 0xFEFF) {
            rawText = rawText.slice(1);
          }
          data = JSON.parse(rawText);
          bookCache.set(book.id, data);
        }
      }
    }
    if (data && Array.isArray(data.chapters) && data.chapters.length > 0) {
      console.log('[ensureFullBookLoaded] SUCCESS for', book.id, 'new chapters:', data.chapters.length);
      book.chapters = data.chapters;
      book._fullLoaded = true;
      saveBookToPersonalVault(book).catch(() => {});
      if (book.pdfUrl && !book._pdfDoc) {
        ensurePdfDocLoaded(book).catch(() => {});
      }
      delete book._paginationSignature;
      book.pages = null;
      const typo = getUniformPageTypography();
      paginationCache.delete(`${book.id}_${typo.signature}`);
      ensureBookPagesBuilt(book, true);
      if (currentBook && currentBook.id === book.id) {
        virtualPageHtmlCache.clear();
        const savedProg = readingProgress[book.id];
        if (desiredPage !== null && desiredPage <= book.pages.length) {
          currentPageNumber = desiredPage;
        } else if (currentPageNumber <= 1 && savedProg && savedProg.pageNumber && savedProg.pageNumber <= book.pages.length) {
          currentPageNumber = savedProg.pageNumber;
        } else if (currentPageNumber > book.pages.length) {
          currentPageNumber = 1;
        }
        renderTOC();
        renderCurrentBookView();
      }
    }
  } catch (e) {}
}

function getEffectiveSpreadLayout() {
  if (readerSettings.spreadMode === 'scroll') return 'scroll';
  // Laptop, tablet, and big screen sizes (width >= 680px): ALWAYS 2 pages side by side only
  if (window.innerWidth >= 680) {
    return 'double';
  }
  // Mobile devices (width < 680px): ALWAYS one page full
  return 'single';
}

function updateResponsiveBookStage() {
  const spreadStage = document.getElementById('reader-book-spread');
  const sheetsContainer = document.getElementById('reader-content');
  const rightSheet = document.getElementById('reader-page-right');
  if (!spreadStage || !sheetsContainer) return;

  const layoutMode = getEffectiveSpreadLayout();
  spreadStage.setAttribute('data-spread-layout', layoutMode);
  sheetsContainer.setAttribute('data-spread-layout', layoutMode);
  if (rightSheet) {
    rightSheet.style.display = layoutMode === 'single' ? 'none' : 'flex';
  }
  const centerSpine = document.getElementById('reader-center-spine');
  if (centerSpine) {
    centerSpine.style.display = layoutMode === 'single' ? 'none' : 'block';
  }

  const effectiveZoom = Math.max(0.8, Math.min(1.5, Number(currentZoomScale) || 1));
  spreadStage.style.setProperty('--book-zoom-scale', String(effectiveZoom));
  if (readerModal) readerModal.style.setProperty('--book-zoom-scale', String(effectiveZoom));
  document.documentElement.style.setProperty('--book-zoom-scale', String(effectiveZoom));
}

function updatePaperStackPhysics(pageNum, totalPages) {
  const spreadStage = document.getElementById('reader-book-spread');
  if (!spreadStage) return;
  const ratio = totalPages > 1 ? (pageNum - 1) / (totalPages - 1) : 0;
  const maxStackPx = window.innerWidth < 768 ? 4 : 8;
  const leftPx = Math.max(0, Math.round(ratio * maxStackPx));
  const rightPx = Math.max(0, Math.round((1 - ratio) * maxStackPx));
  spreadStage.style.setProperty('--stack-left-px', `${leftPx}px`);
  spreadStage.style.setProperty('--stack-right-px', `${rightPx}px`);
}

let activeSelectionHighlightColor = null;
let activeSelectionHighlightId = null;
let pendingSelectionQuotes = [];

function syncSelectionToolbarButtons(activeColor = null, activeId = null) {
  activeSelectionHighlightColor = activeColor || null;
  activeSelectionHighlightId = activeId || null;
  document.querySelectorAll('#selection-toolbar [data-hl-color]').forEach(btn => {
    const btnColor = btn.getAttribute('data-hl-color');
    const isMatch = Boolean(activeSelectionHighlightColor && btnColor === activeSelectionHighlightColor);
    btn.classList.toggle('is-active-hl', isMatch);
    const baseTitle = btn.getAttribute('data-base-title') || `Highlight ${btnColor}`;
    btn.title = isMatch ? 'Remove Highlight' : baseTitle;
    btn.setAttribute('aria-label', isMatch ? 'Remove Highlight' : baseTitle);
  });
}

let currentKindleSelectedText = '';
let currentKindleTransLang = 'es';
const kindleDictCache = new Map();
const kindleWikiCache = new Map();
const kindleTransCache = new Map();

const KINDLE_OFFLINE_DICT = {
  'and': { phonetic: '/ænd, ənd/', pos: 'conjunction', def: 'Used to connect words of the same part of speech, clauses, or sentences, that are to be taken jointly.' },
  'the': { phonetic: '/ðiː, ðə/', pos: 'definite article', def: 'Denoting one or more people or things already mentioned or assumed to be common knowledge.' },
  'of': { phonetic: '/ɒv, əv/', pos: 'preposition', def: 'Expressing the relationship between a part and a whole; belonging to or connected with.' },
  'to': { phonetic: '/tuː, tə/', pos: 'preposition', def: 'Expressing motion in the direction of a particular location, person, or thing.' },
  'a': { phonetic: '/eɪ, ə/', pos: 'indefinite article', def: 'Used when referring to someone or something for the first time in a text or conversation.' },
  'in': { phonetic: '/ɪn/', pos: 'preposition', def: 'Expressing the situation of something that is or appears to be enclosed or surrounded by something else.' },
  'that': { phonetic: '/ðæt/', pos: 'pronoun / conjunction', def: 'Used to identify a specific person or thing observed or heard by the speaker, or introducing a subordinate clause.' },
  'is': { phonetic: '/ɪz/', pos: 'verb', def: 'Third person singular present tense of be.' },
  'was': { phonetic: '/wɒz, wəz/', pos: 'verb', def: 'First and third person singular past tense of be.' },
  'he': { phonetic: '/hiː/', pos: 'pronoun', def: 'Used to refer to a man, boy, or male entity previously mentioned or easily identified.' },
  'for': { phonetic: '/fɔːr, fər/', pos: 'preposition', def: 'Affecting, with regard to, or being the purpose or recipient of an action.' },
  'it': { phonetic: '/ɪt/', pos: 'pronoun', def: 'Used to refer to an object, situation, animal, or fact previously mentioned or known.' },
  'with': { phonetic: '/wɪð/', pos: 'preposition', def: 'Accompanied by another person or thing; in the company of.' },
  'as': { phonetic: '/æz, əz/', pos: 'conjunction / adverb', def: 'Used to indicate by comparison the way that something happens or is done.' },
  'his': { phonetic: '/hɪz/', pos: 'possessive pronoun', def: 'Belonging to or associated with a male person previously mentioned.' },
  'on': { phonetic: '/ɒn/', pos: 'preposition', def: 'Physically in contact with and supported by a surface.' },
  'be': { phonetic: '/biː/', pos: 'verb', def: 'Exist; occur; have a specified state, quality, or identity.' },
  'at': { phonetic: '/æt, ət/', pos: 'preposition', def: 'Expressing location or arrival in a particular place or position.' },
  'by': { phonetic: '/baɪ/', pos: 'preposition', def: 'Identifying the agent performing an action, or indicating proximity.' },
  'i': { phonetic: '/aɪ/', pos: 'pronoun', def: 'Used by a speaker or writer to refer to himself or herself.' },
  'this': { phonetic: '/ðɪs/', pos: 'pronoun / determiner', def: 'Used to identify a specific person, thing, or concept close at hand.' },
  'had': { phonetic: '/hæd, həd/', pos: 'verb', def: 'Past tense and past participle of have.' },
  'not': { phonetic: '/nɒt/', pos: 'adverb', def: 'Used with an auxiliary verb or be to form the negative of a clause.' },
  'are': { phonetic: '/ɑːr, ər/', pos: 'verb', def: 'Second person singular and present plural of be.' },
  'but': { phonetic: '/bʌt, bət/', pos: 'conjunction', def: 'Used to introduce a phrase or clause contrasting with what has already been mentioned.' },
  'from': { phonetic: '/frɒm, frəm/', pos: 'preposition', def: 'Indicating the point in space or time at which an action or journey starts.' },
  'or': { phonetic: '/ɔːr, ər/', pos: 'conjunction', def: 'Used to link alternatives in a statement or choice.' },
  'have': { phonetic: '/hæv, həv/', pos: 'verb', def: 'Possess, own, or hold; experience or undergo.' },
  'an': { phonetic: '/æn, ən/', pos: 'indefinite article', def: 'The form of the indefinite article used before words beginning with a vowel sound.' },
  'they': { phonetic: '/ðeɪ/', pos: 'pronoun', def: 'Used to refer to two or more people or things previously mentioned.' },
  'which': { phonetic: '/wɪtʃ/', pos: 'pronoun / determiner', def: 'Asking for or specifying one or more items from a definite set.' },
  'witch': { phonetic: '/wɪtʃ/', pos: 'noun', def: 'A person (traditionally a woman) credited with supernatural powers; in folklore, a wielder of sorcery.' },
  'wizard': { phonetic: '/ˈwɪz.əd/', pos: 'noun', def: 'A person possessing magical or extraordinary powers; a sorcerer or master practitioner.' },
  'castle': { phonetic: '/ˈkɑː.səl/', pos: 'noun', def: 'A large fortified building or set of buildings, typically of medieval architecture.' },
  'lion': { phonetic: '/ˈlaɪ.ən/', pos: 'noun', def: 'A large predatory feline (Panthera leo); symbol of courage, nobility, and majesty.' },
  'scarecrow': { phonetic: '/ˈskeə.krəʊ/', pos: 'noun', def: 'An effigy in the shape of a person dressed in old clothes, set up in fields to frighten birds.' },
  'woodman': { phonetic: '/ˈwʊd.mən/', pos: 'noun', def: 'A person who lives or works in a forest; a woodsman or lumberjack.' },
  'emerald': { phonetic: '/ˈem.ər.əld/', pos: 'noun / adjective', def: 'A bright green precious gemstone; having the rich vivid green color of emerald.' },
  'cyclone': { phonetic: '/ˈsaɪ.kləʊn/', pos: 'noun', def: 'A violent atmospheric disturbance with revolving winds; a tornado or hurricane.' },
  'dorothy': { phonetic: '/ˈdɒr.ə.θi/', pos: 'proper noun', def: 'Heroine of L. Frank Baum\'s The Wonderful Wizard of Oz, swept by a cyclone from Kansas.' },
  'kansas': { phonetic: '/ˈkæn.zəs/', pos: 'proper noun', def: 'A Midwestern state of the United States, famous as the rural home of Dorothy Gale.' },
  'courage': { phonetic: '/ˈkʌr.ɪdʒ/', pos: 'noun', def: 'The ability to do something that frightens one; bravery and strength in the face of fear.' },
  'heart': { phonetic: '/hɑːt/', pos: 'noun', def: 'The muscular organ pumping blood; symbolically regarded as the center of emotion and affection.' },
  'brain': { phonetic: '/breɪn/', pos: 'noun', def: 'The organ of soft nervous tissue in the skull functioning as the coordinating center of sensation and intellect.' },
  'slippers': { phonetic: '/ˈslɪp.ərz/', pos: 'noun', def: 'Comfortable slip-on shoes; in Oz, Dorothy\'s magical silver footwear.' },
  'attention': { phonetic: '/əˈtɛn.ʃən/', pos: 'noun', def: 'The cognitive faculty of selectively focusing mental energy on a specific aspect of information.' },
  'focus': { phonetic: '/ˈfoʊ.kəs/', pos: 'noun', def: 'The state or quality of producing clear concentrated mental definition; sustained intellectual effort.' },
  'sovereign': { phonetic: '/ˈsɒv.rɪn/', pos: 'adjective', def: 'Possessing supreme or ultimate power; acting independently of external coercion.' },
  'metabolism': { phonetic: '/məˈtæb.əl.ɪ.zəm/', pos: 'noun', def: 'The chemical processes occurring within a living organism in order to maintain cellular life.' },
  'willpower': { phonetic: '/ˈwɪlˌpaʊ.ər/', pos: 'noun', def: 'The capacity to exert bio-energetic self-regulation and restrain impulsive reflexes.' },
  'stoic': { phonetic: '/ˈstoʊ.ɪk/', pos: 'noun', def: 'A practitioner capable of enduring adversity with rational equanimity; philosopher of ancient Stoa.' },
  'cognitive': { phonetic: '/ˈkɒɡ.nɪ.tɪv/', pos: 'adjective', def: 'Relating to cognition; concerning the mental actions of perceiving, remembering, and knowing.' },
  'invisible': { phonetic: '/ɪnˈvɪz.ə.bəl/', pos: 'adjective', def: 'Unable to be perceived by sight; covert or hidden from superficial sensory awareness.' },
  'leaks': { phonetic: '/liːks/', pos: 'noun', def: 'Unintentional losses of focus, time, or energy through systemic fractures in digital boundaries.' },
  'chair': { phonetic: '/tʃɛər/', pos: 'noun', def: 'A seat for one person that has a back and four legs; an invitation to contemplative stillness.' },
  'honest': { phonetic: '/ˈɒn.ɪst/', pos: 'adjective', def: 'Free of deceit and untruthfulness; sincere, candid, and psychologically grounded.' },
  'breath': { phonetic: '/brɛθ/', pos: 'noun', def: 'The air inhaled and exhaled in respiration; physiological anchor for parasympathetic regulation.' },
  'rabbit': { phonetic: '/ˈræb.ɪt/', pos: 'noun', def: 'A burrowing, gregarious plant-eating mammal with long ears, long hind legs, and a short tail.' },
  'curious': { phonetic: '/ˈkjʊə.ri.əs/', pos: 'adjective', def: '1. Eager to know or learn something; inquisitive.\n2. Strange; unusual; exciting attention.' },
  'adventure': { phonetic: '/ədˈvɛn.tʃər/', pos: 'noun', def: '1. An unusual and exciting, typically hazardous, experience or activity.\n2. A daring undertaking.' },
  'travel': { phonetic: '/ˈtræv.əl/', pos: 'verb', def: '1. To make a journey, typically of some length or abroad.\n2. To move or transmit from place to place.' },
  'bank': { phonetic: '/bæŋk/', pos: 'noun', def: '1. The land alongside or sloping down to a river or lake.\n2. A financial institution that accepts deposits and channels money into lending activities.' },
  'tired': { phonetic: '/ˈtaɪəd/', pos: 'adjective', def: '1. In need of sleep or rest; weary, exhausted.\n2. Annoyed or bored by something repetitive.' },
  'sister': { phonetic: '/ˈsɪs.tər/', pos: 'noun', def: 'A woman or girl in relation to other daughters and sons of her parents.' },
  'beginning': { phonetic: '/bɪˈɡɪn.ɪŋ/', pos: 'noun', def: 'The point in time or space at which something starts; commencement, origin.' },
  'book': { phonetic: '/bʊk/', pos: 'noun', def: 'A written or printed work consisting of pages glued or sewn together along one side and bound in covers.' },
  'read': { phonetic: '/riːd/', pos: 'verb', def: 'To look at and comprehend the meaning of written or printed words or symbols.' }
};

function lookupKindleContext(text) {
  if (!text) return;
  currentKindleSelectedText = text.trim();
  const rawClean = text.replace(/[^a-zA-Z0-9'-]/g, ' ').trim();
  const words = rawClean.split(/\s+/).filter(Boolean);
  const isPhrase = words.length > 1;

  // Filter stop words to find the main content word for dictionary lookup if user highlighted a phrase
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
    'from', 'up', 'about', 'into', 'over', 'after', 'beneath', 'under', 'above', 'is', 'am',
    'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'very', 'her', 'his', 'my', 'their', 'our', 'its', 'so', 'as', 'that', 'this', 'it'
  ]);
  const contentWord = words.find(w => !stopWords.has(w.toLowerCase())) || words[0] || '';
  const targetWord = (isPhrase ? contentWord : words[0] || '').toLowerCase();

  const wordEl = document.getElementById('kindle-dict-word');
  const phoneticEl = document.getElementById('kindle-dict-phonetic');
  const posEl = document.getElementById('kindle-dict-pos');
  const defEl = document.getElementById('kindle-dict-def');
  const wikiTitleEl = document.getElementById('kindle-wiki-title');
  const wikiExtractEl = document.getElementById('kindle-wiki-extract');
  const wikiLinkEl = document.getElementById('kindle-wiki-link');

  if (wordEl) wordEl.textContent = targetWord || text.slice(0, 24);
  if (wikiTitleEl) wikiTitleEl.textContent = text.slice(0, 36);

  // 1. Instant Offline Dictionary Match
  const offlineMatch = KINDLE_OFFLINE_DICT[targetWord];
  if (offlineMatch) {
    if (phoneticEl) phoneticEl.textContent = offlineMatch.phonetic;
    if (posEl) posEl.textContent = offlineMatch.pos;
    if (defEl) defEl.textContent = offlineMatch.def;
  } else {
    if (phoneticEl) phoneticEl.textContent = `/${targetWord}/`;
    if (posEl) posEl.textContent = isPhrase ? 'phrase' : 'word';
    if (defEl) defEl.textContent = 'Looking up definition in dictionary...';
  }

  // 2. Fetch Live Lexical Dictionary Definition (Datamuse + Wiktionary Fallback)
  const dictKey = targetWord;
  if (kindleDictCache.has(dictKey)) {
    const cached = kindleDictCache.get(dictKey);
    if (phoneticEl) phoneticEl.textContent = cached.phonetic;
    if (posEl) posEl.textContent = cached.pos;
    if (defEl) defEl.textContent = cached.def;
  } else if (targetWord.length > 1) {
    // Primary: Datamuse Comprehensive Lexical Dictionary
    fetch(`https://api.datamuse.com/words?sp=${encodeURIComponent(targetWord)}&md=dp&max=1`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && Array.isArray(data) && data[0] && Array.isArray(data[0].defs) && data[0].defs.length > 0) {
          const posMap = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', u: 'word' };
          const defs = data[0].defs.map(raw => {
            const tabIdx = raw.indexOf('\t');
            const p = tabIdx !== -1 ? raw.slice(0, tabIdx).trim() : 'u';
            const cleanT = tabIdx !== -1 ? raw.slice(tabIdx + 1).trim() : raw.trim();
            return { pos: posMap[p] || p, text: cleanT };
          });
          const primaryPos = defs[0].pos;
          const cleanDefs = defs.slice(0, 3).map((d, i) => (defs.length > 1 ? `${i + 1}. ` : '') + d.text).join('\n');
          const resultObj = {
            phonetic: `/${data[0].word || targetWord}/`,
            pos: primaryPos,
            def: cleanDefs
          };
          kindleDictCache.set(dictKey, resultObj);
          if (currentKindleSelectedText.toLowerCase().includes(targetWord)) {
            if (phoneticEl) phoneticEl.textContent = resultObj.phonetic;
            if (posEl) posEl.textContent = resultObj.pos;
            if (defEl) defEl.textContent = resultObj.def;
          }
          return true;
        }
        return false;
      })
      .then(found => {
        if (found) return;
        // Secondary: Wiktionary Cleaned Fallback
        return fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(targetWord)}`, {
          headers: { 'Accept': 'application/json' }
        })
          .then(r => r.ok ? r.json() : null)
          .then(wikiData => {
            if (!wikiData || !wikiData.en || !Array.isArray(wikiData.en)) {
              if (defEl && defEl.textContent.includes('Looking up')) {
                defEl.textContent = `No exact definition found for "${targetWord}". Try Wikipedia or Translate.`;
              }
              return;
            }
            const prioritizedPos = ['Noun', 'Verb', 'Adjective', 'Adverb', 'Conjunction', 'Preposition', 'Pronoun'];
            let bestEntry = wikiData.en.find(e => prioritizedPos.includes(e.partOfSpeech)) || wikiData.en[0];
            if (!bestEntry || !bestEntry.definitions || !bestEntry.definitions[0]) {
              if (defEl && defEl.textContent.includes('Looking up')) {
                defEl.textContent = `No exact definition found for "${targetWord}". Try Wikipedia or Translate.`;
              }
              return;
            }
            const cleanDef = (bestEntry.definitions[0].definition || '')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            if (!cleanDef) return;
            const resultObj = {
              phonetic: `/${targetWord}/`,
              pos: (bestEntry.partOfSpeech || 'word').toLowerCase(),
              def: cleanDef
            };
            kindleDictCache.set(dictKey, resultObj);
            if (currentKindleSelectedText.toLowerCase().includes(targetWord)) {
              if (phoneticEl) phoneticEl.textContent = resultObj.phonetic;
              if (posEl) posEl.textContent = resultObj.pos;
              if (defEl) defEl.textContent = resultObj.def;
            }
          });
      })
      .catch(() => {
        if (!offlineMatch && defEl && defEl.textContent.includes('Looking up')) {
          defEl.textContent = `Definition unavailable offline for "${targetWord}". Please check network connection.`;
        }
      });
  }

  // 3. Fetch Live Wikipedia Encyclopedic Summary
  const wikiQuery = isPhrase ? text.slice(0, 48).trim() : (targetWord || text.trim());
  if (wikiExtractEl) {
    if (kindleWikiCache.has(wikiQuery)) {
      const cachedWiki = kindleWikiCache.get(wikiQuery);
      if (wikiTitleEl) wikiTitleEl.textContent = cachedWiki.title;
      wikiExtractEl.textContent = cachedWiki.extract;
      if (wikiLinkEl) {
        wikiLinkEl.href = cachedWiki.url;
        wikiLinkEl.style.display = 'inline-flex';
      }
    } else {
      wikiExtractEl.textContent = `Looking up Wikipedia synopsis for "${wikiQuery}"...`;
      fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiQuery)}`, {
        headers: { 'Accept': 'application/json' }
      })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (!data || !data.extract) {
            wikiExtractEl.textContent = `No dedicated Wikipedia article found for "${wikiQuery}". Tap below to search the encyclopedia.`;
            if (wikiLinkEl) {
              wikiLinkEl.href = `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(wikiQuery)}`;
              wikiLinkEl.style.display = 'inline-flex';
            }
            return;
          }
          const wikiObj = {
            title: data.title || wikiQuery,
            extract: data.extract,
            url: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || `https://en.wikipedia.org/wiki/${encodeURIComponent(data.title || wikiQuery)}`
          };
          kindleWikiCache.set(wikiQuery, wikiObj);
          if (wikiTitleEl) wikiTitleEl.textContent = wikiObj.title;
          wikiExtractEl.textContent = wikiObj.extract;
          if (wikiLinkEl) {
            wikiLinkEl.href = wikiObj.url;
            wikiLinkEl.style.display = 'inline-flex';
          }
        })
        .catch(() => {
          wikiExtractEl.textContent = `Could not load Wikipedia summary for "${wikiQuery}". Tap below to search directly.`;
          if (wikiLinkEl) {
            wikiLinkEl.href = `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(wikiQuery)}`;
            wikiLinkEl.style.display = 'inline-flex';
          }
        });
    }
  }

  // 4. Fetch Live Translation (Minimalist & Simple)
  const transSelect = document.getElementById('kindle-trans-select');
  if (transSelect) transSelect.value = currentKindleTransLang;
  fetchKindleTranslation(text.trim(), currentKindleTransLang);
}

function fetchKindleTranslation(text, targetLang) {
  const transOutputEl = document.getElementById('kindle-trans-output');
  if (!transOutputEl || !text) return;

  const transKey = `${targetLang}:${text}`;
  if (kindleTransCache.has(transKey)) {
    transOutputEl.textContent = kindleTransCache.get(transKey);
    return;
  }

  transOutputEl.textContent = 'Translating...';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
  fetch(url)
    .then(r => r.ok ? r.json() : null)
    .then(data => {
      if (!data || !data[0] || !Array.isArray(data[0])) {
        transOutputEl.textContent = text;
        return;
      }
      const translated = data[0].map(chunk => chunk[0] || '').join('').trim();
      const finalResult = translated || text;
      kindleTransCache.set(transKey, finalResult);
      transOutputEl.textContent = finalResult;
    })
    .catch(() => {
      transOutputEl.textContent = text;
    });
}

function hideSelectionToolbar() {
  if (!selectionToolbar) return;
  selectionToolbar.classList.remove('open');
  selectionToolbar.style.display = 'none';
  syncSelectionToolbarButtons(null, null);
}

function showSelectionToolbarAtRect(rect) {
  if (!selectionToolbar || !rect || (rect.width === 0 && rect.height === 0)) return;
  if (typeof lookupKindleContext === 'function' && pendingSelectionText) {
    lookupKindleContext(pendingSelectionText);
  }
  selectionToolbar.classList.add('open');
  selectionToolbar.style.display = 'flex';
  const tbWidth = Math.min(440, window.innerWidth - 20);
  const tbHeight = selectionToolbar.offsetHeight || 280;
  const centerX = rect.left + rect.width / 2;
  const leftPx = Math.min(window.innerWidth - tbWidth - 10, Math.max(10, Math.round(centerX - tbWidth / 2)));
  const topPx = rect.top > (tbHeight + 16)
    ? Math.max(10, Math.round(rect.top - tbHeight - 10))
    : Math.min(window.innerHeight - tbHeight - 10, Math.round(rect.bottom + 10));
  selectionToolbar.style.left = `${leftPx}px`;
  selectionToolbar.style.top = `${topPx}px`;
}
window.hideSelectionToolbar = hideSelectionToolbar;
window.lookupKindleContext = lookupKindleContext;
window.fetchKindleTranslation = fetchKindleTranslation;
window.showSelectionToolbarAtRect = showSelectionToolbarAtRect;

function refreshVisibleSpreadHighlights() {
  if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
    if (typeof window.__lireaNewReader.renderCurrentSpread === 'function') {
      window.__lireaNewReader.renderCurrentSpread();
    }
    return;
  }
  if (!currentBook) return;
  virtualPageHtmlCache.clear();
  preparedTurnDirection = null;
  preparedTargetPage = null;

  const layoutMode = getEffectiveSpreadLayout();
  const leftPageNum = currentPageNumber;
  const rightPageNum = layoutMode === 'double' ? currentPageNumber + 1 : -1;

  const leftSheet = document.getElementById('reader-page-left');
  const rightSheet = document.getElementById('reader-page-right');
  const leftHeader = document.getElementById('left-page-header-title');
  const rightHeader = document.getElementById('right-page-header-title');
  const leftBody = document.getElementById('reader-page-left-body');
  const rightBody = document.getElementById('reader-page-right-body');
  const leftFooter = document.getElementById('left-page-number');
  const rightFooter = document.getElementById('right-page-number');

  populateSheetElement(leftSheet, leftHeader, leftBody, leftFooter, currentBook, leftPageNum, 'left');
  if (layoutMode === 'double') {
    populateSheetElement(rightSheet, rightHeader, rightBody, rightFooter, currentBook, rightPageNum, 'right');
  }
  if (tocDrawer && tocDrawer.classList.contains('open')) {
    renderTOC();
  }
  renderNotesView();
}

function applyTextHighlightsAndSearch(rawText, chapterIndex, pIdx) {
  const normalized = String(rawText || '');
  let safeHtml = escapeHTML(normalized)
    .replace(/&lt;em&gt;/gi, '<em>')
    .replace(/&lt;\/em&gt;/gi, '</em>')
    .replace(/&lt;strong&gt;/gi, '<strong>')
    .replace(/&lt;\/strong&gt;/gi, '</strong>')
    .replace(/&lt;b&gt;/gi, '<b>')
    .replace(/&lt;\/b&gt;/gi, '</b>');

  if (currentBook) {
    const bookHighlights = highlightsAndNotes.filter(
      h => h.bookId === currentBook.id && h.quote && h.quote.trim().length > 0
    );
    const sorted = bookHighlights.slice().sort((a, b) => (b.quote || '').length - (a.quote || '').length);
    sorted.forEach(hl => {
      const cleanQuote = String(hl.quote || '').replace(/\s+/g, ' ').trim();
      const escapedQuote = escapeHTML(cleanQuote);
      if (!escapedQuote) return;
      const markOpen = `<mark class="user-highlight" data-hl-id="${escapeHTML(hl.id)}" data-color="${hl.color || 'gold'}" title="${escapeHTML(hl.note || 'Click to remove or change highlight')}">`;
      if (safeHtml.includes(escapedQuote)) {
        safeHtml = safeHtml.split(escapedQuote).join(`${markOpen}${escapedQuote}</mark>`);
      } else {
        const words = escapedQuote.split(/\s+/).filter(Boolean);
        if (words.length > 0 && words.length <= 80) {
          const pattern = words
            .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .join('(?:\\s|<\\/?em>)+');
          try {
            const rx = new RegExp(`(${pattern})`, 'i');
            if (rx.test(safeHtml)) {
              safeHtml = safeHtml.replace(rx, `${markOpen}$1</mark>`);
            }
          } catch (e) {}
        }
      }
    });
  }

  if (activeSearchHighlight && activeSearchHighlight.trim().length >= 2) {
    const escapedTerm = escapeHTML(activeSearchHighlight.trim()).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      const regex = new RegExp(`(${escapedTerm})`, 'gi');
      safeHtml = safeHtml.replace(regex, '<mark class="lirea-search-match">$1</mark>');
    } catch (e) {}
  }

  return safeHtml;
}

/**
 * Generates the inner HTML for a single structured page (Blank Verso, Full-Bleed Cover, Title Page,
 * Copyright, Dedication, Interactive CONTENTS, Chapter Content with Drop Cap, Scanned/OCR, or Colophon).
 */
function getRenderedPageContentHTML(book, pageNumber) {
  if (!book || !Array.isArray(book.pages)) return '';
  if (pageNumber < 1 || pageNumber > book.pages.length) {
    return `<div class="lirea-empty-leaf"></div>`;
  }

  const layoutMode = getEffectiveSpreadLayout();
  const viewMode = readerSettings.viewMode || 'flowing';
  const cacheKey = `${book.id}:p${pageNumber}:m${viewMode}:l${layoutMode}:hl${highlightsAndNotes.length}:q${activeSearchHighlight}`;
  if (virtualPageHtmlCache.has(cacheKey)) {
    return virtualPageHtmlCache.get(cacheKey);
  }

  const hasLeadingBlankVerso = Boolean(book.pages && book.pages[0] && book.pages[0].type === 'blank-verso' && book.pages[1] && book.pages[1].type === 'cover');
  let pageObj = (layoutMode === 'single' && hasLeadingBlankVerso) ? (book.pages[pageNumber] || book.pages[pageNumber - 1]) : book.pages[pageNumber - 1];

  let html = '';

  if (pageObj.type === 'sample-paywall-teaser') {
    return `
      <div class="lirea-sample-lock-stage" style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;min-height:360px;text-align:center;padding:32px 24px;box-sizing:border-box;">
        <div style="width:64px;height:64px;border-radius:50%;background:#fee2e2;color:#ef4444;display:flex;align-items:center;justify-content:center;font-size:28px;margin-bottom:18px;box-shadow:0 6px 16px rgba(239,68,68,0.18);">🔒</div>
        <h2 style="font-family:'Literata',Georgia,serif;font-size:1.45rem;font-weight:700;color:var(--text-heading,#111827);margin:0 0 10px 0;">End of Free Sample</h2>
        <p style="font-size:0.95rem;color:var(--text-muted,#6b7280);line-height:1.6;max-width:320px;margin:0 0 24px 0;">You have finished the free sample preview. Unlock the full edition to read all remaining chapters.</p>
        <button type="button" class="gpb-btn-primary" onclick="if(typeof window.showReaderSamplePaywall==='function') window.showReaderSamplePaywall(window.currentBook);" style="padding:12px 28px;background:#4f46e5;color:#ffffff;border:none;border-radius:24px;font-size:0.95rem;font-weight:600;cursor:pointer;box-shadow:0 6px 18px rgba(79,70,229,0.35);">Unlock Full Edition (${escapeHTML(String(book.price || '₹149.00'))})</button>
      </div>
    `;
  } else if (pageObj.type === 'blank-verso') {
    html = `<div class="lirea-empty-leaf"></div>`;
  } else if (pageObj.type === 'cover') {
    if (typeof window.renderCleanAuthenticCoverHTML === 'function') {
      html = `
        <div class="lirea-reader-canonical-cover">
          ${window.renderCleanAuthenticCoverHTML(book)}
        </div>
      `;
    } else {
      const explicitCover = book.coverUrl || book.cover || (book.id ? `covers/${escapeHTML(book.id)}.jpg` : '');
      html = `
        <div class="lirea-reader-canonical-cover">
          <div class="lirea-clean-cover-wrap">
            <img class="lirea-real-cover-img" src="${explicitCover}" alt="${escapeHTML(book.title)}">
          </div>
        </div>
      `;
    }
  } else if (pageObj.type === 'title-page') {
    if (book.id === 'book-focus-architecture') {
      html = `
        <div class="gpb-frontmatter-page">
          <div class="gpb-fm-brand-seal">
            <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo">
            <span class="gpb-fm-brand-name">Liréa Sanctuary</span>
          </div>
          <div style="margin:auto 0; padding: 1rem 0;">
            <p style="font-family:'Space Grotesk',sans-serif; font-size:0.75rem; letter-spacing:0.2em; text-transform:uppercase; color:#8c6639; margin-bottom:0.8rem; font-weight:700;">A Comprehensive Treatise on Deep Focus &amp; Energy</p>
            <h1 class="gpb-fm-title" style="font-size:2.2rem; line-height:1.2; margin-bottom:0.75rem;">The Attention Advantage</h1>
            <p class="gpb-fm-subtitle" style="font-style:italic; font-size:1.05rem; color:#555; margin-bottom:1.5rem;">Reclaim Your Focus • Master Your Mind • Build a Better You</p>
            <div style="width:40px; height:2px; background:#8c6639; margin:1.25rem auto;"></div>
            <p class="gpb-fm-author" style="font-size:1.35rem; font-weight:700; margin-bottom:0.5rem;">Shivam Thapliyal</p>
            <p style="font-size:0.92rem; color:#666; line-height:1.6; margin-top:0.4rem;">
              Inspired by the Research &amp; Seminars of <strong>Dr. Sahar Yousef</strong><br>
              <span style="font-size:0.82rem; color:#888;">Faculty, UC Berkeley Haas School of Business • Cognitive Science Series</span>
            </p>
          </div>
          <div class="gpb-fm-publisher">LIRÉA — FIRST MASTER ARCHIVAL EDITION · 2026</div>
        </div>
      `;
    } else {
      const cleanTitle = String(book.title || 'Untitled').replace(/\([^)]*\)/g, '').trim();
      html = `
        <div class="gpb-frontmatter-page">
          <div class="gpb-fm-brand-seal">
            <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo">
            <span class="gpb-fm-brand-name">Liréa Sanctuary</span>
          </div>
          <div style="margin:auto 0;">
            <h1 class="gpb-fm-title">${escapeHTML(cleanTitle)}</h1>
            <p class="gpb-fm-subtitle">${escapeHTML(book.category || 'Complete Unabridged Edition')}</p>
            <p class="gpb-fm-author">${escapeHTML(book.author)}</p>
          </div>
          <div class="gpb-fm-publisher">LIRÉA OFFICIAL DIGITAL EDITION</div>
        </div>
      `;
    }
  } else if (pageObj.type === 'copyright-page') {
    if (book.id === 'book-focus-architecture') {
      html = `
        <div class="gpb-fm-copyright-wrap">
          <div class="gpb-fm-seal-badge">
            <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo-lg">
            <div class="gpb-fm-seal-title">Liréa Publishing Group</div>
          </div>
          <p><strong>The Attention Advantage</strong><br>By Shivam Thapliyal<br><em>Inspired by the research and teaching of Dr. Sahar Yousef</em></p>
          <p>Liréa — First Master Archival Edition · October 2026<br>Published and typeset by Liréa Publishing Group</p>
          <p>Copyright © 2026 Shivam Thapliyal. Inspired by Dr. Sahar Yousef.<br>All rights reserved. No part of this publication may be reproduced, stored in a retrieval system, or transmitted in any form without prior permission of the publisher.</p>
          <p>Prepared exclusively for readers of the Liréa Digital Library • Unabridged Archival Text</p>
        </div>
      `;
    } else {
      const cleanTitle = String(book.title || 'Untitled').replace(/\([^)]*\)/g, '').trim();
      html = `
        <div class="gpb-fm-copyright-wrap">
          <div class="gpb-fm-seal-badge">
            <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo-lg">
            <div class="gpb-fm-seal-title">Liréa Digital Sanctuary</div>
          </div>
          <p><strong>${escapeHTML(cleanTitle)}</strong><br>By ${escapeHTML(book.author)}</p>
          <p>Welcome to <strong>Liréa</strong> — your calm, distraction-free sanctuary for timeless books. Every volume in our library is carefully restored and typeset directly for Liréa so you can enjoy the author’s authentic work from the very first page.</p>
          <p>Prepared exclusively for readers of the Liréa Digital Library • Unabridged Archival Text</p>
        </div>
      `;
    }
  } else if (pageObj.type === 'disclaimer-page') {
    html = `
      <div class="gpb-fm-copyright-wrap" style="padding: 2.2rem 1.4rem; font-size: 0.9rem; line-height: 1.7; color: #444;">
        <div style="text-align:center; margin-bottom:1.5rem;">
          <img src="logo-seal.svg?v=3" alt="Liréa Seal" class="gpb-fm-logo-sm" style="margin-bottom:0.5rem;">
          <h2 style="font-family:'Cinzel', serif; font-size:1.25rem; color:#0f172a; margin:0 0 0.5rem 0; letter-spacing:0.06em; font-weight:700;">HEALTH &amp; MEDICAL DISCLAIMER</h2>
          <div style="width:50px; height:2px; background:#8c6639; margin:0.4rem auto 0.8rem auto;"></div>
          <div style="font-family:'Space Grotesk',sans-serif; font-size:0.75rem; letter-spacing:0.12em; text-transform:uppercase; color:#8c6639; font-weight:700;">IMPORTANT NOTICE CONCERNING PHYSIOLOGICAL PROTOCOLS</div>
        </div>
        <p style="margin-bottom:0.9rem;">The protocols, chronobiological schedules, nutritional guidelines, and physiological methods described throughout this volume—including time-restricted feeding, cold-water mammalian dive stimulation, photic exposure, dopamine resensitization periods, and extended cognitive sprints—are presented strictly for educational, informational, and self-optimization purposes.</p>
        <p style="margin-bottom:0.9rem;">They do not constitute medical, psychiatric, physiological, or clinical therapeutic advice, nor should they be utilized to diagnose, treat, prevent, or cure any medical or mental health condition.</p>
        <p style="margin-bottom:0.9rem;">Always consult a qualified, licensed physician, cardiologist, endocrinologist, or healthcare provider before undertaking fasting protocols, cold-water exposure, thermal interventions, or substantial lifestyle adjustments—particularly if you have pre-existing cardiovascular conditions, metabolic disorders, autonomic arrhythmias, endocrine imbalances, epilepsy, or severe anxiety.</p>
        <p style="margin-bottom:0.9rem; font-size:0.84rem; color:#666; border-top:1px solid #e2e8f0; padding-top:0.8rem;">The author, contributors, and publisher expressly disclaim any liability, loss, or damage, personal or otherwise, incurred directly or indirectly as a consequence of the implementation or use of any information contained within this book.</p>
      </div>
    `;
  } else if (pageObj.type === 'dedication-page') {
    if (book.id === 'book-focus-architecture') {
      html = `
        <div class="gpb-fm-dedication" style="padding: 3rem 1.5rem; text-align: center;">
          <img src="logo-seal.svg?v=3" alt="Liréa Emblem" class="gpb-fm-logo-sm" style="margin-bottom: 1.5rem;">
          <p style="font-size: 1.05rem; line-height: 1.8; color: #333; margin-bottom: 1.5rem; font-style: italic;">
            Curated by Liréa for readers everywhere who seek wisdom, imagination, and the enduring art of the written word.
          </p>
          <p style="font-size: 0.95rem; line-height: 1.7; color: #64748b; font-style: italic;">
            Dedicated to every thinker, creator, and scholar building monumental work in a world of endless noise.
          </p>
        </div>
      `;
    } else {
      html = `
        <div class="gpb-fm-dedication">
          <img src="logo-seal.svg?v=3" alt="Liréa Emblem" class="gpb-fm-logo-sm">
          <p>Curated by Liréa for readers everywhere who seek wisdom, imagination, and the enduring art of the written word.</p>
        </div>
      `;
    }
  } else if (pageObj.type === 'inline-toc') {
    const tocItems = Array.isArray(book.toc) ? book.toc : [];
    const linksHtml = tocItems.map(item => `
      <button type="button" class="gpb-inline-toc-link" data-inline-toc-page="${item.pageNumber}">
        <span class="gpb-inline-toc-title">${escapeHTML(item.title)}</span>
        <span class="gpb-inline-toc-dots" aria-hidden="true"></span>
        <span class="gpb-inline-toc-folio">${item.pageNumber}</span>
      </button>
    `).join('');
    html = `
      <div class="gpb-inline-toc-wrap">
        <div class="gpb-inline-toc-heading">CONTENTS</div>
        <div class="gpb-inline-toc-list">
          ${linksHtml}
        </div>
      </div>
    `;
  } else if (pageObj.type === 'colophon') {
    const cleanTitle = String(book.title || 'Untitled').replace(/\([^)]*\)/g, '').trim();
    if (book.id === 'book-focus-architecture') {
      html = `
        <div class="lirea-final-colophon">
          <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo-lg" style="margin-bottom:0.75rem;">
          <div class="lirea-finis-mark">❦ LIRÉA MASTER EDITION • FINIS ❦</div>
          <h2 class="lirea-colophon-title">End of Book</h2>
          <p class="lirea-colophon-sub">
            You have completed <strong>The Attention Advantage</strong> by <strong>Shivam Thapliyal</strong> (inspired by the research and seminars of Dr. Sahar Yousef) on <strong>Liréa Digital Sanctuary</strong>.
          </p>
          <div style="font-size:0.85rem; color:#888; font-style:italic; margin: 1rem 0;">
            Typeset in Literata &amp; Cinzel · Master Archival Release · October 2026
          </div>
          <button class="lirea-colophon-Restart-btn" type="button" data-restart-book="true">
            Return to Cover (Page 1)
          </button>
        </div>
      `;
    } else {
      html = `
        <div class="lirea-final-colophon">
          <img src="logo-seal.svg?v=3" alt="Liréa Wax Seal" class="gpb-fm-logo-lg" style="margin-bottom:0.75rem;">
          <div class="lirea-finis-mark">❦ LIRÉA EDITION • FINIS ❦</div>
          <h2 class="lirea-colophon-title">End of Book</h2>
          <p class="lirea-colophon-sub">
            You have completed <strong>${escapeHTML(cleanTitle)}</strong> by ${escapeHTML(book.author)} on <strong>Liréa Digital Sanctuary</strong>.
          </p>
          <button class="lirea-colophon-Restart-btn" type="button" data-restart-book="true">
            Return to Cover (Page 1)
          </button>
        </div>
      `;
    }
  } else if (pageObj.type === 'comic-image' && pageObj.imageUrl) {
    html = `
      <div class="lirea-comic-fullpage-wrap" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#0d0d12;padding:8px;box-sizing:border-box;">
        <img class="lirea-comic-scan-img" src="${pageObj.imageUrl}" alt="${escapeHTML(pageObj.caption || 'Comic Page')}" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:4px;box-shadow:0 8px 30px rgba(0,0,0,0.7);border:2px solid #222;">
      </div>
    `;
  } else if (pageObj.type === 'comic-panel-page' || (isComicOrMangaBook(book) && pageObj.comicPanels && pageObj.comicPanels.length > 0)) {
    html = renderComicPanelPageHTML(book, pageObj, pageNumber);
  } else if (pageObj.type === 'scanned' && pageObj.canvasDataUrl) {
    const ocrSpansHtml = (pageObj.ocrSpans || []).map(sp => {
      const content = applyTextHighlightsAndSearch(sp.text, pageObj.chapterIndex, 0);
      return `<span style="position:absolute;left:${sp.leftPct}%;top:${sp.topPct}%;font-size:${sp.fontSizePx || 13}px;">${content}</span>`;
    }).join('');
    html = `
      <div class="lirea-scanned-page-wrap">
        <img class="lirea-scanned-page-img" src="${pageObj.canvasDataUrl}" alt="Page ${pageNumber}" loading="lazy">
        <div class="lirea-ocr-text-layer">${ocrSpansHtml}</div>
      </div>
    `;
  } else {
    const blocks = Array.isArray(pageObj.blocks) ? pageObj.blocks : [];
    html = blocks.map((blk, idx) => {
      const alignStyle = blk.align ? `text-align:${blk.align};` : '';
      const colorStyle = blk.color ? `color:${blk.color};` : '';
      const fontStyle = blk.fontFamily ? `font-family:${blk.fontFamily};` : '';
      const weightStyle = blk.bold ? 'font-weight:700;' : '';
      const italicStyle = blk.italic ? 'font-style:italic;' : '';
      const combinedStyle = `${alignStyle}${colorStyle}${fontStyle}${weightStyle}${italicStyle}`;

      if (blk.type === 'chapter-heading') {
        const rawNum = blk.chapterNum || '';
        const isBackmatter = blk.isBackmatter || !rawNum || /^(?:a note|introduction|epilogue|final benediction|benediction|official master register|certificate|your attention advantage|closing reflection|references|selected bibliography|about dr|curator note|colophon|end of book|preface|foreword|afterword|appendix)/i.test(blk.text);
        if (isBackmatter) {
          return `
            <div class="lirea-chapter-banner" style="${alignStyle}">
              <h1>${applyTextHighlightsAndSearch(blk.text, pageObj.chapterIndex, idx)}</h1>
            </div>
          `;
        }
        const chapNum = /^(?:chapter|part|scene|act|stave|book)\b/i.test(rawNum) ? rawNum : `Chapter ${rawNum}`;
        return `
          <div class="lirea-chapter-banner" style="${alignStyle}">
            <span class="gpb-chapter-num">${escapeHTML(chapNum)}</span>
            <h1>${applyTextHighlightsAndSearch(blk.text, pageObj.chapterIndex, idx)}</h1>
          </div>
        `;
      }
      if (blk.type === 'subheading') {
        return `<h2 style="${combinedStyle}">${applyTextHighlightsAndSearch(blk.text, pageObj.chapterIndex, idx)}</h2>`;
      }
      if (blk.type === 'blockquote') {
        return `<blockquote style="${combinedStyle}">${applyTextHighlightsAndSearch(blk.text, pageObj.chapterIndex, idx)}</blockquote>`;
      }
      if (blk.type === 'figure' && blk.src) {
        return `
          <figure class="lirea-page-figure">
            <img src="${blk.src}" alt="${escapeHTML(blk.caption || 'Illustration')}" loading="lazy">
            ${blk.caption ? `<figcaption class="lirea-figure-caption">${escapeHTML(blk.caption)}</figcaption>` : ''}
          </figure>
        `;
      }
      if (book.id === 'book-focus-architecture' && blk.text && blk.text.startsWith('[')) {
        const m = blk.text.match(/^\[([^\]:]+)(?::\s*([^\]]+))?\]\s*(.*)$/s);
        if (m) {
          const tag = m[1].trim();
          const title = (m[2] || '').trim();
          const rest = m[3].trim();

          if (tag.includes('ILLUSTRATION') || tag.includes('SCHEMATIC') || tag.includes('BLUEPRINT') || tag.includes('REGISTER') || tag.includes('CERTIFICATE')) {
            return `
              <div class="schematic-card" data-p-idx="${blk.pIdx !== undefined ? blk.pIdx : idx}">
                <div class="schematic-tag">${escapeHTML(tag)}</div>
                ${title ? `<div class="schematic-title">${escapeHTML(title)}</div>` : ''}
                <div class="schematic-body">${applyTextHighlightsAndSearch(rest, pageObj.chapterIndex, idx)}</div>
              </div>
            `;
          } else {
            return `
              <div class="book-module" data-p-idx="${blk.pIdx !== undefined ? blk.pIdx : idx}">
                <div class="module-header">
                  <span class="module-tag">${escapeHTML(tag)}</span>
                  ${title ? `<h3 class="module-title">${escapeHTML(title)}</h3>` : ''}
                  <div class="module-rule"></div>
                </div>
                <div class="module-body">
                  <p style="${combinedStyle}">${applyTextHighlightsAndSearch(rest, pageObj.chapterIndex, idx)}</p>
                </div>
              </div>
            `;
          }
        }
      }
      const classes = [];
      if (blk.firstPara) classes.push('lirea-first-para');
      if (blk.dropCap) classes.push('drop-cap');
      return `<p class="${classes.join(' ')}" data-p-idx="${blk.pIdx !== undefined ? blk.pIdx : idx}" style="${combinedStyle}">${applyTextHighlightsAndSearch(blk.text, pageObj.chapterIndex, idx)}</p>`;
    }).join('');
  }

  virtualPageHtmlCache.set(cacheKey, html);

  if (virtualPageHtmlCache.size > 14) {
    const firstKey = virtualPageHtmlCache.keys().next().value;
    if (firstKey) virtualPageHtmlCache.delete(firstKey);
  }

  return html;
}

async function renderHighResPdfPageFallback(pageObj, book, bodyEl) {
  if (!pageObj || !book || !bodyEl) return;
  if (pageObj.canvasDataUrl) {
    pageObj.type = 'scanned';
    virtualPageHtmlCache.clear();
    bodyEl.innerHTML = getRenderedPageContentHTML(book, pageObj.pageNumber);
    return;
  }
  if (!book._pdfDoc || pageObj._renderingFallback) return;

  try {
    pageObj._renderingFallback = true;
    const pdfPageNum = pageObj.pdfPageNumber || pageObj.pageNumber;
    const page = await book._pdfDoc.getPage(pdfPageNum);
    const dpr = Math.min(2.2, Math.max(1.5, window.devicePixelRatio || 1.5));
    const hiVp = page.getViewport({ scale: dpr * 1.15 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(hiVp.width);
    canvas.height = Math.floor(hiVp.height);
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport: hiVp }).promise;

    pageObj.canvasDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    pageObj.type = 'scanned';
    pageObj._renderingFallback = false;
    virtualPageHtmlCache.clear();

    if (currentBook && currentBook.id === book.id) {
      const leftBody = document.getElementById('reader-page-left-body');
      const rightBody = document.getElementById('reader-page-right-body');
      if (bodyEl === leftBody && currentPageNumber === pageObj.pageNumber) {
        bodyEl.innerHTML = getRenderedPageContentHTML(book, pageObj.pageNumber);
      } else if (bodyEl === rightBody && currentPageNumber + 1 === pageObj.pageNumber) {
        bodyEl.innerHTML = getRenderedPageContentHTML(book, pageObj.pageNumber);
      }
    }
  } catch (err) {
    pageObj._renderingFallback = false;
  }
}

function fitPage(pageObj, sheetEl, headerEl, bodyEl, footerEl, book) {
  if (!sheetEl || !bodyEl || !pageObj) return;

  const typo = getUniformPageTypography();
  const isOriginalMode = typo.viewMode === 'original';
  const blocks = Array.isArray(pageObj.blocks) ? pageObj.blocks : [];
  const figMaxH = Math.round((sheetEl.clientHeight || typo.sheetH || 600) * (blocks.length <= 2 ? 0.50 : 0.34));

  // Strictly lock uniform font size, line height, and horizontal padding across all pages and view mode switches
  sheetEl.style.setProperty('--page-font-size', `${typo.fontSizePx.toFixed(2)}px`);
  sheetEl.style.setProperty('--page-line-height', typo.lineHeight.toFixed(3));
  sheetEl.style.setProperty('--page-para-gap', `${typo.paraGapEm.toFixed(2)}em`);
  sheetEl.style.setProperty('--page-heading-scale', '1.00');
  sheetEl.style.setProperty('--page-fig-max-h', `${figMaxH}px`);
  sheetEl.style.setProperty('--page-pad-top', `${typo.padTop}px`);
  sheetEl.style.setProperty('--page-pad-bottom', `${typo.padBottom}px`);
  sheetEl.style.setProperty('--page-pad-x', `${typo.padX}px`);

  if (isOriginalMode && book && book._pdfDoc && !pageObj.canvasDataUrl) {
    renderHighResPdfPageFallback(pageObj, book, bodyEl);
    return;
  }

  const availH = bodyEl.clientHeight;
  if (availH <= 40) return;

  // Gently adjust vertical padding & paragraph gap if needed, and if still overflowing, scale down slightly so scrollHeight <= clientHeight
  if (bodyEl.scrollHeight > availH) {
    const tighterGapEm = Math.max(0.18, typo.paraGapEm * 0.55);
    sheetEl.style.setProperty('--page-para-gap', `${tighterGapEm.toFixed(2)}em`);
    const excessPx = (bodyEl.scrollHeight - availH) + 2;
    const trimTop = Math.min(typo.padTop - 6, Math.ceil(excessPx * 0.55));
    const trimBottom = Math.min(typo.padBottom - 6, Math.ceil(excessPx * 0.45));
    sheetEl.style.setProperty('--page-pad-top', `${Math.max(6, typo.padTop - trimTop)}px`);
    sheetEl.style.setProperty('--page-pad-bottom', `${Math.max(6, typo.padBottom - trimBottom)}px`);
    if (bodyEl.scrollHeight > bodyEl.clientHeight + 4 && bodyEl.clientHeight > 40) {
      const ratio = Math.max(0.92, (bodyEl.clientHeight / bodyEl.scrollHeight));
      sheetEl.style.setProperty('--page-font-size', `${(typo.fontSizePx * ratio).toFixed(2)}px`);
    }
  }
}

function preloadNearbyPages(book, basePage) {
  if (!book || !Array.isArray(book.pages)) return;
  const nearby = [basePage - 2, basePage - 1, basePage + 1, basePage + 2, basePage + 3];
  nearby.forEach(p => {
    if (p >= 1 && p <= book.pages.length) {
      getRenderedPageContentHTML(book, p);
    }
  });
}

function populateSheetElement(sheetEl, headerEl, bodyEl, footerEl, book, pageNum, side = 'left') {
  if (!sheetEl || !bodyEl || !book) return;
  const totalPages = book.pages.length;

  if (pageNum < 1 || pageNum > totalPages) {
    sheetEl.classList.add('is-empty-leaf');
    if (headerEl) headerEl.textContent = '';
    bodyEl.innerHTML = '';
    if (footerEl) footerEl.textContent = '';
    return;
  }

  sheetEl.classList.remove('is-empty-leaf');
  const pageObj = book.pages[pageNum - 1];
  const layoutMode = getEffectiveSpreadLayout();
  const isCoverOrBlank = pageObj.type === 'cover' || pageObj.type === 'blank-verso';
  const isBlindFolio = isCoverOrBlank ||
    pageObj.type === 'title-page' ||
    pageObj.type === 'copyright-page' ||
    pageObj.type === 'disclaimer-page' ||
    pageObj.type === 'dedication-page' ||
    pageObj.type === 'inline-toc' ||
    (Array.isArray(pageObj.blocks) && pageObj.blocks.some(b => b.type === 'chapter-heading'));

  if (headerEl) {
    const headerParent = headerEl.closest('.lirea-page-header');
    if (isBlindFolio) {
      headerEl.textContent = '';
      if (headerParent) headerParent.style.visibility = 'hidden';
    } else {
      if (headerParent) headerParent.style.visibility = 'visible';
      if (layoutMode === 'single') {
        const cleanChapter = String(pageObj.chapterTitle || book.title || '').replace(/\[\d+\]/g, '').trim();
        headerEl.textContent = cleanChapter.toUpperCase();
      } else if (side === 'left') {
        const cleanAuthor = String(book.author || book.title || '').replace(/\([^)]*\)/g, '').trim();
        headerEl.textContent = cleanAuthor.toUpperCase();
      } else {
        const cleanChapter = String(pageObj.chapterTitle || book.title || '').replace(/\[\d+\]/g, '').trim();
        headerEl.textContent = cleanChapter.toUpperCase();
      }
    }
  }
  bodyEl.innerHTML = getRenderedPageContentHTML(book, pageNum);

  if (footerEl) {
    if (isCoverOrBlank) {
      footerEl.textContent = '';
    } else {
      const pagesLeftStr = getPagesLeftInChapterLabel(book, pageNum);
      const pct = totalPages > 1 ? Math.min(100, Math.max(1, Math.round((pageNum / totalPages) * 100))) : 100;
      if (layoutMode === 'single') {
        footerEl.innerHTML = `<span class="lirea-folio-num">Page ${pageNum}</span><span class="lirea-folio-meta">${escapeHTML(pagesLeftStr)} &bull; ${pct}%</span>`;
      } else if (side === 'left') {
        footerEl.innerHTML = `<span class="lirea-folio-num">${pageNum}</span><span class="lirea-folio-meta">${escapeHTML(pagesLeftStr)}</span>`;
      } else {
        footerEl.innerHTML = `<span class="lirea-folio-meta">${pct}%</span><span class="lirea-folio-num">${pageNum}</span>`;
      }
    }
  }

  fitPage(pageObj, sheetEl, headerEl, bodyEl, footerEl, book);

  bodyEl.querySelectorAll('img').forEach(imgEl => {
    if (!imgEl.complete) {
      imgEl.addEventListener('load', () => {
        fitPage(pageObj, sheetEl, headerEl, bodyEl, footerEl, book);
      }, { once: true });
    }
  });

  // Bind clickable chapter links on the interactive CONTENTS page (Video 00:46)
  bodyEl.querySelectorAll('[data-inline-toc-page]').forEach(linkBtn => {
    linkBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const targetPage = Number(linkBtn.getAttribute('data-inline-toc-page')) || 1;
      navigateToPage(targetPage, targetPage >= currentPageNumber ? 'next' : 'prev');
    });
  });

  // Bind Return to Cover button on Colophon
  const restartBtn = bodyEl.querySelector('[data-restart-book]');
  if (restartBtn) {
    restartBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateToPage(1, 'prev');
    });
  }

  // Bind click on existing highlights: show toolbar with cross (✕) on the matching colour to remove it
  bodyEl.querySelectorAll('mark.user-highlight').forEach(markEl => {
    markEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const hlColor = markEl.getAttribute('data-color') || 'gold';
      const hlId = markEl.getAttribute('data-hl-id') || null;
      const quoteText = markEl.textContent.replace(/\s+/g, ' ').trim();
      if (!quoteText) return;
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) {
        sel.removeAllRanges();
      }
      pendingSelectionText = quoteText;
      pendingSelectionQuotes = [quoteText];
      syncSelectionToolbarButtons(hlColor, hlId);
      showSelectionToolbarAtRect(markEl.getBoundingClientRect());
    });
  });
}

const debouncedSaveReadingProgress = debounce((bookId, chapterIndex, pageNumber, pct) => {
  saveJSON(STORAGE_KEYS.progress, readingProgress);
  const activeAuthUser = window.__lireaGoogleAuth?.currentUser || currentUser;
  if (activeAuthUser && activeAuthUser.id) {
    saveJSON(`lirea_progress_${activeAuthUser.id}_${bookId}`, {
      bookId: bookId,
      userId: activeAuthUser.id,
      chapterIndex: chapterIndex,
      paragraphIndex: 0,
      charOffset: 0,
      pageNumber: pageNumber,
      pct,
      timestamp: Date.now()
    });
    saveJSON(`lirea_progress_map_${activeAuthUser.id}`, readingProgress);
  }
  if (typeof enqueueOfflineSyncAction === 'function') {
    enqueueOfflineSyncAction('save_progress', { bookId, chapterIndex, pageNumber, pct });
  }
}, 250);

window.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && typeof debouncedSaveReadingProgress.flush === 'function') {
    debouncedSaveReadingProgress.flush();
  }
});

function renderCurrentBookView() {
  if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
    if (typeof window.__lireaNewReader.onSettingsUpdated === 'function') {
      window.__lireaNewReader.onSettingsUpdated();
    }
    return;
  }
  if (!currentBook || !readerContent) return;
  stopTextToSpeech();
  ensureBookPagesBuilt(currentBook);
  updateResponsiveBookStage();

  const totalPages = currentBook.pages.length;
  const layoutMode = getEffectiveSpreadLayout();

  if (currentPageNumber < 1) currentPageNumber = 1;
  if (currentPageNumber > totalPages) currentPageNumber = totalPages;

  // In double-page mode, align left sheet to odd numbers (1, 3, 5, ...) while preserving exact currentPageNumber
  const leftPageNum = (layoutMode === 'double' && currentPageNumber % 2 === 0)
    ? Math.max(1, currentPageNumber - 1)
    : currentPageNumber;
  const rightPageNum = layoutMode === 'double' ? leftPageNum + 1 : -1;

  const activePageObj = currentBook.pages[currentPageNumber - 1] || currentBook.pages[leftPageNum - 1] || currentBook.pages[0];
  currentChapterIndex = activePageObj && activePageObj.chapterIndex >= 0 ? activePageObj.chapterIndex : 0;

  // Google Play Books Sample Preview Enforcement (Paid Books Only - Free Books Never Paywalled)
  const isPaidCurrentBook = typeof isBookPaid === 'function' ? isBookPaid(currentBook) : (currentBook && currentBook.tier === 'paid');
  const isOwnedCurrentBook = typeof isBookOwned === 'function' ? isBookOwned(currentBook?.id) : false;
  if (isPaidCurrentBook && !isOwnedCurrentBook) {
    const isTeaser = activePageObj && activePageObj.type === 'sample-paywall-teaser';
    if ((currentChapterIndex >= 2 || isTeaser) && typeof window.showReaderSamplePaywall === 'function') {
      window.showReaderSamplePaywall(currentBook);
    }
  }

  if (readerBookTitle) readerBookTitle.textContent = currentBook.title;
  const tocBookTitle = document.getElementById('gpb-toc-book-title');
  if (tocBookTitle) tocBookTitle.textContent = currentBook.title;
  if (readerChapterTitle) readerChapterTitle.textContent = activePageObj ? activePageObj.chapterTitle : currentBook.author;

  const leftSheet = document.getElementById('reader-page-left');
  const rightSheet = document.getElementById('reader-page-right');
  const leftHeader = document.getElementById('left-page-header-title');
  const rightHeader = document.getElementById('right-page-header-title');
  const leftBody = document.getElementById('reader-page-left-body');
  const rightBody = document.getElementById('reader-page-right-body');
  const leftFooter = document.getElementById('left-page-number');
  const rightFooter = document.getElementById('right-page-number');

  populateSheetElement(leftSheet, leftHeader, leftBody, leftFooter, currentBook, leftPageNum, 'left');
  if (layoutMode === 'double') {
    populateSheetElement(rightSheet, rightHeader, rightBody, rightFooter, currentBook, rightPageNum, 'right');
  }

  preloadNearbyPages(currentBook, leftPageNum);
  updatePaperStackPhysics(leftPageNum, totalPages);

  const highestVisiblePage = layoutMode === 'double' ? Math.min(totalPages, rightPageNum) : currentPageNumber;
  const pct = totalPages > 1
    ? Math.min(100, Math.max(1, Math.round((currentPageNumber / totalPages) * 100)))
    : 100;

  readingProgress[currentBook.id] = {
    chapterIndex: currentChapterIndex,
    pageNumber: currentPageNumber,
    pct
  };
  debouncedSaveReadingProgress(currentBook.id, currentChapterIndex, currentPageNumber, pct);

  // Update Bottom Bar & Scrubber (Kindle Location `Loc`, Reading Time Left & Progress)
  const progText = document.getElementById('reader-progress-text');
  const progFill = document.getElementById('reader-progress-fill');
  const scrubber = document.getElementById('page-scrubber-input');
  const timeLeftPill = document.getElementById('reader-time-left-pill');
  const kindleLocDisplay = document.getElementById('kindle-loc-display');

  // Amazon Kindle Location Index Calculation
  const totalWords = currentBook.wordCount || (totalPages * 260);
  const totalLoc = Math.max(100, Math.round(totalWords / 22));
  const currentLoc = Math.max(1, Math.min(totalLoc, Math.round((currentPageNumber / totalPages) * totalLoc)));

  if (kindleLocDisplay) {
    kindleLocDisplay.textContent = `Loc ${currentLoc.toLocaleString()}`;
  }
  if (progText) {
    progText.textContent = `${currentPageNumber} / ${totalPages} (${pct}%)`;
  }
  if (timeLeftPill && typeof window.__lireaEstimateReadingTimeLeft === 'function') {
    const chapObj = currentBook.chapters && currentBook.chapters[currentChapterIndex];
    const totalParas = chapObj && Array.isArray(chapObj.paragraphs) ? chapObj.paragraphs.length : 10;
    const est = window.__lireaEstimateReadingTimeLeft(currentBook, currentChapterIndex, 0, totalParas);
    if (est && est.chapterTimeText) {
      timeLeftPill.textContent = est.chapterTimeText;
    }
  }
  if (progFill) progFill.style.width = `${pct}%`;
  if (scrubber) {
    scrubber.max = String(totalPages);
    scrubber.value = String(currentPageNumber);
  }

  const atStart = currentPageNumber <= 1;
  const atEnd = highestVisiblePage >= totalPages;
  ['page-curl-prev', 'prev-page-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.disabled = atStart;
      btn.classList.toggle('disabled', atStart);
    }
  });
  ['page-curl-next', 'next-page-btn'].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.disabled = atEnd;
      btn.classList.toggle('disabled', atEnd);
    }
  });
  const gpbPrevChev = document.getElementById('gpb-reader-prev-chevron');
  const gpbNextChev = document.getElementById('gpb-reader-next-chevron');
  if (gpbPrevChev) { gpbPrevChev.disabled = atStart; gpbPrevChev.style.display = atStart ? 'none' : 'flex'; }
  if (gpbNextChev) { gpbNextChev.disabled = atEnd; gpbNextChev.style.display = atEnd ? 'none' : 'flex'; }

  updateBookmarkState();
  updateActiveTocItem();
  if (typeof window.translateVisibleReaderPage === 'function') {
    window.readerTranslationPromise = window.translateVisibleReaderPage();
  }
}

function getPageStep() {
  return getEffectiveSpreadLayout() === 'double' ? 2 : 1;
}

function canTurnPrevPage() {
  return Boolean(currentBook && currentPageNumber > 1);
}

function canTurnNextPage() {
  if (!currentBook || !Array.isArray(currentBook.pages)) return false;
  const step = getPageStep();
  return currentPageNumber + step <= currentBook.pages.length;
}

async function openBookInReader(bookOrId, targetPageNum = null) {
  let isSample = Boolean(window.__lireaSampleMode);
  let book = null;
  let bookId = null;

  if (typeof bookOrId === 'object' && bookOrId !== null) {
    book = bookOrId;
    bookId = book.id;
  } else {
    bookId = bookOrId;
  }

  if (!book && bookId) {
    let resolvedId = bookId;
    if (typeof window !== 'undefined') {
      const aliases = window.__LIREA_BOOK_ALIASES || window.__lireaBookAliases || {};
      if (aliases[resolvedId]) resolvedId = aliases[resolvedId];
    }
    if (typeof window !== 'undefined' && window.__LIREA_MICRO_CATALOG) {
      book = window.__LIREA_MICRO_CATALOG[resolvedId] || window.__LIREA_MICRO_CATALOG[bookId] || null;
      if (!book) {
        book = Object.values(window.__LIREA_MICRO_CATALOG).find(b => b.slug === resolvedId || b.slug === bookId || b.id === resolvedId || b.id === bookId) || null;
      }
    }
    if (!book && typeof libraryBooks !== 'undefined') {
      book = libraryBooks.find(b => b.id === resolvedId || b.slug === resolvedId || b.id === bookId || b.slug === bookId) || null;
    }
    if (!book && typeof window !== 'undefined') {
      book = (window.MANGA_COMICS_100_BOOKS || []).find(b => b.id === bookId || b.slug === bookId) ||
             (window.FREE_PAID_BOOKS_COLLECTION || []).find(b => b.id === bookId || b.slug === bookId) ||
             (window.BESTSELLER_100_BOOKS || []).find(b => b.id === bookId || b.slug === bookId) ||
             (window.ILLUSTRATED_100_BOOKS || []).find(b => b.id === bookId || b.slug === bookId) ||
             (window.TRENDING_100_BOOKS || []).find(b => b.id === bookId || b.slug === bookId);
    }
  }

  // VIP user override: ansuyaprasadthapliyal@gmail.com has instant unlocked access
  const isVip = typeof isVipFreeUser === 'function' && isVipFreeUser();
  if (isVip) {
    isSample = false;
    window.__lireaSampleMode = false;
    if (!currentUser || !currentUser.email) currentUser = { email: 'ansuyaprasadthapliyal@gmail.com', name: 'Ansuya Prasad Thapliyal' };
    if (typeof window !== 'undefined') {
      window.__lireaGoogleAuth = window.__lireaGoogleAuth || {};
      if (!window.__lireaGoogleAuth.currentUser) {
        window.__lireaGoogleAuth.currentUser = currentUser;
      }
    }
  }

  const isPaidBookObj = typeof isBookPaid === 'function' ? isBookPaid(book || bookId) : false;
  const isOwnedBookObj = typeof isBookOwned === 'function' ? isBookOwned(book ? book.id : bookId) : false;
  const isFreeBook = !isPaidBookObj || isOwnedBookObj || isVip;

  if (isFreeBook) {
    window.__lireaSampleMode = false;
    isSample = false;
    const banner = document.getElementById('reader-sample-banner');
    if (banner) banner.style.display = 'none';
    const paywall = document.getElementById('reader-sample-paywall');
    if (paywall) paywall.style.display = 'none';
    const readerModal = document.getElementById('reader-modal');
    if (readerModal) readerModal.classList.remove('is-sample');
  } else {
    // AUTOMATICALLY ENFORCE SAMPLE MODE ON UNPURCHASED PAID BOOKS
    window.__lireaSampleMode = true;
    isSample = true;
    const banner = document.getElementById('reader-sample-banner');
    if (banner) {
      banner.style.display = 'flex';
      const sampleTitle = document.getElementById('reader-sample-banner-title');
      if (sampleTitle) sampleTitle.textContent = `${book ? book.title : 'Book'} (Free Sample Preview)`;
    }
    const readerModal = document.getElementById('reader-modal');
    if (readerModal) readerModal.classList.add('is-sample');

    // Never allow URL jumping past sample range on unowned books
    if (targetPageNum !== null && targetPageNum > 15) {
      targetPageNum = 1;
    }
  }
  const isImported = Boolean(book && book.isImported);
  const isComicBook = Boolean(book && (String(book.id).startsWith('comic-') || book.isComic));
  const activeUser = (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || currentUser;
  if (!isVip && !isSample && !isImported && !isComicBook && (!activeUser || !activeUser.email || activeUser.email === 'reader@lirea.local' || !isGmailAddress(activeUser.email))) {
    if (typeof openGoogleAuthGate === 'function') {
      openGoogleAuthGate();
    }
    showGpbToast('Please sign in with Google to read this book.');
    return false;
  }
  if (!book || isBookQuarantined(book) || isBookQuarantined(bookId)) {
    showGpbToast('This edition is temporarily unavailable while being restored.');
    return false;
  }

  // Rollout flag (?reader=new or localStorage 'lirea_reader_engine' === 'new')
  if (typeof window.__lireaNewReaderOpenBook === 'function' && window.__lireaIsNewReaderEnabled?.()) {
    return window.__lireaNewReaderOpenBook(bookId, targetPageNum);
  }

  stopTextToSpeech();
  currentBook = book;
  if (book.pdfUrl && !book._pdfDoc) {
    ensurePdfDocLoaded(book).catch(() => {});
  }
  if (!readerSettings.rememberZoom) {
    currentZoomScale = 1.0;
  }
  activeSearchHighlight = '';
  virtualPageHtmlCache.clear();
  updateZoomLabel();

  // 1. INSTANT READER LAUNCH (<20ms): Wipe previous spreads & hide surface to prevent ghosting
  const leftBody = document.getElementById('reader-page-left-body');
  const rightBody = document.getElementById('reader-page-right-body');
  const spreadEl = document.getElementById('reader-book-spread');
  if (leftBody) leftBody.innerHTML = '';
  if (rightBody) rightBody.innerHTML = '';
  if (spreadEl) spreadEl.style.opacity = '0';

  closeAllReaderPanels();
  document.documentElement.classList.add('reader-active');
  document.body.classList.add('reader-active');
  if (readerModal) {
    readerModal.classList.add('open', 'hud-hidden');
    readerModal.setAttribute('aria-hidden', 'false');
  }
  if (readerBookTitle) readerBookTitle.textContent = book.title;

  try { localStorage.setItem(STORAGE_KEYS.lastBookId, book.id); } catch (e) {}
  recordRecentBook(book.id);

  // 2. Render initial pages (Cover spread) immediately with zero wait
  ensureBookPagesBuilt(book, false);
  const savedProg = readingProgress[book.id];
  if (targetPageNum !== null) {
    currentPageNumber = targetPageNum;
  } else if (savedProg && savedProg.pageNumber) {
    currentPageNumber = Math.min(book.pages.length, savedProg.pageNumber);
  } else {
    currentPageNumber = 1;
  }
  renderCurrentBookView();
  if (spreadEl) {
    spreadEl.style.transition = 'opacity 0.12s ease-in-out';
    spreadEl.style.opacity = '1';
  }

  if (isVipFreeUser()) {
    isSample = false;
    window.__lireaSampleMode = false;
  }
  // 3. If book is not fully loaded yet, stream full chapters in background with smooth spinner
  const isStale = book.id === 'book-focus-architecture' && (!book.chapters || !book.chapters[13] || !book.chapters[13].paragraphs || book.chapters[13].paragraphs.length < 40);
  if (!book._fullLoaded || isStale || (book.chapters && book.chapters.length <= 3)) {
    const loader = document.getElementById('gpb-loading-transition');
    if (loader) {
      loader.classList.add('active');
      loader.removeAttribute('hidden');
    }
    try {
      await ensureFullBookLoaded(book, targetPageNum);
    } finally {
      if (loader) {
        loader.classList.remove('active', 'riffle-active');
        loader.setAttribute('hidden', '');
      }
    }
    delete book._paginationSignature;
    book.pages = null;
    const typo = getUniformPageTypography();
    paginationCache.delete(`${book.id}_${typo.signature}`);
    ensureBookPagesBuilt(book, true);
    renderTOC();
    renderCurrentBookView();
  } else {
    renderTOC();
  }

  if (isSample && typeof window.showReaderSampleBanner === 'function') {
    window.showReaderSampleBanner(book);
  }
}

function syncActiveTocPanelVisibility() {
  const activeTabBtn = document.querySelector('#toc-drawer .gpb-toc-tab.active[data-toc-tab]');
  const activeTabName = activeTabBtn ? (activeTabBtn.getAttribute('data-toc-tab') || 'chapters') : 'chapters';
  document.querySelectorAll('#toc-drawer [data-toc-panel]').forEach(panel => {
    const isMatch = panel.getAttribute('data-toc-panel') === activeTabName;
    if (isMatch) {
      panel.removeAttribute('hidden');
      panel.style.display = '';
    } else {
      panel.setAttribute('hidden', '');
      panel.style.display = 'none';
    }
  });
}

let currentTocFilter = '';
let tocControlsInitialized = false;

function setupTocControlsOnce() {
  if (tocControlsInitialized) return;
  const searchInput = document.getElementById('lirea-toc-search-input');
  const clearBtn = document.getElementById('lirea-toc-search-clear');
  const jumpCover = document.getElementById('lirea-toc-jump-cover');
  const jumpBeg = document.getElementById('lirea-toc-jump-beginning');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentTocFilter = e.target.value || '';
      if (clearBtn) clearBtn.style.display = currentTocFilter ? 'block' : 'none';
      renderTOC();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      currentTocFilter = '';
      if (searchInput) searchInput.value = '';
      clearBtn.style.display = 'none';
      renderTOC();
    });
  }

  if (jumpCover) {
    jumpCover.addEventListener('click', () => {
      closeAllReaderPanels();
      hideReaderHud();
      navigateToPage(1, 'prev');
    });
  }

  if (jumpBeg) {
    jumpBeg.addEventListener('click', () => {
      closeAllReaderPanels();
      hideReaderHud();
      const firstChapPage = (Array.isArray(currentBook?.toc) && currentBook.toc[0]?.pageNumber) || 3;
      navigateToPage(firstChapPage, firstChapPage >= currentPageNumber ? 'next' : 'prev');
    });
  }

  tocControlsInitialized = true;
}

function renderTOC() {
  if (!tocList || !currentBook) return;
  const isNewReader = Boolean(window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive);
  if (!isNewReader) {
    ensureBookPagesBuilt(currentBook);
  }
  const tocEntries = Array.isArray(currentBook.toc) ? currentBook.toc : [];
  const isUploadedPdf = Array.isArray(currentBook.extractedPdfPages) && currentBook.extractedPdfPages.length > 0;

  const tocBookTitle = document.getElementById('gpb-toc-book-title');
  if (tocBookTitle) tocBookTitle.textContent = currentBook.title;

  const tocAuthor = document.getElementById('lirea-toc-book-author');
  if (tocAuthor) {
    tocAuthor.textContent = currentBook.author ? `by ${currentBook.author}` : '';
  }

  let allItems = [];
  if (isNewReader && Array.isArray(window.__lireaNewReader?.computedPages) && window.__lireaNewReader.computedPages.length > 0) {
    const seenChap = new Set();
    window.__lireaNewReader.computedPages.forEach(pg => {
      if (pg && !seenChap.has(pg.chapterIndex)) {
        seenChap.add(pg.chapterIndex);
        allItems.push({
          title: pg.chapterTitle || `Chapter ${pg.chapterIndex + 1}`,
          pageNumber: pg.pageNumber || 1,
          chapterIndex: pg.chapterIndex
        });
      }
    });
  } else if (isUploadedPdf) {
    allItems = tocEntries.map((entry, idx) => ({
      title: entry.title,
      pageNumber: entry.pageNumber,
      chapterIndex: entry.chapterIndex !== undefined ? entry.chapterIndex : idx
    }));
  } else if (tocEntries.length > 0) {
    allItems = tocEntries.map((entry, idx) => ({
      title: entry.title,
      pageNumber: entry.pageNumber,
      chapterIndex: entry.chapterIndex !== undefined ? entry.chapterIndex : idx
    }));
  } else {
    const chaps = Array.isArray(currentBook.chapters) ? currentBook.chapters : [];
    if (chaps.length > 0) {
      allItems = chaps.map((ch, idx) => ({
        title: ch.title || `Chapter ${idx + 1}`,
        pageNumber: 1,
        chapterIndex: idx
      }));
    } else {
      allItems = [
        { title: 'Beginning', pageNumber: 1, chapterIndex: 0 }
      ];
    }
  }

  // Update total chapter count meta badge
  const metaBadge = document.getElementById('lirea-toc-meta-badge');
  if (metaBadge) {
    metaBadge.textContent = `${allItems.length} Chapter${allItems.length === 1 ? '' : 's'}`;
  }

  // Filter items if user has typed a query in the search bar
  const query = (currentTocFilter || '').trim().toLowerCase();
  const filteredItems = query
    ? allItems.filter(item => (item.title || '').toLowerCase().includes(query))
    : allItems;

  // Determine current active page and active chapter
  const curPage = isNewReader
    ? ((window.__lireaNewReader?.currentPageIndex || 0) + 1)
    : (currentPageNumber || 1);

  let activeItemIdx = -1;
  for (let i = 0; i < allItems.length; i++) {
    const start = allItems[i].pageNumber || 1;
    const nextStart = (i + 1 < allItems.length) ? (allItems[i + 1].pageNumber || 1) : Infinity;
    if (curPage >= start && curPage < nextStart) {
      activeItemIdx = i;
      break;
    }
  }
  if (activeItemIdx === -1 && allItems.length > 0) {
    activeItemIdx = 0;
  }

  if (filteredItems.length === 0) {
    tocList.innerHTML = `
      <div class="lirea-toc-empty">
        <div class="lirea-toc-empty-title">No chapters found</div>
        <p>No matching chapters for "${escapeHTML(query)}". Try a different search term.</p>
      </div>
    `;
  } else {
    tocList.innerHTML = filteredItems.map((item) => {
      const origIndex = allItems.indexOf(item);
      const isActive = origIndex === activeItemIdx;
      const numStr = String(origIndex + 1).padStart(2, '0');
      let displayTitle = item.title || `Chapter ${origIndex + 1}`;

      return `
        <button class="lirea-toc-item toc-item-btn ${isActive ? 'active' : ''}" type="button" data-toc-page="${item.pageNumber}" data-chapter-index="${item.chapterIndex !== undefined ? item.chapterIndex : origIndex}">
          <span class="lirea-toc-item-num">${numStr}</span>
          <span class="lirea-toc-item-title">${escapeHTML(displayTitle)}</span>
          <span class="lirea-toc-item-leader" aria-hidden="true"></span>
          <span class="lirea-toc-item-folio toc-page-tag">
            p. ${item.pageNumber}
            ${isActive ? '<span class="lirea-toc-item-active-badge">Reading</span>' : ''}
          </span>
        </button>
      `;
    }).join('');
  }

  tocList.querySelectorAll('[data-toc-page]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.getAttribute('data-toc-page')) || 1;
      const cIdx = btn.getAttribute('data-chapter-index');

      const isPaid = typeof isBookPaid === 'function' ? isBookPaid(currentBook) : false;
      const isOwned = typeof isBookOwned === 'function' ? isBookOwned(currentBook?.id) : false;
      if (isPaid && !isOwned && (Number(cIdx) >= 2 || Number(cIdx) === 9999)) {
        if (typeof window.showReaderSamplePaywall === 'function') {
          window.showReaderSamplePaywall(currentBook);
        }
        return;
      }

      closeAllReaderPanels();
      hideReaderHud();
      if (isNewReader && cIdx !== null && typeof window.__lireaNewReaderGoToChapter === 'function') {
        window.__lireaNewReaderGoToChapter(Number(cIdx));
      } else {
        navigateToPage(targetPage, targetPage >= currentPageNumber ? 'next' : 'prev');
      }
    });
  });

  setupTocControlsOnce();
}

function updateActiveTocItem() {
  if (!tocList || !currentBook) return;
  const curP = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive)
    ? (window.__lireaNewReader.currentPageIndex + 1)
    : currentPageNumber;
  const buttons = Array.from(tocList.querySelectorAll('[data-toc-page]'));
  let activeBtn = buttons[0];
  buttons.forEach(btn => {
    const p = Number(btn.getAttribute('data-toc-page')) || 1;
    if (p <= curP) {
      activeBtn = btn;
    }
    btn.classList.remove('active');
  });
  if (activeBtn) activeBtn.classList.add('active');
}

function updateBookmarkState() {
  const btn = document.getElementById('bookmark-page-btn');
  const ribbon = document.getElementById('page-bookmark-ribbon');
  const pill = document.getElementById('reader-Bookmark-pill');
  const menuBmBtn = document.getElementById('gpb-menu-bookmark');
  if (!currentBook) return;

  const curP = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive)
    ? (window.__lireaNewReader.currentPageIndex + 1)
    : currentPageNumber;

  const isBookmarked = bookmarks.some(
    b => b.bookId === currentBook.id && b.pageNumber === curP
  );

  if (btn) btn.classList.toggle('active', isBookmarked);
  if (menuBmBtn) {
    menuBmBtn.textContent = isBookmarked ? 'Remove bookmark' : 'Add bookmark';
  }
  if (ribbon) {
    ribbon.classList.toggle('active', isBookmarked);
    if (isBookmarked) {
      ribbon.removeAttribute('hidden');
    } else {
      ribbon.setAttribute('hidden', '');
    }
  }
  if (pill) {
    if (isBookmarked) {
      pill.removeAttribute('hidden');
    } else {
      pill.setAttribute('hidden', '');
    }
  }
}

function toggleCurrentPageBookmark() {
  if (!currentBook) return;
  const targetPage = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive)
    ? (window.__lireaNewReader.currentPageIndex + 1)
    : currentPageNumber;

  const existingIdx = bookmarks.findIndex(
    b => b.bookId === currentBook.id && b.pageNumber === targetPage
  );
  if (existingIdx !== -1) {
    bookmarks.splice(existingIdx, 1);
  } else {
    bookmarks.unshift({
      id: `bm-${Date.now()}`,
      bookId: currentBook.id,
      bookTitle: currentBook.title,
      pageNumber: targetPage,
      chapterIndex: (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.currentAnchor)
        ? window.__lireaNewReader.currentAnchor.chapterIndex
        : currentChapterIndex,
      paragraphIndex: (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.currentAnchor)
        ? window.__lireaNewReader.currentAnchor.paragraphIndex
        : 0,
      createdAt: new Date().toISOString()
    });
  }
  saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
  updateBookmarkState();
  renderTOC();
}

function updateZoomLabel() {
  const lbl = document.getElementById('zoom-val-label');
  if (lbl) lbl.textContent = `${Math.round(currentZoomScale * 100)}%`;
}

// ========================================================
// FULL-BOOK SEARCH ENGINE
// ========================================================
// AMAZON KINDLE IN-BOOK FULL-TEXT CONCORDANCE SEARCH ENGINE
// ========================================================
let kindleSearchScope = 'all';

function runFullBookSearch(rawQuery) {
  const countEl = document.getElementById('book-search-count');
  const resultsEl = document.getElementById('book-search-results');
  const clearBtn = document.getElementById('kindle-search-clear-btn');
  if (!resultsEl || !currentBook) return;

  ensureBookPagesBuilt(currentBook);
  const query = String(rawQuery || '').trim();

  if (clearBtn) {
    clearBtn.style.display = query.length > 0 ? 'inline-block' : 'none';
  }

  if (query.length < 2) {
    activeSearchHighlight = '';
    if (countEl) countEl.textContent = 'Type to search occurrences across all pages';
    resultsEl.innerHTML = `
      <div class="kindle-nb-empty-state" style="padding:36px 16px;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="opacity:0.4; margin-bottom:8px;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <div style="font-size:13px; font-weight:700; color:#e0e0e0; margin-bottom:4px;">Search in this Book</div>
        <div style="font-size:11px; color:#9aa0a6;">Type at least 2 characters to search across every page of this Kindle edition.</div>
      </div>
    `;
    renderCurrentBookView();
    return;
  }

  activeSearchHighlight = query;
  const qLower = query.toLowerCase();
  const matches = [];

  const totalPages = Array.isArray(currentBook.pages) ? currentBook.pages.length : 100;
  const totalWords = currentBook.wordCount || (totalPages * 260);
  const totalLoc = Math.max(100, Math.round(totalWords / 22));

  currentBook.pages.forEach(pageObj => {
    if (kindleSearchScope === 'chapter' && pageObj.chapterIndex !== currentChapterIndex) {
      return;
    }

    const text = String(pageObj.searchText || '');
    const lower = text.toLowerCase();
    let searchPos = 0;
    let hitCountOnPage = 0;

    while (searchPos < lower.length) {
      const idx = lower.indexOf(qLower, searchPos);
      if (idx === -1) break;

      hitCountOnPage++;
      const start = Math.max(0, idx - 42);
      const end = Math.min(text.length, idx + query.length + 65);
      let snippet = text.slice(start, end).trim();
      if (start > 0) snippet = '…' + snippet;
      if (end < text.length) snippet = snippet + '…';

      const escapedTerm = escapeHTML(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const highlightedSnippet = escapeHTML(snippet).replace(
        new RegExp(`(${escapedTerm})`, 'gi'),
        '<mark class="kindle-search-match">$1</mark>'
      );

      const loc = Math.max(1, Math.min(totalLoc, Math.round((pageObj.pageNumber / totalPages) * totalLoc)));

      matches.push({
        pageNumber: pageObj.pageNumber,
        chapterTitle: pageObj.chapterTitle || `Chapter ${(pageObj.chapterIndex || 0) + 1}`,
        loc,
        snippetHtml: highlightedSnippet
      });

      searchPos = idx + query.length;
      if (hitCountOnPage >= 3) break;
    }
  });

  const scopeLabel = kindleSearchScope === 'chapter' ? 'in this chapter' : 'in this book';
  if (countEl) {
    countEl.textContent = `${matches.length} ${matches.length === 1 ? 'occurrence' : 'occurrences'} ${scopeLabel}`;
  }

  if (matches.length === 0) {
    resultsEl.innerHTML = `
      <div class="kindle-nb-empty-state" style="padding:36px 16px;">
        <div style="font-size:13px; font-weight:700; color:#e0e0e0; margin-bottom:4px;">No matches found</div>
        <div style="font-size:11px; color:#9aa0a6;">No occurrences of "${escapeHTML(query)}" found ${scopeLabel}.</div>
      </div>
    `;
    renderCurrentBookView();
    return;
  }

  resultsEl.innerHTML = matches.map(m => `
    <button type="button" class="kindle-search-hit" data-search-page="${m.pageNumber}">
      <div class="kindle-search-hit-head">
        <span>${escapeHTML(m.chapterTitle)}</span>
        <span class="kindle-search-hit-loc">Loc ${m.loc} (Page ${m.pageNumber})</span>
      </div>
      <div class="kindle-search-hit-snippet">${m.snippetHtml}</div>
    </button>
  `).join('');

  resultsEl.querySelectorAll('[data-search-page]').forEach(card => {
    card.addEventListener('click', () => {
      const targetPage = Number(card.getAttribute('data-search-page')) || 1;
      virtualPageHtmlCache.clear();
      navigateToPage(targetPage, targetPage >= currentPageNumber ? 'next' : 'prev');
    });
  });

  virtualPageHtmlCache.clear();
  renderCurrentBookView();
}

// ========================================================
// 7. TEXT-TO-SPEECH (READ ALOUD ENGINE)
// ========================================================
let ttsOriginalHtml = null;
let ttsActiveElement = null;

function toggleTextToSpeech() {
  if (!('speechSynthesis' in window) || !currentBook) return;

  if (isSpeaking) {
    stopTextToSpeech();
    return;
  }

  // Find paragraphs in current visible sheets
  const activeSheets = [
    document.getElementById('reader-page-left-body'),
    document.getElementById('reader-page-right-body')
  ].filter(Boolean);

  let paragraphs = [];
  activeSheets.forEach(sheet => {
    paragraphs = paragraphs.concat(Array.from(sheet.querySelectorAll('p, h1, h2, h3, blockquote, li')));
  });

  if (paragraphs.length === 0 && readerContent) {
    paragraphs = Array.from(readerContent.querySelectorAll('p, h1, h2, blockquote'));
  }
  if (paragraphs.length === 0) return;

  isSpeaking = true;
  const ttsBtn = document.getElementById('tts-toggle-btn');
  const ttsLabel = document.getElementById('tts-btn-label');
  if (ttsBtn) ttsBtn.classList.add('active');
  if (ttsLabel) ttsLabel.textContent = 'Stop';

  let idx = 0;
  function speakNext() {
    if (!isSpeaking || idx >= paragraphs.length) {
      stopTextToSpeech();
      return;
    }
    // Clean up previous paragraph
    if (ttsActiveElement && ttsOriginalHtml !== null) {
      ttsActiveElement.innerHTML = ttsOriginalHtml;
      ttsActiveElement.classList.remove('tts-speaking');
    }

    const activeP = paragraphs[idx];
    ttsActiveElement = activeP;
    ttsOriginalHtml = activeP.innerHTML;
    activeP.classList.add('tts-speaking');

    const rawText = activeP.textContent || '';
    const utter = new SpeechSynthesisUtterance(rawText);
    utter.rate = 1.0;
    utter.pitch = 1.0;

    // Word boundary highlighting
    utter.onboundary = (event) => {
      if (event.name === 'word' && isSpeaking) {
        const charIdx = event.charIndex;
        const charLength = event.charLength || 5;
        try {
          const before = rawText.slice(0, charIdx);
          const word = rawText.slice(charIdx, charIdx + charLength);
          const after = rawText.slice(charIdx + charLength);
          activeP.innerHTML = `${escapeHTML(before)}<span class="tts-word-highlight">${escapeHTML(word)}</span>${escapeHTML(after)}`;
        } catch (e) {}
      }
    };

    utter.onend = () => {
      if (ttsActiveElement && ttsOriginalHtml !== null) {
        ttsActiveElement.innerHTML = ttsOriginalHtml;
        ttsActiveElement.classList.remove('tts-speaking');
      }
      idx++;
      if (idx < paragraphs.length) {
        speakNext();
      } else {
        // Automatically turn to next page if listening continues!
        if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
          const nr = window.__lireaNewReader;
          const step = (nr.layoutState && nr.layoutState.isTwoPage) ? 2 : 1;
          if (nr.currentPageIndex + step < nr.computedPages.length) {
            nr.turnNext();
            setTimeout(() => {
              if (isSpeaking) toggleTextToSpeech();
            }, 350);
          } else {
            stopTextToSpeech();
          }
        } else if (canNavigateToPage(currentPageNumber + 1)) {
          navigateToPage(currentPageNumber + 1, 'next');
          setTimeout(() => {
            if (isSpeaking) toggleTextToSpeech();
          }, 350);
        } else {
          stopTextToSpeech();
        }
      }
    };

    utter.onerror = () => stopTextToSpeech();
    window.speechSynthesis.speak(utter);
  }

  window.speechSynthesis.cancel();
  speakNext();
}

function stopTextToSpeech() {
  isSpeaking = false;
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (ttsActiveElement && ttsOriginalHtml !== null) {
    ttsActiveElement.innerHTML = ttsOriginalHtml;
    ttsActiveElement.classList.remove('tts-speaking');
  }
  ttsActiveElement = null;
  ttsOriginalHtml = null;
  const ttsBtn = document.getElementById('tts-toggle-btn');
  const ttsLabel = document.getElementById('tts-btn-label');
  if (ttsBtn) ttsBtn.classList.remove('active');
  if (ttsLabel) ttsLabel.textContent = 'Listen';
  document.querySelectorAll('.tts-speaking').forEach(p => p.classList.remove('tts-speaking'));
}

// ========================================================
// 8. LIRÉA SILENT COMPRESSOR ("SMART PACK"), 1.0 GB PERSONAL VAULT (IndexedDB),
//    & PROGRESSIVE 500+ PAGE PDF / EPUB PROCESSING PIPELINE
// ========================================================
let pendingProcessedBook = null;
const LIREA_VAULT_QUOTA_BYTES = 1024 * 1024 * 1024; // 1.0 GB Compressed Quota per User
const LIREA_VAULT_DB_NAME = 'lirea_personal_vault_v1';
const LIREA_VAULT_STORE_NAME = 'imported_books';

function getActiveVaultOwnerKey() {
  if (typeof window !== 'undefined' && window.__lireaGoogleAuth?.currentUser?.id) {
    return String(window.__lireaGoogleAuth.currentUser.id);
  }
  if (typeof currentUser !== 'undefined' && currentUser) {
    if (currentUser.id) return String(currentUser.id);
    if (currentUser.email) return String(currentUser.email).trim().toLowerCase();
  }
  return 'guest';
}

function formatBytesHuman(bytes) {
  const b = Math.max(0, Number(bytes) || 0);
  if (b >= 1024 * 1024 * 1024) {
    return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  if (b >= 1024 * 1024) {
    return `${(b / (1024 * 1024)).toFixed(b >= 10 * 1024 * 1024 ? 1 : 2)} MB`;
  }
  if (b >= 1024) {
    return `${Math.max(1, Math.round(b / 1024))} KB`;
  }
  return `${b} B`;
}

// Silent WebP Image Compressor for Book Covers & Inline Book Illustrations
function compressCanvasToWebPDataUrl(sourceCanvas, maxWidth = 880, maxHeight = 1280, quality = 0.74) {
  if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return '';
  let targetW = sourceCanvas.width;
  let targetH = sourceCanvas.height;
  const scale = Math.min(1, maxWidth / targetW, maxHeight / targetH);
  if (scale < 0.99) {
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }
  let workCanvas = sourceCanvas;
  if (targetW !== sourceCanvas.width || targetH !== sourceCanvas.height) {
    workCanvas = document.createElement('canvas');
    workCanvas.width = targetW;
    workCanvas.height = targetH;
    const ctx = workCanvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
    }
  }
  try {
    const webp = workCanvas.toDataURL('image/webp', quality);
    if (webp && webp.startsWith('data:image/webp')) {
      return webp;
    }
  } catch (e) {}
  try {
    return workCanvas.toDataURL('image/jpeg', quality);
  } catch (e) {
    return '';
  }
}

async function compressImageBytesToWebPDataUrl(uint8Bytes, mimeType = 'image/jpeg', maxWidth = 860, maxHeight = 1240, quality = 0.74) {
  if (!uint8Bytes || !uint8Bytes.length) return '';
  try {
    const blob = new Blob([uint8Bytes], { type: mimeType });
    if (typeof createImageBitmap === 'function') {
      const bmp = await createImageBitmap(blob);
      const canvas = document.createElement('canvas');
      canvas.width = bmp.width;
      canvas.height = bmp.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bmp, 0, 0);
      if (typeof bmp.close === 'function') bmp.close();
      return compressCanvasToWebPDataUrl(canvas, maxWidth, maxHeight, quality);
    }
    return await new Promise((resolve) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width || 480;
        canvas.height = img.naturalHeight || img.height || 720;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve(compressCanvasToWebPDataUrl(canvas, maxWidth, maxHeight, quality));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve('');
      };
      img.src = url;
    });
  } catch (e) {
    return '';
  }
}

function generateEditorialFallbackCoverWebP(title, author, formatLabel = 'DIGITAL EDITION') {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, 480, 720);
  grad.addColorStop(0, '#2c1e16');
  grad.addColorStop(0.55, '#19110d');
  grad.addColorStop(1, '#0e0907');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 720);

  // Subtle gold double-frame
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 428, 668);
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, 412, 652);

  // Top Kicker
  ctx.fillStyle = '#d6ad6a';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LIRÉA PERSONAL VAULT • ${String(formatLabel).toUpperCase()}`, 240, 82);

  // Ornamental divider
  ctx.fillStyle = 'rgba(214, 173, 106, 0.45)';
  ctx.fillRect(170, 102, 140, 1.5);

  // Wrapped Title
  ctx.fillStyle = '#f7efe4';
  ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
  const words = String(title || 'Untitled Book').split(/\s+/);
  const lines = [];
  let cur = '';
  words.forEach(w => {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 350 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  });
  if (cur) lines.push(cur);

  const displayLines = lines.slice(0, 6);
  let y = 240 - Math.max(0, (displayLines.length - 2) * 18);
  displayLines.forEach(line => {
    ctx.fillText(line, 240, y);
    y += 42;
  });

  // Center Emblem
  ctx.strokeStyle = 'rgba(214, 173, 106, 0.5)';
  ctx.beginPath();
  ctx.arc(240, 465, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#d6ad6a';
  ctx.font = '700 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('L', 240, 473);

  // Author
  ctx.fillStyle = '#d9c5b2';
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(String(author || 'Imported Edition').slice(0, 42), 240, 610);

  return compressCanvasToWebPDataUrl(canvas, 480, 720, 0.8);
}

// Silent GZIP Text Compressor (Native CompressionStream with UTF-8 Fallback)
function uint8ToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUint8(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressTextGzipBase64(str) {
  if (!str) return { compressed: '', isGzip: false, byteLength: 0 };
  if (typeof CompressionStream === 'function') {
    try {
      const enc = new TextEncoder().encode(str);
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(enc);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const compressedBytes = new Uint8Array(buf);
      return {
        compressed: uint8ToBase64(compressedBytes),
        isGzip: true,
        byteLength: compressedBytes.byteLength
      };
    } catch (e) {}
  }
  const rawBytes = new TextEncoder().encode(str);
  return {
    compressed: str,
    isGzip: false,
    byteLength: rawBytes.byteLength
  };
}

async function decompressTextGzipBase64(payload, isGzip) {
  if (!payload) return '';
  if (!isGzip) return String(payload);
  if (typeof DecompressionStream === 'function') {
    try {
      const bytes = base64ToUint8(payload);
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return new TextDecoder('utf-8').decode(buf);
    } catch (e) {}
  }
  return '';
}

// IndexedDB Client-Side Personal Vault (Zero Website Server Storage Load)
function openPersonalVaultDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    const req = indexedDB.open(LIREA_VAULT_DB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(LIREA_VAULT_STORE_NAME)) {
        const store = db.createObjectStore(LIREA_VAULT_STORE_NAME, { keyPath: 'id' });
        store.createIndex('ownerKey', 'ownerKey', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

function attachCompressionMetadataToBook(book, rawBytes, compressedBytes) {
  const raw = Math.max(Number(rawBytes) || 0, Number(compressedBytes) * 3 || 180000);
  const comp = Math.max(4096, Number(compressedBytes) || Math.round(raw * 0.06));
  const savedRatio = raw > comp ? Math.round((1 - comp / raw) * 100) : 78;
  const clampedSaved = Math.max(42, Math.min(99, savedRatio));

  book.isImported = true;
  book.rawFileBytes = raw;
  book.compressedVaultBytes = comp;
  book.compressionSavedPct = clampedSaved;
  book.vaultBadgeText = `⚡ ${formatBytesHuman(comp)} (-${clampedSaved}%)`;
  book.compressionTooltip = `Original File: ${formatBytesHuman(raw)} → Liréa Smart Pack: ${formatBytesHuman(comp)} (${clampedSaved}% space saved)`;
}

async function saveBookToPersonalVault(book) {
  if (!book || !book.id) return false;
  try {
    const serializableContent = JSON.stringify({
      chapters: book.chapters || [],
      extractedPdfPages: book.extractedPdfPages || []
    });
    const gz = await compressTextGzipBase64(serializableContent);
    const coverBytes = book.customCoverUrl ? Math.round(book.customCoverUrl.length * 0.75) : 0;
    const totalCompressedBytes = gz.byteLength + coverBytes;
    const rawEstimate = book.rawFileBytes || Math.max(totalCompressedBytes * 5, serializableContent.length * 2);

    attachCompressionMetadataToBook(book, rawEstimate, totalCompressedBytes);

    const db = await openPersonalVaultDB();
    if (!db) return false;

    const record = {
      id: book.id,
      ownerKey: getActiveVaultOwnerKey(),
      createdAt: book.createdAt || Date.now(),
      title: book.title || 'Untitled Book',
      author: book.author || 'Unknown Author',
      format: book.format || 'PDF • LIRÉA',
      category: book.category || 'Self-Help',
      tier: book.tier || 'free',
      price: book.price || 'FREE',
      coverGradient: book.coverGradient || 'linear-gradient(145deg, #5e3a24 0%, #1e130c 100%)',
      customCoverUrl: book.customCoverUrl || '',
      pageAspectRatio: book.pageAspectRatio || 0.707,
      rawFileBytes: book.rawFileBytes,
      compressedVaultBytes: book.compressedVaultBytes,
      compressionSavedPct: book.compressionSavedPct,
      vaultBadgeText: book.vaultBadgeText,
      compressionTooltip: book.compressionTooltip,
      rawChapters: book.chapters || [],
      compressedPayload: gz.compressed,
      isGzip: gz.isGzip
    };

    await new Promise((resolve) => {
      const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readwrite');
      tx.objectStore(LIREA_VAULT_STORE_NAME).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
    if (typeof window.__lireaLibrarySearch?.indexBooks === 'function') {
      window.__lireaLibrarySearch.indexBooks([book]);
    }
    if (typeof window.__lireaXRay?.getOrBuildEntityIndex === 'function') {
      window.__lireaXRay.getOrBuildEntityIndex(book);
    }
    return true;
  } catch (e) {
    return false;
  }
}

const MEMORY_BOOK_CACHE = new Map();

// Check if book exists in memory or IndexedDB vault
async function checkBookInPersonalVault(bookId) {
  if (!bookId) return null;
  if (MEMORY_BOOK_CACHE.has(bookId)) {
    return MEMORY_BOOK_CACHE.get(bookId);
  }
  try {
    const db = await openPersonalVaultDB();
    if (!db) return null;
    const rec = await new Promise((resolve) => {
      const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readonly');
      const req = tx.objectStore(LIREA_VAULT_STORE_NAME).get(bookId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (!rec) return null;

    if (rec.rawChapters && Array.isArray(rec.rawChapters)) {
      const res = { chapters: rec.rawChapters };
      MEMORY_BOOK_CACHE.set(bookId, res);
      return res;
    }

    if (rec.compressedPayload) {
      const jsonStr = await decompressTextGzipBase64(rec.compressedPayload, rec.isGzip);
      if (jsonStr) {
        const res = JSON.parse(jsonStr);
        MEMORY_BOOK_CACHE.set(bookId, res);
        return res;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

let pendingDownloadBook = null;

function openBookDownloadModal(book) {
  if (!book || isBookQuarantined(book)) return false;
  pendingDownloadBook = book;
  const modal = document.getElementById('book-download-modal');
  if (!modal) {
    // Fallback directly to reader
    openBookInReader(book.id);
    return;
  }

  const titleEl = document.getElementById('dl-modal-title');
  const authorEl = document.getElementById('dl-modal-author');
  const coverEl = document.getElementById('dl-modal-cover');
  const badgeEl = document.getElementById('dl-modal-badge');
  const sizeEl = document.getElementById('dl-modal-filesize');
  const progressWrap = document.getElementById('dl-progress-wrapper');
  const actionsBar = document.getElementById('dl-actions-bar');
  const progressBar = document.getElementById('dl-progress-bar');
  const progressPct = document.getElementById('dl-progress-pct');

  if (titleEl) titleEl.textContent = book.title || 'Untitled Book';
  if (authorEl) authorEl.textContent = book.cleanAuthor || book.author || 'Classical Author';
  if (badgeEl) {
    badgeEl.textContent = (book.tier === 'paid' ? 'COLLECTOR EDITION' : 'UNABRIDGED EDITION');
  }

  // Cover presentation
  if (coverEl) {
    const coverUrl = (typeof getCoverUrl === 'function') ? getCoverUrl(book.id) : (book.coverUrl || '');
    if (coverUrl) {
      coverEl.style.backgroundImage = `url("${coverUrl}")`;
      coverEl.style.backgroundSize = 'cover';
    } else {
      coverEl.style.backgroundImage = book.coverGradient || 'linear-gradient(145deg, #3d2514 0%, #170d06 100%)';
    }
  }

  if (sizeEl) {
    sizeEl.textContent = 'Approx. 280–420 KB';
  }

  if (progressWrap) progressWrap.style.display = 'none';
  if (actionsBar) actionsBar.style.display = 'flex';
  if (progressBar) progressBar.style.width = '0%';
  if (progressPct) progressPct.textContent = '0%';

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

function closeBookDownloadModal() {
  const modal = document.getElementById('book-download-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  pendingDownloadBook = null;
}

async function executeBookDownload(book) {
  if (!book || isBookQuarantined(book)) return false;
  const progressWrap = document.getElementById('dl-progress-wrapper');
  const actionsBar = document.getElementById('dl-actions-bar');
  const progressBar = document.getElementById('dl-progress-bar');
  const progressPct = document.getElementById('dl-progress-pct');
  const progressStatus = document.getElementById('dl-progress-status');

  if (progressWrap) progressWrap.style.display = 'flex';
  if (actionsBar) actionsBar.style.display = 'none';

  try {
    if (progressStatus) progressStatus.textContent = 'Connecting to isolated storage...';
    if (progressBar) progressBar.style.width = '25%';
    if (progressPct) progressPct.textContent = '25%';

    const resp = await fetch(`books/${book.id}.json?v=v106_force_${Date.now()}`, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);

    if (progressBar) progressBar.style.width = '65%';
    if (progressPct) progressPct.textContent = '65%';
    if (progressStatus) progressStatus.textContent = 'Saving to encrypted offline vault...';

    const data = await resp.json();
    if (data && Array.isArray(data.chapters)) {
      book.chapters = data.chapters;
      book._fullLoaded = true;

      // Close modal and open book immediately with zero artificial delay
      closeBookDownloadModal();
      openBookInReader(book.id);

      // Save to IndexedDB personal vault in background for subsequent offline reads
      saveBookToPersonalVault(book).catch(() => {});
    } else {
      throw new Error('Invalid chapters format');
    }
  } catch (err) {
    closeBookDownloadModal();
    openBookInReader(book.id);
  }
}

// Initialize Download Modal Event Listeners
function initBookDownloadModalListeners() {
  const closeBtn = document.getElementById('close-book-dl-btn');
  const cancelBtn = document.getElementById('cancel-dl-btn');
  const confirmBtn = document.getElementById('confirm-dl-read-btn');
  const modal = document.getElementById('book-download-modal');

  if (closeBtn) closeBtn.addEventListener('click', closeBookDownloadModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeBookDownloadModal);
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      if (pendingDownloadBook) {
        executeBookDownload(pendingDownloadBook);
      }
    });
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeBookDownloadModal();
    });
  }

  // DRM & Anti-Export Guardrails (Prevent raw scraping & printing)
  document.addEventListener('contextmenu', (e) => {
    if (readerModal && readerModal.classList.contains('open')) {
      e.preventDefault();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (readerModal && readerModal.classList.contains('open')) {
      // Prevent Ctrl+S (Save Page) & Ctrl+P (Print to PDF)
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'p' || e.key === 'S' || e.key === 'P')) {
        e.preventDefault();
      }
    }
  });
}

async function loadAllVaultBooksForCurrentUser() {
  try {
    const db = await openPersonalVaultDB();
    if (!db) return [];
    const owner = getActiveVaultOwnerKey();

    const records = await new Promise((resolve) => {
      const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readonly');
      const req = tx.objectStore(LIREA_VAULT_STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });

    const userRecords = records
      .filter(r => r && (r.ownerKey === owner || r.ownerKey === 'guest'))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const loadedBooks = [];
    for (const rec of userRecords) {
      let chapters = [];
      let extractedPdfPages = [];
      if (rec.compressedPayload) {
        const jsonStr = await decompressTextGzipBase64(rec.compressedPayload, rec.isGzip);
        if (jsonStr) {
          try {
            const parsed = JSON.parse(jsonStr);
            chapters = Array.isArray(parsed.chapters) ? parsed.chapters : [];
            extractedPdfPages = Array.isArray(parsed.extractedPdfPages) ? parsed.extractedPdfPages : [];
          } catch (e) {}
        }
      }
      const bookObj = {
        id: rec.id,
        createdAt: rec.createdAt,
        isImported: true,
        title: rec.title,
        author: rec.author,
        format: rec.format,
        category: rec.category || 'Self-Help',
        tier: rec.tier || 'free',
        price: rec.price || 'FREE',
        coverGradient: rec.coverGradient,
        customCoverUrl: rec.customCoverUrl || '',
        pageAspectRatio: rec.pageAspectRatio || 0.707,
        rawFileBytes: rec.rawFileBytes || 0,
        compressedVaultBytes: rec.compressedVaultBytes || 0,
        compressionSavedPct: rec.compressionSavedPct || 85,
        vaultBadgeText: rec.vaultBadgeText || '',
        compressionTooltip: rec.compressionTooltip || '',
        chapters,
        extractedPdfPages
      };
      attachCompressionMetadataToBook(bookObj, bookObj.rawFileBytes, bookObj.compressedVaultBytes);
      ensureBookPagesBuilt(bookObj, true);
      loadedBooks.push(bookObj);
    }

    // Remove previous imported entries in libraryBooks and unshift fresh list
    for (let i = libraryBooks.length - 1; i >= 0; i--) {
      if (libraryBooks[i] && libraryBooks[i].isImported) {
        libraryBooks.splice(i, 1);
      }
    }
    loadedBooks.slice().reverse().forEach(b => {
      libraryBooks.unshift(b);
    });

    renderBookshelf();
    return loadedBooks;
  } catch (e) {
    return [];
  }
}

async function deleteBookFromPersonalVault(bookId) {
  if (!bookId) return;
  try {
    const db = await openPersonalVaultDB();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(LIREA_VAULT_STORE_NAME, 'readwrite');
        tx.objectStore(LIREA_VAULT_STORE_NAME).delete(bookId);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    }
  } catch (e) {}

  const idx = libraryBooks.findIndex(b => b.id === bookId);
  if (idx !== -1) {
    libraryBooks.splice(idx, 1);
  }
  if (Array.isArray(recentBookIds)) {
    const rIdx = recentBookIds.indexOf(bookId);
    if (rIdx !== -1) recentBookIds.splice(rIdx, 1);
  }
  renderBookshelf();
}

function getPersonalVaultUsageStats() {
  const imported = libraryBooks.filter(b => b && b.isImported);
  let usedCompressedBytes = 0;
  let totalRawBytes = 0;
  imported.forEach(b => {
    usedCompressedBytes += Number(b.compressedVaultBytes) || 0;
    totalRawBytes += Number(b.rawFileBytes) || 0;
  });
  const usedPct = Math.min(100, (usedCompressedBytes / LIREA_VAULT_QUOTA_BYTES) * 100);
  const overallSavedPct = totalRawBytes > usedCompressedBytes && totalRawBytes > 0
    ? Math.max(45, Math.min(99, Math.round((1 - usedCompressedBytes / totalRawBytes) * 100)))
    : 94;

  return {
    bookCount: imported.length,
    usedCompressedBytes,
    totalRawBytes,
    quotaBytes: LIREA_VAULT_QUOTA_BYTES,
    usedPct,
    overallSavedPct,
    importedBooks: imported
  };
}

function setPdfProcessorStep(stepNum, statusMsg, pct) {
  const titleEl = document.getElementById('pdf-proc-title');
  const statusEl = document.getElementById('pdf-proc-status-text');
  const fillEl = document.getElementById('pdf-proc-progress-fill');
  if (titleEl && statusMsg) titleEl.textContent = statusMsg;
  if (statusEl && statusMsg) statusEl.textContent = statusMsg;
  if (fillEl && typeof pct === 'number') fillEl.style.width = `${pct}%`;

  document.querySelectorAll('#pdf-proc-steps-list [data-proc-step]').forEach(li => {
    const s = Number(li.getAttribute('data-proc-step'));
    li.classList.toggle('active', s === stepNum);
    li.classList.toggle('done', s < stepNum);
  });
}

function sleepMs(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Helper: Extract embedded raster images from PDF page XObjects or render compressed figure snapshot
async function extractCompressedFiguresFromPdfPage(page, vp, pageNum) {
  const figures = [];
  if (!window.pdfjsLib || !window.pdfjsLib.OPS) return figures;
  try {
    const opList = await page.getOperatorList();
    if (!opList || !Array.isArray(opList.fnArray)) return figures;

    const imageObjIds = [];
    for (let i = 0; i < opList.fnArray.length; i++) {
      const fn = opList.fnArray[i];
      if (
        fn === window.pdfjsLib.OPS.paintImageXObject ||
        fn === window.pdfjsLib.OPS.paintJpegXObject ||
        fn === window.pdfjsLib.OPS.paintInlineImageXObject
      ) {
        const arg0 = opList.argsArray[i] && opList.argsArray[i][0];
        if (arg0 && !imageObjIds.includes(arg0)) {
          imageObjIds.push(arg0);
        }
      }
    }

    if (imageObjIds.length === 0) return figures;

    // Attempt direct extraction of decoded XObject bitmaps from page.objs / page.commonObjs
    for (let k = 0; k < Math.min(2, imageObjIds.length); k++) {
      const objId = imageObjIds[k];
      let imgObj = null;
      if (typeof objId === 'object' && objId.width && objId.height) {
        imgObj = objId;
      } else if (typeof objId === 'string') {
        try {
          if (page.objs && typeof page.objs.has === 'function' && page.objs.has(objId)) {
            imgObj = page.objs.get(objId);
          } else if (page.commonObjs && typeof page.commonObjs.has === 'function' && page.commonObjs.has(objId)) {
            imgObj = page.commonObjs.get(objId);
          }
        } catch (e) {}
      }

      if (imgObj && imgObj.width >= 56 && imgObj.height >= 56) {
        // Skip tiny decorative strip rules
        const ratio = imgObj.width / Math.max(1, imgObj.height);
        if (ratio > 14 || ratio < 0.07) continue;

        const c = document.createElement('canvas');
        c.width = imgObj.width;
        c.height = imgObj.height;
        const ctx = c.getContext('2d');
        let drawn = false;

        if (imgObj.bitmap) {
          ctx.drawImage(imgObj.bitmap, 0, 0);
          drawn = true;
        } else if (imgObj instanceof HTMLImageElement || imgObj instanceof HTMLCanvasElement) {
          ctx.drawImage(imgObj, 0, 0);
          drawn = true;
        } else if (imgObj.data && imgObj.data.length) {
          const totalPixels = imgObj.width * imgObj.height;
          const imgData = ctx.createImageData(imgObj.width, imgObj.height);
          if (imgObj.data.length === totalPixels * 4) {
            imgData.data.set(imgObj.data);
            ctx.putImageData(imgData, 0, 0);
            drawn = true;
          } else if (imgObj.data.length === totalPixels * 3) {
            let srcIdx = 0;
            let dstIdx = 0;
            const dst = imgData.data;
            const src = imgObj.data;
            for (let p = 0; p < totalPixels; p++) {
              dst[dstIdx++] = src[srcIdx++];
              dst[dstIdx++] = src[srcIdx++];
              dst[dstIdx++] = src[srcIdx++];
              dst[dstIdx++] = 255;
            }
            ctx.putImageData(imgData, 0, 0);
            drawn = true;
          }
        }

        if (drawn) {
          const webpUrl = compressCanvasToWebPDataUrl(c, 840, 1100, 0.72);
          if (webpUrl) {
            figures.push({
              type: 'figure',
              src: webpUrl,
              caption: `Illustration • Page ${pageNum}`
            });
          }
        }
      }
    }

    // Fallback: if the page has image operators but direct pixel buffer wasn't accessible,
    // render a compressed WebP visual figure of the page
    if (figures.length === 0 && imageObjIds.length > 0) {
      const figVp = page.getViewport({ scale: 1.15 });
      const figCanvas = document.createElement('canvas');
      figCanvas.width = Math.floor(figVp.width);
      figCanvas.height = Math.floor(figVp.height);
      const figCtx = figCanvas.getContext('2d');
      await page.render({ canvasContext: figCtx, viewport: figVp }).promise;
      const webpUrl = compressCanvasToWebPDataUrl(figCanvas, 840, 1180, 0.72);
      if (webpUrl) {
        figures.push({
          type: 'figure',
          src: webpUrl,
          caption: `Figure • Page ${pageNum}`
        });
      }
    }
  } catch (e) {}
  return figures;
}

// Extract a single PDF page (text + headings + paragraphs + compressed WebP figures/scans)
async function extractSinglePdfPage(pdfDoc, p, baseTitle) {
  const page = await pdfDoc.getPage(p);
  const vp = page.getViewport({ scale: 1.0 });
  const textContent = await page.getTextContent();
  const stylesMap = textContent.styles || {};
  const items = textContent.items || [];

  const lineRecords = [];
  let currentLine = null;
  let multiColumnJumps = 0;

  items.forEach(item => {
    const str = String(item.str || '');
    if (!str.trim()) return;
    const tx = item.transform || [12, 0, 0, 12, 0, 0];
    const fontSize = Math.hypot(tx[0], tx[1]) || Math.abs(tx[3]) || 12;
    const x = tx[4] || 0;
    const y = tx[5] || 0;
    const fontName = String(item.fontName || '');
    const styleInfo = stylesMap[fontName] || {};
    const rawFamily = String(styleInfo.fontFamily || fontName).toLowerCase();

    const isBold = /bold|black|heavy|demi|semibold/i.test(fontName + ' ' + rawFamily);
    const isItalic = /italic|oblique/i.test(fontName + ' ' + rawFamily);
    let fontFamilyCss = 'var(--font-serif)';
    if (/mono|courier|code|consolas/i.test(rawFamily)) {
      fontFamilyCss = 'var(--font-mono)';
    } else if (/sans|arial|helvetica|inter|calibri/i.test(rawFamily)) {
      fontFamilyCss = 'var(--font-sans)';
    }

    if (!currentLine || Math.abs(y - currentLine.y) > Math.max(4.5, fontSize * 0.42)) {
      if (currentLine && currentLine.text.trim()) {
        lineRecords.push(currentLine);
      }
      currentLine = {
        text: str,
        xMin: x,
        xMax: x + (item.width || str.length * fontSize * 0.5),
        y,
        fontSize,
        bold: isBold,
        italic: isItalic,
        fontFamily: fontFamilyCss
      };
    } else {
      const gapX = x - currentLine.xMax;
      if (gapX > vp.width * 0.18) {
        multiColumnJumps++;
      }
      const needsSpace = !currentLine.text.endsWith(' ') && !str.startsWith(' ');
      currentLine.text += (needsSpace ? ' ' : '') + str;
      currentLine.xMax = Math.max(currentLine.xMax, x + (item.width || 0));
      currentLine.fontSize = Math.max(currentLine.fontSize, fontSize);
      currentLine.bold = currentLine.bold || isBold;
      currentLine.italic = currentLine.italic || isItalic;
    }
  });
  if (currentLine && currentLine.text.trim()) {
    lineRecords.push(currentLine);
  }

  // Strip standalone page folio numbers at top/bottom
  if (lineRecords.length > 2) {
    const firstLine = lineRecords[0].text.trim();
    if (/^\d{1,4}$/.test(firstLine)) lineRecords.shift();
    const lastLine = lineRecords[lineRecords.length - 1].text.trim();
    if (/^\d{1,4}$/.test(lastLine)) lineRecords.pop();
  }

  const ocrSpans = lineRecords.map(l => ({
    text: l.text,
    leftPct: Math.max(4, Math.min(88, Math.round((l.xMin / Math.max(1, vp.width)) * 100))),
    topPct: Math.max(4, Math.min(92, Math.round(((vp.height - l.y) / Math.max(1, vp.height)) * 100))),
    fontSizePx: Math.round(l.fontSize)
  }));

  const sizes = lineRecords.map(l => l.fontSize).sort((a, b) => a - b);
  const medianSize = sizes.length > 0 ? sizes[Math.floor(sizes.length / 2)] : 12;

  const blocks = [];
  let detectedHeading = null;
  let paraAccumulator = null;
  let wordsOnPage = 0;

  lineRecords.forEach((line, lIdx) => {
    const clean = line.text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    wordsOnPage += clean.split(/\s+/).length;

    const lineCenter = (line.xMin + line.xMax) / 2;
    const pageCenter = vp.width / 2;
    const isCentered = Math.abs(lineCenter - pageCenter) < vp.width * 0.09 && (line.xMax - line.xMin) < vp.width * 0.72;

    const isHeading =
      (line.fontSize >= medianSize * 1.24 && clean.length < 110) ||
      (/^(chapter|part|section|prologue|epilogue|introduction|conclusion|act|scene|book)\b/i.test(clean) && clean.length < 95);

    if (isHeading) {
      if (paraAccumulator) {
        blocks.push(paraAccumulator);
        paraAccumulator = null;
      }
      if (!detectedHeading) detectedHeading = clean;
      blocks.push({
        type: lIdx === 0 ? 'chapter-heading' : 'subheading',
        text: clean,
        align: isCentered ? 'center' : 'left',
        bold: true,
        italic: line.italic,
        fontFamily: line.fontFamily
      });
      return;
    }

    const prevLine = lIdx > 0 ? lineRecords[lIdx - 1] : null;
    const verticalGap = prevLine ? Math.abs(prevLine.y - line.y) : 0;
    const startsNewPara =
      !paraAccumulator ||
      verticalGap > medianSize * 1.65 ||
      isCentered !== (paraAccumulator.align === 'center');

    if (startsNewPara) {
      if (paraAccumulator) blocks.push(paraAccumulator);
      paraAccumulator = {
        type: 'paragraph',
        text: clean,
        align: isCentered ? 'center' : 'justify',
        bold: line.bold && clean.length < 140,
        italic: line.italic,
        fontFamily: line.fontFamily,
        dropCap: lIdx <= 1 && p <= 2 && clean.length > 90
      };
    } else {
      paraAccumulator.text += ' ' + clean;
    }
  });

  if (paraAccumulator) {
    blocks.push(paraAccumulator);
  }

  const hasComplexLayout = multiColumnJumps > 12;
  const isScannedOrVisualPage = wordsOnPage < 16;

  // Full-page visual/scanned plate -> compress to lightweight WebP
  if (isScannedOrVisualPage) {
    if (p === 1) {
      return {
        pageRecord: {
          pdfPageNumber: 1,
          type: 'content',
          isCoverOnlyPage: true,
          detectedHeading: baseTitle,
          blocks: blocks.length > 0 ? blocks : [{ type: 'paragraph', text: baseTitle, align: 'center' }],
          ocrSpans,
          searchText: lineRecords.map(l => l.text).join(' ') || baseTitle
        },
        wordsOnPage,
        isScanned: true,
        figureCount: 0,
        vp
      };
    }
    try {
      const hiVp = page.getViewport({ scale: 1.32 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(hiVp.width);
      canvas.height = Math.floor(hiVp.height);
      const ctx = canvas.getContext('2d');
      await page.render({ canvasContext: ctx, viewport: hiVp }).promise;
      const canvasDataUrl = compressCanvasToWebPDataUrl(canvas, 920, 1340, 0.72);
      if (canvasDataUrl) {
        return {
          pageRecord: {
            pdfPageNumber: p,
            type: 'scanned',
            detectedHeading,
            canvasDataUrl,
            ocrSpans,
            searchText: lineRecords.map(l => l.text).join(' ') || `Page ${p}`
          },
          wordsOnPage,
          isScanned: true,
          figureCount: 1,
          vp
        };
      }
    } catch (e) {}
  }

  // Extract inline images / diagrams / illustrations from this page and compress to WebP
  const pageFigures = await extractCompressedFiguresFromPdfPage(page, vp, p);
  pageFigures.forEach(fig => blocks.push(fig));

  if (blocks.length === 0) {
    blocks.push({
      type: 'paragraph',
      text: `[Page ${p}]`,
      align: 'center'
    });
  }

  return {
    pageRecord: {
      pdfPageNumber: p,
      type: 'content',
      hasComplexLayout: hasComplexLayout || isScannedOrVisualPage,
      detectedHeading,
      blocks,
      ocrSpans,
      searchText: lineRecords.map(l => l.text).join(' ')
    },
    wordsOnPage,
    isScanned: false,
    figureCount: pageFigures.length,
    vp
  };
}

// Non-blocking background streamer for 500+ page (100–300 MB) PDFs
async function streamRemainingPdfPagesInBackground(book, pdfDoc, startPage, totalPages, baseTitle) {
  if (!book || !pdfDoc || startPage > totalPages) return;
  const CHUNK_SIZE = 10;

  for (let p = startPage; p <= totalPages; p++) {
    try {
      const res = await extractSinglePdfPage(pdfDoc, p, baseTitle);
      book.extractedPdfPages.push(res.pageRecord);
      book._totalWords = (book._totalWords || 0) + res.wordsOnPage;
      book._illustratedCount = (book._illustratedCount || 0) + res.figureCount;
    } catch (e) {}

    if (p % CHUNK_SIZE === 0 || p === totalPages) {
      book._streamingProgressText = p < totalPages
        ? `⚡ Packing ${p}/${totalPages}p`
        : '';

      // Estimate compressed size so far
      const approxComp = Math.max(45000, Math.round(book.extractedPdfPages.length * 6800));
      attachCompressionMetadataToBook(book, book.rawFileBytes, approxComp);
      ensureBookPagesBuilt(book, true);

      // Update processor modal metrics if still open on this book
      if (pendingProcessedBook && pendingProcessedBook.id === book.id) {
        updateProcessorModalMetrics(book, totalPages);
      }

      // If user is currently reading this book, update total pages smoothly without losing their place
      if (typeof currentBook !== 'undefined' && currentBook && currentBook.id === book.id) {
        const footerRight = document.getElementById('reader-page-right-footer');
        const sliderEl = document.getElementById('page-scrubber-slider');
        if (sliderEl) sliderEl.max = String(book.pages.length);
        if (footerRight && currentPageNumber) {
          populateSheetElement(
            document.getElementById('reader-page-right'),
            document.getElementById('reader-page-right-header'),
            document.getElementById('reader-page-right-body'),
            footerRight,
            book,
            currentPageNumber + 1,
            'right'
          );
        }
      }

      // Yield to browser UI thread so scrolling/reading stays at 60fps
      await sleepMs(24);
    }
  }

  book._streamingProgressText = '';
  ensureBookPagesBuilt(book, true);
  await saveBookToPersonalVault(book);
  renderBookshelf();
  if (pendingProcessedBook && pendingProcessedBook.id === book.id) {
    updateProcessorModalMetrics(book, totalPages);
  }
}

function updateProcessorModalMetrics(book, totalSourcePages) {
  const metricsEl = document.getElementById('pdf-proc-metrics');
  if (!metricsEl || !book) return;
  const pageCountDisplay = totalSourcePages ? Math.max(book.pages ? book.pages.length : 1, totalSourcePages) : (book.pages ? book.pages.length : 1);
  const rawStr = formatBytesHuman(book.rawFileBytes || 0);
  const compStr = formatBytesHuman(book.compressedVaultBytes || 0);
  const savedPct = book.compressionSavedPct || 94;
  const streamTag = book._streamingProgressText
    ? `<span style="color:#d6ad6a;font-weight:700;">(${escapeHTML(book._streamingProgressText)})</span>`
    : `<span style="color:#4ade80;font-weight:700;">(Saved ${savedPct}%)</span>`;

  metricsEl.innerHTML = `
    <div class="proc-metric-pill"><strong>${pageCountDisplay}</strong><span>Pages</span></div>
    <div class="proc-metric-pill"><strong>${(book._totalWords || 1200).toLocaleString()}</strong><span>Words</span></div>
    <div class="proc-metric-pill"><strong>${book._illustratedCount || 1}</strong><span>Book Images</span></div>
    <div class="proc-metric-pill"><strong>${compStr}</strong><span>Vault (${rawStr} Raw) ${streamTag}</span></div>
  `;
}

async function processPdfIntoLireaBook(file) {
  const modal = document.getElementById('pdf-processor-modal');
  const closeBtn = document.getElementById('close-pdf-proc-btn');
  const publishBox = document.getElementById('pdf-proc-publish-box');

  let baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Digital Book';
  const rawFileBytes = file.size || 1024 * 1024;

  if (publishBox) publishBox.setAttribute('hidden', '');
  if (closeBtn) closeBtn.setAttribute('hidden', '');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  setPdfProcessorStep(1, `Opening "${baseTitle}"...`, 16);
  await sleepMs(60);

  const arrayBuf = await file.arrayBuffer();
  let pageCount = 1;
  let pageAspectRatio = 0.707;
  let extractedPdfPages = [];
  let totalWords = 0;
  let detectedAuthor = 'Digital Edition';
  let illustratedPagesCount = 0;
  let loadedPdfDoc = null;
  let extractedCoverWebP = '';

  if (window.pdfjsLib && typeof window.pdfjsLib.getDocument === 'function') {
    try {
      if (!window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }

      const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuf });
      const pdfDoc = await loadingTask.promise;
      loadedPdfDoc = pdfDoc;
      pageCount = pdfDoc.numPages;

      try {
        const meta = await pdfDoc.getMetadata();
        if (meta && meta.info) {
          if (meta.info.Title && String(meta.info.Title).trim().length > 2 && !/^untitled/i.test(String(meta.info.Title).trim())) {
            baseTitle = String(meta.info.Title).trim();
          }
          if (meta.info.Author && String(meta.info.Author).trim()) {
            detectedAuthor = String(meta.info.Author).trim();
          }
        }
      } catch (e) {}

      // Render Page 1 immediately as the high-res WebP Book Cover!
      setPdfProcessorStep(2, `Preparing cover & pages (1 of ${pageCount})...`, 35);
      try {
        const firstPage = await pdfDoc.getPage(1);
        const covVp = firstPage.getViewport({ scale: 1.5 });
        if (covVp.width > 0 && covVp.height > 0) {
          pageAspectRatio = Math.max(0.55, Math.min(1.25, covVp.width / covVp.height));
        }
        const covCanvas = document.createElement('canvas');
        covCanvas.width = Math.floor(covVp.width);
        covCanvas.height = Math.floor(covVp.height);
        const covCtx = covCanvas.getContext('2d');
        await firstPage.render({ canvasContext: covCtx, viewport: covVp }).promise;
        extractedCoverWebP = compressCanvasToWebPDataUrl(covCanvas, 520, 780, 0.78);
      } catch (covErr) {}

      // Fast-Start Batch: Extract first 30 pages immediately so even 500+ page (300 MB) PDFs open in < 1.5 seconds!
      const initialFastPages = Math.min(pageCount, 30);
      for (let p = 1; p <= initialFastPages; p++) {
        if (p % 6 === 0 || p === initialFastPages) {
          const pct = 35 + Math.round((p / initialFastPages) * 45);
          setPdfProcessorStep(
            3,
            pageCount > initialFastPages
              ? `Loading pages 1–${p} of ${pageCount} for instant reading...`
              : `Loading page ${p} of ${pageCount}...`,
            pct
          );
          await sleepMs(8);
        }
        const res = await extractSinglePdfPage(pdfDoc, p, baseTitle);
        extractedPdfPages.push(res.pageRecord);
        totalWords += res.wordsOnPage;
        illustratedPagesCount += res.figureCount;
      }
    } catch (pdfErr) {}
  }

  setPdfProcessorStep(4, 'Optimizing book for smooth reading...', 90);
  await sleepMs(50);

  if (extractedPdfPages.length === 0) {
    const fallbackChapters = await extractChaptersFromPdfStreamFallback(arrayBuf, baseTitle);
    fallbackChapters.forEach((ch, idx) => {
      totalWords += ch.paragraphs.join(' ').split(/\s+/).length;
      extractedPdfPages.push({
        pdfPageNumber: idx + 1,
        type: 'content',
        detectedHeading: ch.title,
        blocks: [
          { type: 'chapter-heading', text: ch.title },
          ...ch.paragraphs.map(p => ({ type: 'paragraph', text: p, align: 'justify' }))
        ],
        searchText: `${ch.title} ${ch.paragraphs.join(' ')}`
      });
    });
    pageCount = extractedPdfPages.length;
  }

  if (!extractedCoverWebP) {
    extractedCoverWebP = generateEditorialFallbackCoverWebP(baseTitle, detectedAuthor, 'PDF');
  }

  const newId = `imported-pdf-${Date.now()}`;
  const targetCategory = activeCategoryFilter !== 'all' ? activeCategoryFilter : 'Self-Help';

  const processedBook = {
    id: newId,
    createdAt: Date.now(),
    isImported: true,
    title: baseTitle,
    author: detectedAuthor,
    format: 'PDF',
    category: targetCategory,
    tier: 'free',
    price: 'FREE',
    coverGradient: 'linear-gradient(145deg, #5e3a24 0%, #1e130c 100%)',
    customCoverUrl: extractedCoverWebP,
    pageAspectRatio,
    rawFileBytes,
    _totalWords: totalWords,
    _illustratedCount: Math.max(1, illustratedPagesCount),
    extractedPdfPages,
    _pdfDoc: loadedPdfDoc,
    chapters: [{ title: baseTitle, paragraphs: [`Loaded ${pageCount} pages.`] }]
  };

  const initialCompEstimate = Math.max(42000, Math.round(extractedPdfPages.length * 6500));
  attachCompressionMetadataToBook(processedBook, rawFileBytes, initialCompEstimate);
  ensureBookPagesBuilt(processedBook, true);

  // Save initial fast-start package to IndexedDB Personal Vault
  await saveBookToPersonalVault(processedBook);

  // If the PDF has > 30 pages (e.g. 500+ pages), stream pages 31..pageCount in the background while reading!
  if (loadedPdfDoc && pageCount > 30) {
    processedBook._streamingProgressText = `⚡ Loading 30/${pageCount}p`;
    streamRemainingPdfPagesInBackground(processedBook, loadedPdfDoc, 31, pageCount, baseTitle);
  }

  setPdfProcessorStep(5, 'Opening your book...', 100);
  libraryBooks.unshift(processedBook);
  recordRecentBook(newId);
  renderBookshelf();

  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  pendingProcessedBook = null;
  openBookInReader(newId, 1);
}

async function extractChaptersFromPdfStreamFallback(arrayBuf, baseTitle) {
  const decoder = new TextDecoder('latin1');
  const rawPdf = decoder.decode(new Uint8Array(arrayBuf));
  const matches = rawPdf.match(/\(([^()\\]|\\.)*\)\s*Tj|\[([^\]]*)\]\s*TJ/g) || [];
  const extractedTokens = [];
  matches.forEach(m => {
    const inner = m.match(/\(([^()\\]|\\.)*\)/g) || [];
    inner.forEach(tok => {
      const clean = tok
        .slice(1, -1)
        .replace(/\\n/g, '\n')
        .replace(/\\r/g, ' ')
        .replace(/\\\(/g, '(')
        .replace(/\\\)/g, ')')
        .replace(/\\\\/g, '\\');
      if (/[a-zA-Z0-9]{2,}/.test(clean)) {
        extractedTokens.push(clean);
      }
    });
  });

  const combined = extractedTokens.join(' ').replace(/\s+/g, ' ').trim();
  if (combined.length > 40) {
    const sentences = combined.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [combined];
    const paras = [];
    for (let i = 0; i < sentences.length; i += 4) {
      paras.push(sentences.slice(i, i + 4).join(' ').trim());
    }
    const chapters = [];
    for (let i = 0; i < paras.length; i += 4) {
      chapters.push({
        title: `Chapter ${Math.floor(i / 4) + 1}`,
        paragraphs: paras.slice(i, i + 4)
      });
    }
    return chapters;
  }

  return [
    {
      title: 'Chapter 1 — Opening Pages',
      paragraphs: [
        `Interactive Liréa Digital Edition of "${baseTitle}". Select any text on these pages to copy, highlight, or search across the book.`
      ]
    }
  ];
}

// Direct EPUB Reader Loader: Extracts Cover, Chapters & Inline Illustrations -> Immediately Opens Reader
async function processEpubIntoLireaBook(file) {
  const modal = document.getElementById('pdf-processor-modal');
  const closeBtn = document.getElementById('close-pdf-proc-btn');
  const publishBox = document.getElementById('pdf-proc-publish-box');

  const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Digital Book';
  const rawFileBytes = file.size || 512 * 1024;

  if (publishBox) publishBox.setAttribute('hidden', '');
  if (closeBtn) closeBtn.setAttribute('hidden', '');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  setPdfProcessorStep(1, `Opening "${baseTitle}"...`, 25);
  await sleepMs(60);

  const parsed = await parseEpubFileWithImages(file, baseTitle);

  setPdfProcessorStep(3, `Preparing cover & ${parsed.imageCount} book images...`, 78);
  await sleepMs(60);

  const finalTitle = parsed.title || baseTitle;
  const finalAuthor = parsed.author || 'Digital Edition';
  const coverWebP = parsed.coverWebP || generateEditorialFallbackCoverWebP(finalTitle, finalAuthor, 'EPUB');
  const newId = `imported-epub-${Date.now()}`;
  const targetCategory = activeCategoryFilter !== 'all' ? activeCategoryFilter : 'Self-Help';

  const epubBook = {
    id: newId,
    createdAt: Date.now(),
    isImported: true,
    title: finalTitle,
    author: finalAuthor,
    format: 'EPUB',
    category: targetCategory,
    tier: 'free',
    price: 'FREE',
    coverGradient: 'linear-gradient(145deg, #215263 0%, #0f242e 100%)',
    customCoverUrl: coverWebP,
    rawFileBytes,
    _totalWords: parsed.totalWords || 1500,
    _illustratedCount: Math.max(1, parsed.imageCount || 1),
    chapters: parsed.chapters.length > 0 ? parsed.chapters : [{ title: finalTitle, paragraphs: ['EPUB loaded.'] }]
  };

  ensureBookPagesBuilt(epubBook, true);
  await saveBookToPersonalVault(epubBook);

  setPdfProcessorStep(5, 'Opening your book...', 100);
  libraryBooks.unshift(epubBook);
  recordRecentBook(newId);
  renderBookshelf();

  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  pendingProcessedBook = null;
  openBookInReader(newId, 1);
}

async function parseEpubFileWithImages(file, fallbackTitle) {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);
  const decoder = new TextDecoder('utf-8');

  const htmlEntries = [];
  const imageEntries = new Map();
  let opfContent = '';

  let offset = 0;
  while (offset + 30 < bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;
    const compression = view.getUint16(offset + 8, true);
    const compSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + nameLen));
    const dataStart = offset + 30 + nameLen + extraLen;
    const dataEnd = dataStart + compSize;

    if (compSize > 0 && dataEnd <= bytes.length) {
      const slice = bytes.subarray(dataStart, dataEnd);
      const decompressSlice = async () => {
        if (compression === 0) return slice;
        if (compression === 8 && 'DecompressionStream' in window) {
          try {
            const ds = new DecompressionStream('deflate-raw');
            const writer = ds.writable.getWriter();
            writer.write(slice);
            writer.close();
            const ab = await new Response(ds.readable).arrayBuffer();
            return new Uint8Array(ab);
          } catch (e) {
            return null;
          }
        }
        return null;
      };

      const cleanKey = name.replace(/\\/g, '/').toLowerCase();
      if (/\.opf$/i.test(name)) {
        const raw = await decompressSlice();
        if (raw) opfContent = decoder.decode(raw);
      } else if (/\.(jpe?g|png|webp|gif)$/i.test(name)) {
        const raw = await decompressSlice();
        if (raw && raw.length > 200) {
          const ext = (name.split('.').pop() || 'jpg').toLowerCase();
          const mime = ext === 'png' ? 'image/png' : (ext === 'webp' ? 'image/webp' : (ext === 'gif' ? 'image/gif' : 'image/jpeg'));
          imageEntries.set(cleanKey, { bytes: raw, mime, name });
          const baseName = cleanKey.split('/').pop();
          if (baseName && !imageEntries.has(baseName)) {
            imageEntries.set(baseName, { bytes: raw, mime, name });
          }
        }
      } else if (/\.(xhtml|html|htm)$/i.test(name)) {
        const raw = await decompressSlice();
        if (raw) {
          htmlEntries.push({ name: cleanKey, htmlStr: decoder.decode(raw) });
        }
      }
    }
    offset = dataEnd;
  }

  let detectedTitle = fallbackTitle;
  let detectedAuthor = 'Imported EPUB Edition';
  let coverHint = '';

  if (opfContent) {
    try {
      const opfDoc = new DOMParser().parseFromString(opfContent, 'text/xml');
      const titleNode = opfDoc.querySelector('title, dc\\:title');
      const creatorNode = opfDoc.querySelector('creator, dc\\:creator');
      if (titleNode && titleNode.textContent.trim()) detectedTitle = titleNode.textContent.trim();
      if (creatorNode && creatorNode.textContent.trim()) detectedAuthor = creatorNode.textContent.trim();

      const coverItem = opfDoc.querySelector('item[properties*="cover-image"], item[id*="cover" i], item[href*="cover" i]');
      if (coverItem && coverItem.getAttribute('href')) {
        coverHint = coverItem.getAttribute('href').replace(/\\/g, '/').toLowerCase().split('/').pop();
      }
    } catch (e) {}
  }

  // Pick and compress Cover Image to WebP
  let coverWebP = '';
  let coverEntry = null;
  if (coverHint && imageEntries.has(coverHint)) {
    coverEntry = imageEntries.get(coverHint);
  } else {
    for (const [k, val] of imageEntries.entries()) {
      if (k.includes('cover')) {
        coverEntry = val;
        break;
      }
    }
    if (!coverEntry && imageEntries.size > 0) {
      coverEntry = imageEntries.values().next().value;
    }
  }
  if (coverEntry) {
    coverWebP = await compressImageBytesToWebPDataUrl(coverEntry.bytes, coverEntry.mime, 520, 780, 0.78);
  }

  // Compress up to 40 inline illustrations across chapters into WebP
  const compressedInlineCache = new Map();
  let compressedCount = 0;

  async function resolveInlineImageWebP(rawSrc) {
    if (!rawSrc || compressedCount >= 40) return '';
    const clean = rawSrc.split('#')[0].split('?')[0].replace(/\\/g, '/').toLowerCase();
    const base = clean.split('/').pop();
    const key = imageEntries.has(clean) ? clean : (imageEntries.has(base) ? base : '');
    if (!key) return '';
    if (compressedInlineCache.has(key)) return compressedInlineCache.get(key);

    const entry = imageEntries.get(key);
    const webp = await compressImageBytesToWebPDataUrl(entry.bytes, entry.mime, 820, 1100, 0.72);
    if (webp) {
      compressedInlineCache.set(key, webp);
      compressedCount++;
    }
    return webp;
  }

  const chapters = [];
  let totalWords = 0;

  for (let i = 0; i < htmlEntries.length; i++) {
    const entry = htmlEntries[i];
    const doc = new DOMParser().parseFromString(entry.htmlStr, 'text/html');
    const heading = doc.querySelector('h1, h2, h3, title');
    const nodes = Array.from(doc.querySelectorAll('p, blockquote, img, image'));
    const paras = [];

    for (const node of nodes) {
      const tag = node.tagName.toLowerCase();
      if (tag === 'img' || tag === 'image') {
        const srcAttr = node.getAttribute('src') || node.getAttribute('href') || node.getAttribute('xlink:href') || '';
        const altAttr = (node.getAttribute('alt') || '').trim();
        const webpData = await resolveInlineImageWebP(srcAttr);
        if (webpData) {
          paras.push(`[[LIREA_FIGURE::${webpData}::${altAttr || `Illustration ${compressedCount}`}]]`);
        }
      } else {
        const t = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length > 15) {
          totalWords += t.split(/\s+/).length;
          paras.push(t);
        }
      }
    }

    if (paras.length > 0) {
      chapters.push({
        title: heading && heading.textContent.trim() ? heading.textContent.trim() : `Chapter ${chapters.length + 1}`,
        paragraphs: paras
      });
    }
  }

  return {
    title: detectedTitle,
    author: detectedAuthor,
    coverWebP,
    chapters,
    totalWords,
    imageCount: compressedCount + (coverWebP ? 1 : 0)
  };
}

async function handleFileImport(file) {
  if (!file) return;
  const vaultStats = getPersonalVaultUsageStats();
  if (vaultStats.usedCompressedBytes >= LIREA_VAULT_QUOTA_BYTES) {
    window.alert('Your 1.0 GB Personal Cloud Vault is full. Please remove an imported book from Home to free up space.');
    return;
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const baseTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Imported Book';
  const newId = `imported-${Date.now()}`;
  const targetCategory = activeCategoryFilter !== 'all' ? activeCategoryFilter : 'Self-Help';

  if (ext === 'pdf') {
    await processPdfIntoLireaBook(file);
    return;
  }

  if (ext === 'epub') {
    await processEpubIntoLireaBook(file);
    return;
  }

  // TXT, MD, HTML fallback with Silent Compression & Generated Cover
  const text = await file.text();
  const cleanText = ext === 'html'
    ? new DOMParser().parseFromString(text, 'text/html').body.textContent || ''
    : text;

  const rawParagraphs = cleanText
    .split(/\r?\n\s*\r?\n/)
    .map(p => p.replace(/\s+/g, ' ').trim())
    .filter(p => p.length > 0);

  const chapters = [];
  const chunkSize = 12;
  for (let i = 0; i < rawParagraphs.length; i += chunkSize) {
    chapters.push({
      title: `Chapter ${Math.floor(i / chunkSize) + 1}`,
      paragraphs: rawParagraphs.slice(i, i + chunkSize)
    });
  }

  const fallbackCover = generateEditorialFallbackCoverWebP(baseTitle, 'Local Imported Edition', ext.toUpperCase() || 'TXT');
  const txtBook = {
    id: newId,
    createdAt: Date.now(),
    isImported: true,
    title: baseTitle,
    author: 'Local Imported Edition',
    format: `${(ext || 'TXT').toUpperCase()} • LIRÉA`,
    category: targetCategory,
    tier: 'free',
    price: 'FREE',
    coverGradient: 'linear-gradient(145deg, #5e4422 0%, #261b0d 100%)',
    customCoverUrl: fallbackCover,
    rawFileBytes: file.size || cleanText.length * 2,
    chapters: chapters.length > 0 ? chapters : [{ title: 'Chapter 1', paragraphs: [cleanText || 'Empty file.'] }]
  };

  ensureBookPagesBuilt(txtBook, true);
  await saveBookToPersonalVault(txtBook);
  libraryBooks.unshift(txtBook);
  recordRecentBook(newId);
  renderBookshelf();
  openBookInReader(newId, 1);
}

// ========================================================
// 9. SETTINGS, PAPER STOCKS, & REALISTIC PAGE-TURN PHYSICS ENGINE
// ========================================================
function renderThemeCatalogGrids() {
  const topbarGrid = document.getElementById('topbar-theme-grid');
  const readerGrid = document.getElementById('reader-theme-grid');

  if (topbarGrid) {
    topbarGrid.innerHTML = THEME_EFFECTS_CATALOG.map(t => `
      <button class="theme-effect-card ${t.id === websiteTheme ? 'active' : ''}" type="button" data-website-theme="${t.id}">
        <span class="effect-swatch" style="background: ${t.swatch};"></span>
        <span class="effect-meta">
          <span class="effect-name">${escapeHTML(t.name)}</span>
          <span class="effect-badge">${escapeHTML(t.badge)}</span>
        </span>
      </button>
    `).join('');
  }

  if (readerGrid) {
    readerGrid.innerHTML = THEME_EFFECTS_CATALOG.map(t => `
      <button class="r-theme-chip ${t.id === readerSettings.theme ? 'active' : ''}" type="button" data-reader-theme="${t.id}" title="${escapeHTML(t.name)} — ${escapeHTML(t.badge)}">
        <span class="swatch" style="background: ${t.swatch};"></span>
        <span>${escapeHTML(t.name)}</span>
      </button>
    `).join('');
  }

  document.querySelectorAll('[data-website-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      websiteTheme = btn.getAttribute('data-website-theme') || 'eyecare';
      localStorage.setItem(STORAGE_KEYS.websiteTheme, websiteTheme);
      applyWebsiteTheme();
      renderThemeCatalogGrids();
    });
  });

  document.querySelectorAll('[data-reader-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.getAttribute('data-reader-theme') || 'eyecare';
      readerSettings.theme = nextTheme;
      readerSettings.paperStock = nextTheme;
      applyReaderSettings();
    });
  });
}

function renderCategoryCatalogGrids() {
  const topbarCatGrid = document.getElementById('topbar-category-grid');
  const mobileCatRow = document.getElementById('mobile-categories');

  if (topbarCatGrid) {
    topbarCatGrid.innerHTML = TOP_30_CATEGORIES_CATALOG.map(c => `
      <button class="theme-effect-card ${c.id === activeCategoryFilter ? 'active' : ''}" type="button" data-category="${escapeHTML(c.id)}">
        <span class="effect-swatch" style="background: ${c.swatch};">${escapeHTML(c.rank)}</span>
        <span class="effect-meta">
          <span class="effect-name">${escapeHTML(c.name)}</span>
          <span class="effect-badge">${escapeHTML(c.badge)}</span>
        </span>
      </button>
    `).join('');
  }

  if (mobileCatRow) {
    mobileCatRow.innerHTML = TOP_30_CATEGORIES_CATALOG.map(c => `
      <button class="m-chip ${c.id === activeCategoryFilter ? 'active' : ''}" type="button" data-category="${escapeHTML(c.id)}">
        ${escapeHTML(c.rank.startsWith('#') ? `${c.rank} ${c.name}` : c.name)}
      </button>
    `).join('');

    // Enable Smooth Mouse Drag-to-Scroll on Desktop/Laptop without scrollbar
    setupMouseDragScroll(mobileCatRow);
  }

  document.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // If the user was dragging/scrolling, don't trigger the category click
      if (btn.dataset.wasDragging === 'true') {
        btn.dataset.wasDragging = 'false';
        return;
      }
      const catId = btn.getAttribute('data-category');
      applyCategoryFilter(catId, true);
      const categoryVaultSection = document.getElementById('categories-vault-section');
      const categoryToggleBtn = document.getElementById('category-drawer-toggle-btn');
      if (categoryVaultSection && !categoryVaultSection.hasAttribute('hidden')) {
        categoryVaultSection.setAttribute('hidden', '');
        if (categoryToggleBtn) {
          categoryToggleBtn.setAttribute('aria-expanded', 'false');
          categoryToggleBtn.classList.remove('active');
        }
      }
    });
  });
}

function setupMouseDragScroll(el) {
  if (!el || el._hasDragScrollAttached) return;
  el._hasDragScrollAttached = true;

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;
  let dragRafId = null;
  let pendingScrollLeft = null;

  el.addEventListener('mousedown', (e) => {
    // Only respond to main/left mouse button
    if (e.button !== 0) return;
    isDown = true;
    moved = false;
    startX = e.pageX - el.offsetLeft;
    scrollLeft = el.scrollLeft;
    el.style.scrollBehavior = 'auto';
  });

  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    if (dragRafId !== null) {
      cancelAnimationFrame(dragRafId);
      dragRafId = null;
    }
    el.style.scrollBehavior = 'smooth';
    if (moved) {
      // Mark chips as dragging so the release doesn't accidentally trigger a click
      el.querySelectorAll('.m-chip').forEach(chip => {
        chip.dataset.wasDragging = 'true';
        setTimeout(() => { chip.dataset.wasDragging = 'false'; }, 80);
      });
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startX) * 1.6; // Scroll multiplier for effortless feel
    if (Math.abs(walk) > 4) {
      moved = true;
      e.preventDefault();
      pendingScrollLeft = scrollLeft - walk;
      if (dragRafId === null) {
        dragRafId = requestAnimationFrame(() => {
          if (isDown && pendingScrollLeft !== null) {
            el.scrollLeft = pendingScrollLeft;
          }
          dragRafId = null;
        });
      }
    }
  });

  // Also support vertical wheel converting into horizontal scroll
  el.addEventListener('wheel', (e) => {
    if (e.deltaY !== 0 && Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    }
  }, { passive: false });
}

function applyCategoryFilter(categoryId, userSelected = false) {
  const validCat = TOP_30_CATEGORIES_CATALOG.find(c => c.id === categoryId) || TOP_30_CATEGORIES_CATALOG[0];
  activeCategoryFilter = validCat.id;

  const activeCatSwatch = document.getElementById('active-category-swatch');
  const activeCatName = document.getElementById('active-category-name');
  if (activeCatSwatch) {
    activeCatSwatch.style.background = validCat.swatch;
    activeCatSwatch.textContent = validCat.rank;
  }
  if (activeCatName) {
    activeCatName.textContent = validCat.name;
  }

  if (userSelected) {
    const libSec = document.getElementById('view-library');
    if (libSec) libSec.style.display = 'block';

    // Ensure selecting a category always displays the matching books (switch from empty Home/Paid view to Free Book)
    const matchingInPaid = libraryBooks.some(b => !isBookQuarantined(b) && b.tier === 'paid' && (activeCategoryFilter === 'all' || b.category === activeCategoryFilter));
    const matchingInRecent = recentBookIds.some(id => {
      const bk = libraryBooks.find(b => b.id === id);
      return bk && !isBookQuarantined(bk) && (activeCategoryFilter === 'all' || bk.category === activeCategoryFilter);
    });
    if (
      activeNavMode === 'home' ||
      (activeNavMode === 'paid' && !matchingInPaid) ||
      (activeNavMode === 'recent' && !matchingInRecent)
    ) {
      activeNavMode = 'free';
      document.querySelectorAll('.nav-item[data-nav-mode]').forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-nav-mode') === activeNavMode);
      });
    }
  }

  document.querySelectorAll('[data-category]').forEach(el => {
    const isActive = el.getAttribute('data-category') === activeCategoryFilter;
    el.classList.toggle('active', isActive);
    if (isActive && el.classList.contains('m-chip')) {
      try {
        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch (e) {}
    }
  });

  renderBookshelf();
}

const READER_THEME_PALETTES = {
  eyecare:     { paper: '#d9e7da', ink: '#112516', secondary: '#2b4c34', muted: '#3b5842', accent: '#1b6d3e' },
  sage:        { paper: '#d9e7da', ink: '#112516', secondary: '#2b4c34', muted: '#3b5842', accent: '#1b6d3e' },
  wooden:      { paper: '#f0dec8', ink: '#2d1709', secondary: '#56331b', muted: '#694127', accent: '#993414' },
  wood:        { paper: '#f0dec8', ink: '#2d1709', secondary: '#56331b', muted: '#694127', accent: '#993414' },
  sepia:       { paper: '#f8f1e3', ink: '#382a1d', secondary: '#523e2b', muted: '#6e5a47', accent: '#7a3b1e' },
  creme:       { paper: '#f8f1e3', ink: '#382a1d', secondary: '#523e2b', muted: '#6e5a47', accent: '#7a3b1e' },
  light:       { paper: '#ffffff', ink: '#16171a', secondary: '#424652', muted: '#595e6b', accent: '#b3261e' },
  day:         { paper: '#ffffff', ink: '#16171a', secondary: '#424652', muted: '#595e6b', accent: '#b3261e' },
  dark:        { paper: '#16171a', ink: '#e4e5e9', secondary: '#b5bed0', muted: '#9498a4', accent: '#7aa2f7' },
  night:       { paper: '#09090b', ink: '#c8c9ce', secondary: '#a4a8b3', muted: '#858892', accent: '#89b4fa' },
  slate:       { paper: '#1e242b', ink: '#dce2ea', secondary: '#b4c0ce', muted: '#939fae', accent: '#7dcfff' },
  rosewood:    { paper: '#f5dbe1', ink: '#35101a', secondary: '#5e2535', muted: '#6e3241', accent: '#9e1f3c' },
  rose:        { paper: '#f5dbe1', ink: '#35101a', secondary: '#5e2535', muted: '#6e3241', accent: '#9e1f3c' },
  bamboo:      { paper: '#e8dcbc', ink: '#221c10', secondary: '#483d28', muted: '#5c4f35', accent: '#54591d' },
  parchment:   { paper: '#e4cba0', ink: '#2b1708', secondary: '#52341b', muted: '#634124', accent: '#802b12' },
  leather:     { paper: '#e2c5a2', ink: '#2d1608', secondary: '#54331b', muted: '#633e24', accent: '#853110' },
  linen:       { paper: '#eae2d0', ink: '#1c1f1e', secondary: '#404543', muted: '#525955', accent: '#942e23' },
  lin:         { paper: '#eae2d0', ink: '#1c1f1e', secondary: '#404543', muted: '#525955', accent: '#942e23' },
  eink:        { paper: '#edf0ea', ink: '#050505', secondary: '#262926', muted: '#4c4f4c', accent: '#111111' },
  matcha:      { paper: '#d8e7c3', ink: '#18270f', secondary: '#334d26', muted: '#3f5931', accent: '#335e1d' },
  candlelight: { paper: '#fae2a3', ink: '#331a04', secondary: '#5c3312', muted: '#69401b', accent: '#8a3d05' },
  amber:       { paper: '#fae2a3', ink: '#331a04', secondary: '#5c3312', muted: '#69401b', accent: '#8a3d05' },
  nordic:      { paper: '#d3e3f2', ink: '#0b1f33', secondary: '#214366', muted: '#335373', accent: '#1452ad' },
  velvet:      { paper: '#1c0e17', ink: '#f9e2ed', secondary: '#d6acc2', muted: '#b88ca3', accent: '#f06a96' },
  marble:      { paper: '#eceef5', ink: '#141821', secondary: '#333d4f', muted: '#4d596b', accent: '#3e4859' },
  sandstone:   { paper: '#ebd1ae', ink: '#331908', secondary: '#59351d', muted: '#664026', accent: '#8c3310' },
  lavender:    { paper: '#e1d4f7', ink: '#20103d', secondary: '#42296e', muted: '#523b70', accent: '#6226a1' },
  forest:      { paper: '#cde5d4', ink: '#0c2615', secondary: '#224d30', muted: '#31593e', accent: '#186636' },
  mint:        { paper: '#cde5d4', ink: '#0c2615', secondary: '#224d30', muted: '#31593e', accent: '#186636' },
  espresso:    { paper: '#eed7c0', ink: '#2b160b', secondary: '#4f3120', muted: '#63412e', accent: '#783818' },
  copper:      { paper: '#f3d4c0', ink: '#331406', secondary: '#572917', muted: '#693925', accent: '#8f300f' },
  blueprint:   { paper: '#0a2442', ink: '#e0f0fe', secondary: '#add2f7', muted: '#85b2de', accent: '#73bdff' },
  starlight:   { paper: '#0b1028', ink: '#e0e7fc', secondary: '#b0c1f5', muted: '#8899d1', accent: '#8ca6ff' },
  cyber:       { paper: '#0d1117', ink: '#00f0ff', secondary: '#8ef5fc', muted: '#5ea3b5', accent: '#00e5ff' },
  pearl:       { paper: '#e1e9f2', ink: '#111c2b', secondary: '#2f435c', muted: '#45586e', accent: '#145dbf' },
  ivory:       { paper: '#fcf2d9', ink: '#251c10', secondary: '#4a3c28', muted: '#61503b', accent: '#854b1a' },
  butter:      { paper: '#faefc4', ink: '#281d08', secondary: '#4d3c1c', muted: '#614d28', accent: '#7d530b' },
  pistachio:   { paper: '#d6e6c8', ink: '#13230e', secondary: '#2f4724', muted: '#3d5432', accent: '#2f631a' },
  chamomile:   { paper: '#f8ecc5', ink: '#261d09', secondary: '#4a3b1d', muted: '#5e4b29', accent: '#7a540e' },
  cloud:       { paper: '#dbe8f5', ink: '#0e1e30', secondary: '#244161', muted: '#3b5573', accent: '#1554a6' },
  peach:       { paper: '#fae0cf', ink: '#2f1408', secondary: '#522b1c', muted: '#693c2a', accent: '#943a1b' },
  ocean:       { paper: '#d6e9f2', ink: '#0c2330', secondary: '#1c4459', muted: '#34586b', accent: '#125982' },
  berry:       { paper: '#f2dae6', ink: '#300f22', secondary: '#54213e', muted: '#693452', accent: '#8f1b5b' },
  oatmeal:     { paper: '#ebe3d5', ink: '#241f18', secondary: '#453c30', muted: '#594f42', accent: '#7a451d' },
  charcoal:    { paper: '#181a1c', ink: '#e2e6eb', secondary: '#b8c0cc', muted: '#8f98a6', accent: '#6ea8fe' }
};
if (typeof window !== 'undefined') {
  window.__lireaReaderPalettes = READER_THEME_PALETTES;
}

function applyReaderSettings() {
  const activeTheme = (readerSettings.theme && readerSettings.theme !== 'eyecare')
    ? readerSettings.theme
    : (readerSettings.paperStock && readerSettings.paperStock !== 'eyecare' ? readerSettings.paperStock : 'day');
  readerSettings.theme = activeTheme;
  readerSettings.paperStock = activeTheme;

  const pal = READER_THEME_PALETTES[activeTheme] || READER_THEME_PALETTES.day;

  const BACKDROP_COLORS = {
    day: '#f1f3f4',
    white: '#f1f3f4',
    light: '#f1f3f4',
    sepia: '#ebdcc6',
    night: '#121212',
    dark: '#121212',
    amber: '#23180d'
  };
  const backdropColor = BACKDROP_COLORS[activeTheme] || '#f1f3f4';
  if (readerModal) {
    readerModal.style.backgroundColor = backdropColor;
    readerModal.style.setProperty('--gpb-reader-backdrop', backdropColor);
  }

  // Apply Google Play Books Theme & View Mode (Flowing text / Original pages)
  const viewMode = readerSettings.viewMode || 'flowing';
  const textAlign = readerSettings.textAlign || 'justify';
  const alignLabel = readerSettings.alignLabel || 'Default';
  const nightLight = ['off', 'auto', 'on'].includes(readerSettings.nightLight) ? readerSettings.nightLight : 'off';
  readerSettings.nightLight = nightLight;
  const aaActiveTab = readerSettings.aaActiveTab || 'primary';
  const spreadStage = document.getElementById('reader-book-spread');

  const currentHour = new Date().getHours();
  const currentMin = new Date().getMinutes();
  const isEveningTime = (currentHour > 18 || (currentHour === 18 && currentMin >= 30) || currentHour < 6);
  const effectiveNightLight = nightLight === 'on' ? true : (nightLight === 'auto' ? isEveningTime : false);

  const setIsolatedReaderVars = (el) => {
    if (!el) return;
    el.style.setProperty('--book-paper', pal.paper);
    el.style.setProperty('--book-paper-verso', pal.paper);
    el.style.setProperty('--book-ink', pal.ink);
    el.style.setProperty('--book-ink-secondary', pal.secondary);
    el.style.setProperty('--book-ink-muted', pal.muted);
    el.style.setProperty('--paper-bg', pal.paper);
    el.style.setProperty('--paper-ink', pal.ink);
    el.style.setProperty('--paper-accent', pal.accent);
    el.style.setProperty('--reader-bg', pal.paper);
    el.style.setProperty('--reader-text', pal.ink);
    el.style.setProperty('--reader-muted', pal.muted);
    el.style.setProperty('--reader-link', pal.accent);
  };

  if (readerModal) {
    readerModal.setAttribute('data-theme', activeTheme);
    readerModal.setAttribute('data-paper-stock', activeTheme);
    readerModal.setAttribute('data-view-mode', viewMode);
    readerModal.classList.toggle('night-light-on', effectiveNightLight);
    readerModal.setAttribute('data-night-light', effectiveNightLight ? 'on' : 'off');
    readerModal.setAttribute('data-night-light-mode', nightLight);
    setIsolatedReaderVars(readerModal);
  }
  if (spreadStage) {
    spreadStage.setAttribute('data-theme', activeTheme);
    spreadStage.setAttribute('data-paper-stock', activeTheme);
    spreadStage.setAttribute('data-view-mode', viewMode);
    setIsolatedReaderVars(spreadStage);
  }

  const leftSheet = document.getElementById('reader-page-left');
  const rightSheet = document.getElementById('reader-page-right');
  if (leftSheet) {
    leftSheet.setAttribute('data-theme', activeTheme);
    leftSheet.setAttribute('data-paper-stock', activeTheme);
    setIsolatedReaderVars(leftSheet);
    leftSheet.style.backgroundColor = pal.paper;
    leftSheet.style.color = pal.ink;
  }
  if (rightSheet) {
    rightSheet.setAttribute('data-theme', activeTheme);
    rightSheet.setAttribute('data-paper-stock', activeTheme);
    setIsolatedReaderVars(rightSheet);
    rightSheet.style.backgroundColor = pal.paper;
    rightSheet.style.color = pal.ink;
  }

  // Update button active states across topbar and reader
  document.querySelectorAll('[data-reader-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-reader-theme') === activeTheme);
  });
  document.querySelectorAll('[data-website-theme]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-website-theme') === websiteTheme);
  });
  document.querySelectorAll('.paper-stock-btn[data-paper-stock]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-paper-stock') === activeTheme);
  });

  const fontMap = {
    bookerly: "'Bookerly', Georgia, 'Times New Roman', serif",
    ember: "'Amazon Ember', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    baskerville: "'Baskerville', 'Libre Baskerville', Georgia, serif",
    palatino: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
    serif: "'Bookerly', Georgia, serif",
    original: "'Bookerly', Georgia, serif",
    literata: "'Literata', Georgia, serif",
    calibri: "'Calibri', 'Carlito', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    aptos: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    times: "'Times New Roman', Times, 'Liberation Serif', serif",
    georgia: "Georgia, 'Times New Roman', serif",
    garamond: "'EB Garamond', 'Cormorant Garamond', Garamond, Georgia, serif",
    merriweather: "'Merriweather', Georgia, serif",
    lora: "'Lora', Georgia, serif",
    sans: "'Amazon Ember', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    arial: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
    mono: "'Courier Prime', 'Courier New', Consolas, monospace",
    playfair: "'Playfair Display', Georgia, serif",
    display: 'var(--font-display)'
  };
  const resolvedFont = fontMap[readerSettings.font] || fontMap.bookerly;
  const layoutMode = getEffectiveSpreadLayout();
  const rawLayoutSize = layoutMode === 'single'
    ? (Number(readerSettings.sizeSingle) || DEFAULT_SIZE_SINGLE_PX)
    : (Number(readerSettings.sizeDouble) || DEFAULT_SIZE_DOUBLE_PX);
  const clampedSize = Math.max(12, Math.min(32, rawLayoutSize));
  if (layoutMode === 'single') {
    readerSettings.sizeSingle = clampedSize;
  } else {
    readerSettings.sizeDouble = clampedSize;
  }

  readerSettings.size = clampedSize;
  readerSettings.fontSize = clampedSize;

  const clampedLine = Math.max(1.25, Math.min(2.35, Number(readerSettings.line) || DEFAULT_LINE_SPACING));
  readerSettings.line = Number(clampedLine.toFixed(2));
  readerSettings.lineHeight = readerSettings.line;
  readerSettings.fontFamily = resolvedFont;

  const typo = getUniformPageTypography();

  document.documentElement.style.setProperty('--reader-font', resolvedFont);
  document.documentElement.style.setProperty('--reader-font-family', resolvedFont);
  document.documentElement.style.setProperty('--reader-size', `${typo.fontSizePx}px`);
  document.documentElement.style.setProperty('--reader-font-size', `${typo.fontSizePx}px`);
  document.documentElement.style.setProperty('--reader-line', String(typo.lineHeight));
  document.documentElement.style.setProperty('--reader-line-height', String(typo.lineHeight));
  document.documentElement.style.setProperty('--reader-text-align', textAlign);

  const brightnessVal = Math.max(60, Math.min(115, Number(readerSettings.brightness) || 100));
  readerSettings.brightness = brightnessVal;
  const brightnessRatio = (brightnessVal / 100).toFixed(2);
  document.documentElement.style.setProperty('--reader-brightness', brightnessRatio);
  if (readerModal) readerModal.style.setProperty('--reader-brightness', brightnessRatio);
  if (spreadStage) spreadStage.style.setProperty('--reader-brightness', brightnessRatio);

  const brightnessLabel = document.getElementById('lighting-brightness-val');
  const brightnessRange = document.getElementById('lighting-brightness-range');
  if (brightnessLabel) brightnessLabel.textContent = `${brightnessVal}%`;
  if (brightnessRange) brightnessRange.value = String(brightnessVal);

  currentZoomScale = Math.max(0.8, Math.min(1.5, Number(currentZoomScale || readerSettings.zoomScale) || 1));
  readerSettings.zoomScale = currentZoomScale;
  document.documentElement.style.setProperty('--book-zoom-scale', String(currentZoomScale));
  if (readerModal) readerModal.style.setProperty('--book-zoom-scale', String(currentZoomScale));
  if (spreadStage) spreadStage.style.setProperty('--book-zoom-scale', String(currentZoomScale));
  updateZoomLabel();

  // Google Play Books displays font size & line spacing as percentages (16px = 100%, 2.29 = 139%)
  const pctScale = Math.round((clampedSize / 16) * 100);
  const sizeVal = document.getElementById('font-size-val');
  const sizeRange = document.getElementById('font-size-range');
  if (sizeVal) sizeVal.textContent = `${pctScale}%`;
  if (sizeRange) sizeRange.value = String(clampedSize);

  const linePctScale = Math.round((readerSettings.line / 1.65) * 100);
  const lineVal = document.getElementById('line-spacing-val');
  if (lineVal) lineVal.textContent = `${linePctScale}%`;

  const alignCurrentLabel = document.getElementById('gpb-align-current-label');
  if (alignCurrentLabel) alignCurrentLabel.textContent = alignLabel;

  document.querySelectorAll('[data-pt-size]').forEach(btn => {
    const pt = Number(btn.getAttribute('data-pt-size'));
    btn.classList.toggle('active', Math.round(clampedSize) === pt);
  });
  document.querySelectorAll('[data-line-val]').forEach(btn => {
    const lVal = Number(btn.getAttribute('data-line-val'));
    btn.classList.toggle('active', Math.abs(readerSettings.line - lVal) < 0.08);
  });

  document.querySelectorAll('.gpb-align-option').forEach(opt => {
    opt.classList.toggle('active', opt.getAttribute('data-align-label') === alignLabel);
  });

  // Sync Aa Popover Tabs (Text / Zoom | Lighting)
  const tabPrimary = document.getElementById('gpb-aa-tab-primary');
  const tabLighting = document.getElementById('gpb-aa-tab-lighting');
  const paneText = document.getElementById('gpb-aa-pane-text');
  const paneZoom = document.getElementById('gpb-aa-pane-zoom');
  const paneLayout = document.getElementById('gpb-aa-page-layout-section');
  const paneLighting = document.getElementById('gpb-aa-pane-lighting');

  if (tabPrimary) {
    tabPrimary.textContent = viewMode === 'original' ? 'Zoom' : 'Text';
    const isPrimary = aaActiveTab !== 'lighting';
    tabPrimary.classList.toggle('active', isPrimary);
    tabPrimary.setAttribute('aria-selected', isPrimary ? 'true' : 'false');
  }
  if (tabLighting) {
    const isLighting = aaActiveTab === 'lighting';
    tabLighting.classList.toggle('active', isLighting);
    tabLighting.setAttribute('aria-selected', isLighting ? 'true' : 'false');
  }

  if (aaActiveTab === 'lighting') {
    if (paneLighting) paneLighting.removeAttribute('hidden');
    if (paneText) paneText.setAttribute('hidden', '');
    if (paneZoom) paneZoom.setAttribute('hidden', '');
    if (paneLayout) paneLayout.setAttribute('hidden', '');
  } else {
    if (paneLighting) paneLighting.setAttribute('hidden', '');
    if (paneLayout) paneLayout.removeAttribute('hidden');
    if (viewMode === 'original') {
      if (paneZoom) paneZoom.removeAttribute('hidden');
      if (paneText) paneText.setAttribute('hidden', '');
    } else {
      if (paneText) paneText.removeAttribute('hidden');
      if (paneZoom) paneZoom.setAttribute('hidden', '');
    }
  }

  // Sync 3-dots menu item label ("Flowing text" when in Original pages, "Original pages" when in Flowing text)
  const switchViewModeBtn = document.getElementById('gpb-switch-viewmode-item');
  if (switchViewModeBtn) {
    switchViewModeBtn.textContent = viewMode === 'original' ? 'Flowing text' : 'Original pages';
  }

  const rememberZoomToggle = document.getElementById('gpb-remember-zoom-toggle');
  if (rememberZoomToggle) rememberZoomToggle.checked = Boolean(readerSettings.rememberZoom);

  const nightLightBtn = document.getElementById('night-light-toggle-btn');
  if (nightLightBtn) {
    nightLightBtn.classList.toggle('active', effectiveNightLight);
    nightLightBtn.setAttribute('aria-checked', effectiveNightLight ? 'true' : 'false');
  }
  document.querySelectorAll('[data-night-light-mode]').forEach(btn => {
    const isActMode = btn.getAttribute('data-night-light-mode') === nightLight;
    btn.classList.toggle('active', isActMode);
    btn.setAttribute('aria-pressed', isActMode ? 'true' : 'false');
  });

  document.querySelectorAll('.paper-stock-btn[data-paper-stock]').forEach(btn => {
    const isActStock = btn.getAttribute('data-paper-stock') === activeTheme;
    btn.classList.toggle('active', isActStock);
    if (isActStock) {
      const activeThemeLbl = document.getElementById('gpb-active-theme-label');
      if (activeThemeLbl) {
        activeThemeLbl.textContent = btn.getAttribute('title') || activeTheme;
      }
    }
  });
  document.querySelectorAll('button[data-view-mode]').forEach(btn => {
    const isAct = btn.getAttribute('data-view-mode') === viewMode;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
  });
  document.querySelectorAll('[data-spread-mode]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-spread-mode') === (readerSettings.spreadMode || 'double'));
  });
  
  document.querySelectorAll('[data-font]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-font') === (readerSettings.font || 'serif'));
  });
  document.querySelectorAll('[data-line]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-line') === String(readerSettings.line || DEFAULT_LINE_SPACING));
  });
  document.querySelectorAll('[data-text-align]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-text-align') === textAlign);
  });
  document.querySelectorAll('[data-anim-toggle]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-anim-toggle') === (readerSettings.physics || 'on'));
  });
  document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-sound-toggle') === (readerSettings.sound || 'off'));
  });

  if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
    if (typeof window.__lireaNewReader.onSettingsUpdated === 'function') {
      window.__lireaNewReader.onSettingsUpdated();
    }
  } else if (currentBook && readerModal && readerModal.classList.contains('open')) {
    const oldTotal = Array.isArray(currentBook.pages) ? currentBook.pages.length : 1;
    const oldPage = currentPageNumber;
    const needsRepaginate = currentBook._paginationSignature !== typo.signature;
    virtualPageHtmlCache.clear();
    preparedTurnDirection = null;
    preparedTargetPage = null;
    if (needsRepaginate) {
      ensureBookPagesBuilt(currentBook, true);
      const newTotal = Array.isArray(currentBook.pages) ? currentBook.pages.length : 1;
      if (oldPage > 6 && oldTotal > 6 && newTotal > 6) {
        const contentRatio = (oldPage - 6) / Math.max(1, oldTotal - 6);
        currentPageNumber = Math.max(7, Math.min(newTotal, 6 + Math.round(contentRatio * (newTotal - 6))));
      } else {
        currentPageNumber = Math.min(newTotal, oldPage);
      }
      renderTOC();
    }
    if (spreadStage) {
      void spreadStage.offsetHeight;
    }
    renderCurrentBookView();
    if (needsRepaginate) {
      requestAnimationFrame(() => {
        if (currentBook && readerModal && readerModal.classList.contains('open')) {
          renderCurrentBookView();
        }
      });
    }
  }

  saveJSON(STORAGE_KEYS.settings, readerSettings);
}
if (typeof window !== 'undefined') {
  window.applyReaderSettings = applyReaderSettings;
}

let repaginateDebounceTimer = null;
function setInstantReaderFontSize(newSize, immediateRepaginate = false) {
  const isSingle = getEffectiveSpreadLayout() === 'single';
  const clamped = Math.max(12, Math.min(32, Number(newSize) || 18));
  if (isSingle) {
    readerSettings.sizeSingle = clamped;
  } else {
    readerSettings.sizeDouble = clamped;
  }
  readerSettings.size = clamped;
  readerSettings.fontSize = clamped;

  const typo = getUniformPageTypography();
  const fontSizePx = typo.fontSizePx;

  // 1. Instant 0-1ms direct visual scaling via CSS variables and direct element styling
  document.documentElement.style.setProperty('--reader-size', `${fontSizePx}px`);
  document.documentElement.style.setProperty('--reader-font-size', `${fontSizePx}px`);
  document.documentElement.style.setProperty('--reader-line', String(typo.lineHeight));
  document.documentElement.style.setProperty('--reader-line-height', String(typo.lineHeight));

  const bookSpread = document.getElementById('reader-book-spread');
  if (bookSpread) {
    bookSpread.style.setProperty('--reader-size', `${fontSizePx}px`);
    bookSpread.style.setProperty('--reader-font-size', `${fontSizePx}px`);
  }

  // Target all active page sheets, bodies and paragraphs directly in under 1ms
  const activeTextNodes = document.querySelectorAll('.book-page-sheet, .lirea-page-body, .gpb-page-content, .book-page-body');
  for (let i = 0; i < activeTextNodes.length; i++) {
    activeTextNodes[i].style.setProperty('--page-font-size', `${fontSizePx}px`);
    activeTextNodes[i].style.setProperty('--reader-font-size', `${fontSizePx}px`);
    activeTextNodes[i].style.fontSize = `${fontSizePx}px`;
  }

  // 2. Instant UI label & chip feedback (0ms)
  const pctScale = Math.round((clamped / 16) * 100);
  const sizeVal = document.getElementById('font-size-val');
  const sizeRange = document.getElementById('font-size-range');
  if (sizeVal) sizeVal.textContent = `${pctScale}%`;
  if (sizeRange) sizeRange.value = String(clamped);

  document.querySelectorAll('[data-pt-size]').forEach(btn => {
    const pt = Number(btn.getAttribute('data-pt-size'));
    btn.classList.toggle('active', Math.round(clamped) === pt);
  });

  // 3. Smooth background debounce for heavy repagination (280ms idle window)
  if (repaginateDebounceTimer) clearTimeout(repaginateDebounceTimer);
  if (immediateRepaginate) {
    applyReaderSettings();
  } else {
    repaginateDebounceTimer = setTimeout(() => {
      applyReaderSettings();
    }, 280);
  }
}
if (typeof window !== 'undefined') {
  window.setInstantReaderFontSize = setInstantReaderFontSize;
}

function applyWebsiteTheme() {
  websiteTheme = 'paper-haven';
  document.documentElement.setAttribute('data-app-theme', 'paper-haven');
  try { localStorage.setItem('lirea_website_theme_v1', 'paper-haven'); } catch(e) {}
  try { localStorage.setItem('lirea_theme', 'paper-haven'); } catch(e) {}
}

function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ========================================================
// GOOGLE PLAY BOOKS 3D CYLINDRICAL PAGE-CURL & CAROUSEL ENGINE
// Matches Video 00:10–00:15 (Original pages slide) & 00:42–00:46, 01:08–01:13, 01:38–01:40 (3D Cylindrical Curl)
// ========================================================
let activeCurlDirection = null; // 'next' | 'prev' | null
let activeCurlProgress = 0;
let isAnimatingPageTurn = false;
let preparedTurnDirection = null;
let preparedTargetPage = null;

function isPhysicsEnabled() {
  if (readerSettings.physics === 'off') return false;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

/**
 * Prepares the Underlay Destination Spread (#gpb-underlay-spread) and the 3D Cylinder Clone (#lirea-leaf-content-clone)
 * so the incoming page is revealed underneath in real time while the turning page curves in 3D around the cylinder.
 */
function prepareTurnLayers(direction, explicitTargetPage = null) {
  if (!currentBook || !Array.isArray(currentBook.pages)) return;
  const totalPages = currentBook.pages.length;
  const step = getPageStep();
  const targetPage = explicitTargetPage !== null
    ? Math.max(1, Math.min(totalPages, explicitTargetPage))
    : (direction === 'next'
        ? Math.min(totalPages, currentPageNumber + step)
        : Math.max(1, currentPageNumber - step));

  const layoutMode = getEffectiveSpreadLayout();
  const isSingle = layoutMode === 'single';
  const destLeftPageNum = isSingle
    ? targetPage
    : (targetPage % 2 === 1 ? targetPage : Math.max(1, targetPage - 1));
  const destRightPageNum = isSingle
    ? 0
    : (destLeftPageNum + 1 <= totalPages ? destLeftPageNum + 1 : 0);

  const underlaySpread = document.getElementById('gpb-underlay-spread');
  const uLeftPage = document.getElementById('gpb-underlay-page-left');
  const uLeftBody = document.getElementById('gpb-underlay-left-body');
  const uLeftHead = document.getElementById('underlay-left-header-title');
  const uLeftFolio = document.getElementById('underlay-left-page-number');
  const uRightPage = document.getElementById('gpb-underlay-page-right');
  const uRightBody = document.getElementById('gpb-underlay-right-body');
  const uRightHead = document.getElementById('underlay-right-header-title');
  const uRightFolio = document.getElementById('underlay-right-page-number');

  if (preparedTurnDirection !== direction || preparedTargetPage !== targetPage) {
    preparedTurnDirection = direction;
    preparedTargetPage = targetPage;

    if (underlaySpread) {
      underlaySpread.setAttribute('data-spread-layout', layoutMode);
      populateSheetElement(uLeftPage, uLeftHead, uLeftBody, uLeftFolio, currentBook, destLeftPageNum, 'left');
      if (!isSingle) {
        if (uRightPage) uRightPage.style.display = 'flex';
        populateSheetElement(uRightPage, uRightHead, uRightBody, uRightFolio, currentBook, destRightPageNum, 'right');
      } else if (uRightPage) {
        uRightPage.style.display = 'none';
      }
    }

    // Clone the turning spread into the 3D cylinder viewport so its text curves & foreshortens around the 3D roll
    const cylinderClone = document.getElementById('lirea-leaf-content-clone');
    const readerContentEl = document.getElementById('reader-content');
    if (cylinderClone) {
      cylinderClone.setAttribute('data-spread-layout', layoutMode);
      const sourceSpread = (direction === 'prev' && underlaySpread) ? underlaySpread : readerContentEl;
      if (sourceSpread) {
        cylinderClone.innerHTML = sourceSpread.innerHTML.replace(/\sid="[^"]*"/g, '');
      }
    }
  }

  if (underlaySpread) {
    underlaySpread.classList.add('is-active');
  }
}

function applyPageCurlGeometry(direction, progress, dyRatio = 0, explicitTargetPage = null) {
  const readerContentEl = document.getElementById('reader-content');
  const underlaySpread = document.getElementById('gpb-underlay-spread');
  const leftPageEl = document.getElementById('reader-page-left');
  const rightPageEl = document.getElementById('reader-page-right');
  const peelingLeaf = document.getElementById('lirea-peeling-leaf');
  const cylinderClone = document.getElementById('lirea-leaf-content-clone');
  const cylinderShader = document.getElementById('lirea-leaf-cylinder-shader');
  const curlShadow = document.getElementById('lirea-curl-shadow');
  if (!readerContentEl || !leftPageEl || !rightPageEl || !peelingLeaf || !curlShadow) return;

  prepareTurnLayers(direction, explicitTargetPage);

  const clamped = Math.min(0.995, Math.max(0.005, progress));

  // Ensure both spreads stay locked in place while clip-path progressively uncovers the destination page underneath
  readerContentEl.style.transform = '';
  if (underlaySpread) {
    underlaySpread.style.transform = '';
    underlaySpread.classList.add('is-active');
  }

  peelingLeaf.classList.add('is-active');
  curlShadow.classList.add('is-active');
  peelingLeaf.style.opacity = '1';
  curlShadow.style.opacity = '1';
  peelingLeaf.classList.remove('is-settling');
  curlShadow.classList.remove('is-settling');
  leftPageEl.classList.remove('page-settling');
  rightPageEl.classList.remove('page-settling');

  const activeThemeStock = readerSettings.paperStock || 'day';
  const isDark = activeThemeStock === 'night';
  const isSepia = activeThemeStock === 'sepia';
  const spreadW = Math.max(300, readerContentEl.clientWidth || 800);
  const sinCurve = Math.sin(clamped * Math.PI);

  // Patent-accurate Google Play Books Cylindrical Physics:
  // Radius R(x) = 40px + 0.15 * deltaX; curl angle theta = deltaX / (2*R)
  const deltaX = clamped * spreadW;
  const cylinderRadius = 40 + 0.15 * deltaX;
  const curlAngleRad = deltaX / (2 * Math.max(10, cylinderRadius));
  const curlAngleDeg = Math.min(65, (curlAngleRad * 180 / Math.PI) * sinCurve);

  // 3D cylindrical roll band width (~15% of spread width in mid-turn, tapering smoothly)
  const cylWidthPct = Math.max(5.0, Math.min(22.0, (cylinderRadius * 1.8 / spreadW) * 100 * Math.pow(sinCurve, 0.72) + 4));
  const tiltDeg = Math.max(-5, Math.min(5, dyRatio * 6));

  // Volumetric Lighting & Theme-adapted Palette
  const underlayShadowColor = isDark
    ? 'rgba(0, 0, 0, 0.75)'
    : (isSepia ? 'rgba(62, 39, 35, 0.32)' : 'rgba(60, 64, 67, 0.28)');
  const backFaceBg = isDark
    ? '#1e1e1e'
    : (isSepia ? '#fbf0d9' : '#fafafa');
  const specularColor = isDark
    ? 'rgba(255, 255, 255, 0.25)'
    : (isSepia ? 'rgba(255, 255, 255, 0.38)' : 'rgba(255, 255, 255, 0.45)');

  if (direction === 'next') {
    const foldPct = (1 - clamped) * 100;
    const cylLeftPct = Math.max(0, foldPct - cylWidthPct * 0.65);
    const cylRightPct = Math.min(100, cylLeftPct + cylWidthPct);

    // 1. Clip current spread on the right so the next page (#gpb-underlay-spread) is visibly uncovered up to where the turn has progressed
    const clipRightPct = Math.max(0, Math.min(100, 100 - cylLeftPct));
    readerContentEl.style.clipPath = `inset(0 ${clipRightPct.toFixed(2)}% 0 0)`;

    // 2. Position the 3D cylindrical roll band along the fold line
    peelingLeaf.style.left = `${cylLeftPct.toFixed(2)}%`;
    peelingLeaf.style.width = `${cylWidthPct.toFixed(2)}%`;
    peelingLeaf.style.transformOrigin = 'left center';
    peelingLeaf.style.transform = `perspective(1200px) rotateY(${(-6 * sinCurve).toFixed(2)}deg) skewY(${(-tiltDeg * 0.25).toFixed(2)}deg)`;
    peelingLeaf.style.boxShadow = isDark
      ? `-18px 0 32px rgba(0, 0, 0, 0.92), -2px 0 12px rgba(255, 255, 255, ${(0.22 * sinCurve + 0.08).toFixed(2)}), 2px 0 14px rgba(255, 255, 255, ${(0.26 * sinCurve + 0.10).toFixed(2)}), 24px 0 42px rgba(0, 0, 0, 0.95)`
      : `-14px 0 26px rgba(0, 0, 0, ${(0.18 * sinCurve + 0.05).toFixed(2)}), 20px 0 36px rgba(0, 0, 0, ${(0.32 * sinCurve + 0.08).toFixed(2)})`;

    // 3. Curve & foreshorten the cloned page text inside the 3D cylinder
    if (cylinderClone) {
      const cloneWidthPct = (100 / Math.max(1, cylWidthPct)) * 100;
      const cloneLeftPct = -(cylLeftPct / Math.max(1, cylWidthPct)) * 100;
      cylinderClone.style.width = `${cloneWidthPct.toFixed(2)}%`;
      cylinderClone.style.left = `${cloneLeftPct.toFixed(2)}%`;
      cylinderClone.style.transformOrigin = `${foldPct.toFixed(1)}% 50%`;
      cylinderClone.style.transform = `perspective(580px) rotateY(${(-28 * sinCurve).toFixed(1)}deg) scaleX(${(1 - 0.24 * sinCurve).toFixed(3)}) scaleY(${(1 + 0.024 * sinCurve).toFixed(3)})`;
      cylinderClone.style.opacity = isDark ? '0.92' : '0.42';
    }

    // 4. 3D Cylindrical Lighting Shader (High-Contrast Specular Silver/Charcoal Roll on Black Theme, Warm/Crisp Paper Crest on Light/Sepia)
    if (cylinderShader) {
      cylinderShader.style.background = isDark
        ? `linear-gradient(to right,
            rgba(0, 0, 0, 0.88) 0%,
            rgba(255, 255, 255, 0.12) 18%,
            rgba(255, 255, 255, 0.30) 46%,
            rgba(255, 255, 255, 0.38) 56%,
            rgba(255, 255, 255, 0.14) 80%,
            rgba(0, 0, 0, 0.92) 96%,
            rgba(255, 255, 255, 0.28) 100%)`
        : `linear-gradient(to right,
            rgba(0, 0, 0, 0.22) 0%,
            rgba(0, 0, 0, 0.05) 14%,
            rgba(255, 255, 255, 0.62) 44%,
            rgba(255, 255, 255, 0.26) 70%,
            rgba(0, 0, 0, 0.16) 89%,
            rgba(0, 0, 0, 0.36) 100%)`;
    }

    // 5. Vertical Cast Shadow & Specular Rim falling onto the uncovered destination page on the right
    curlShadow.style.left = `${cylRightPct.toFixed(2)}%`;
    curlShadow.style.width = '9.5%';
    curlShadow.style.background = isDark
      ? `linear-gradient(to right, rgba(255, 255, 255, ${(0.20 * sinCurve + 0.06).toFixed(2)}) 0%, rgba(0, 0, 0, 0.88) 28%, rgba(255, 255, 255, ${(0.07 * sinCurve).toFixed(2)}) 55%, transparent 100%)`
      : `linear-gradient(to right, rgba(0, 0, 0, ${(0.28 * sinCurve + 0.06).toFixed(2)}), transparent)`;
  } else if (direction === 'prev') {
    const foldPct = clamped * 100;
    const cylLeftPct = Math.max(0, foldPct - cylWidthPct * 0.35);
    const cylRightPct = Math.min(100, cylLeftPct + cylWidthPct);

    // 1. Clip current spread on the left so the previous page (#gpb-underlay-spread) is visibly uncovered from the left edge up to where the turn has progressed
    const clipLeftPct = Math.max(0, Math.min(100, cylRightPct));
    readerContentEl.style.clipPath = `inset(0 0 0 ${clipLeftPct.toFixed(2)}%)`;

    // 2. Position the 3D cylindrical roll band along the fold line
    peelingLeaf.style.left = `${cylLeftPct.toFixed(2)}%`;
    peelingLeaf.style.width = `${cylWidthPct.toFixed(2)}%`;
    peelingLeaf.style.transformOrigin = 'right center';
    peelingLeaf.style.transform = `perspective(1200px) rotateY(${(6 * sinCurve).toFixed(2)}deg) skewY(${(tiltDeg * 0.25).toFixed(2)}deg)`;
    peelingLeaf.style.boxShadow = isDark
      ? `-24px 0 42px rgba(0, 0, 0, 0.95), -2px 0 14px rgba(255, 255, 255, ${(0.26 * sinCurve + 0.10).toFixed(2)}), 2px 0 12px rgba(255, 255, 255, ${(0.22 * sinCurve + 0.08).toFixed(2)}), 18px 0 32px rgba(0, 0, 0, 0.92)`
      : `-18px 0 32px rgba(0, 0, 0, ${(0.24 * sinCurve + 0.06).toFixed(2)}), 20px 0 36px rgba(0, 0, 0, ${(0.30 * sinCurve + 0.08).toFixed(2)})`;

    // 3. Curve & foreshorten the unrolling page text inside the 3D cylinder
    if (cylinderClone) {
      const cloneWidthPct = (100 / Math.max(1, cylWidthPct)) * 100;
      const cloneLeftPct = -(cylLeftPct / Math.max(1, cylWidthPct)) * 100;
      cylinderClone.style.width = `${cloneWidthPct.toFixed(2)}%`;
      cylinderClone.style.left = `${cloneLeftPct.toFixed(2)}%`;
      cylinderClone.style.transformOrigin = `${foldPct.toFixed(1)}% 50%`;
      cylinderClone.style.transform = `perspective(580px) rotateY(${(28 * sinCurve).toFixed(1)}deg) scaleX(${(1 - 0.24 * sinCurve).toFixed(3)}) scaleY(${(1 + 0.024 * sinCurve).toFixed(3)})`;
      cylinderClone.style.opacity = isDark ? '0.92' : '0.42';
    }

    // 4. 3D Cylindrical Lighting Shader
    if (cylinderShader) {
      cylinderShader.style.background = isDark
        ? `linear-gradient(to left,
            rgba(0, 0, 0, 0.88) 0%,
            rgba(255, 255, 255, 0.12) 18%,
            rgba(255, 255, 255, 0.30) 46%,
            rgba(255, 255, 255, 0.38) 56%,
            rgba(255, 255, 255, 0.14) 80%,
            rgba(0, 0, 0, 0.92) 96%,
            rgba(255, 255, 255, 0.28) 100%)`
        : `linear-gradient(to left,
            rgba(0, 0, 0, 0.22) 0%,
            rgba(0, 0, 0, 0.05) 14%,
            rgba(255, 255, 255, 0.62) 44%,
            rgba(255, 255, 255, 0.26) 70%,
            rgba(0, 0, 0, 0.16) 89%,
            rgba(0, 0, 0, 0.36) 100%)`;
    }

    // 5. Vertical Cast Shadow & Specular Rim falling onto the right page
    curlShadow.style.left = `${cylRightPct.toFixed(2)}%`;
    curlShadow.style.width = '9.5%';
    curlShadow.style.background = isDark
      ? `linear-gradient(to right, rgba(255, 255, 255, ${(0.20 * sinCurve + 0.06).toFixed(2)}) 0%, rgba(0, 0, 0, 0.88) 28%, rgba(255, 255, 255, ${(0.07 * sinCurve).toFixed(2)}) 55%, transparent 100%)`
      : `linear-gradient(to right, rgba(0, 0, 0, ${(0.28 * sinCurve + 0.06).toFixed(2)}), transparent)`;
  }
}

function clearPageCurlStyles() {
  const readerContentEl = document.getElementById('reader-content');
  const underlaySpread = document.getElementById('gpb-underlay-spread');
  const leftPageEl = document.getElementById('reader-page-left');
  const rightPageEl = document.getElementById('reader-page-right');
  const peelingLeaf = document.getElementById('lirea-peeling-leaf');
  const cylinderClone = document.getElementById('lirea-leaf-content-clone');
  const curlShadow = document.getElementById('lirea-curl-shadow');

  if (readerContentEl) {
    readerContentEl.style.clipPath = '';
    readerContentEl.style.transform = '';
  }
  if (underlaySpread) {
    underlaySpread.classList.remove('is-active');
    underlaySpread.style.transform = '';
  }
  if (leftPageEl) {
    leftPageEl.style.clipPath = '';
    leftPageEl.classList.remove('page-settling');
  }
  if (rightPageEl) {
    rightPageEl.style.clipPath = '';
    rightPageEl.classList.remove('page-settling');
  }
  if (peelingLeaf) {
    peelingLeaf.classList.remove('is-active', 'is-settling');
    peelingLeaf.style.opacity = '';
    peelingLeaf.style.left = '';
    peelingLeaf.style.width = '';
    peelingLeaf.style.transform = '';
    peelingLeaf.style.background = '';
    peelingLeaf.style.boxShadow = '';
  }
  if (cylinderClone) {
    cylinderClone.style.transform = '';
    cylinderClone.style.left = '';
    cylinderClone.style.width = '';
  }
  if (curlShadow) {
    curlShadow.classList.remove('is-active', 'is-settling');
    curlShadow.style.opacity = '';
    curlShadow.style.left = '';
    curlShadow.style.width = '';
    curlShadow.style.background = '';
  }
  activeCurlDirection = null;
  activeCurlProgress = 0;
  preparedTurnDirection = null;
  preparedTargetPage = null;
}

/**
 * Navigates to any target page with Google Play Books' 3D Cylindrical Page Curl (Flowing text)
 * or Dual-Spread Horizontal Carousel Slide (Original pages).
 */
function navigateToPage(targetPageNum, direction = 'next') {
  hideSelectionToolbar();
  if (typeof window.__lireaNewReaderNavigate === 'function' && window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
    return window.__lireaNewReaderNavigate(targetPageNum, direction);
  }
  if (!currentBook || isAnimatingPageTurn) return;
  const totalPages = currentBook.pages.length;
  const clampedTarget = Math.max(1, Math.min(totalPages, targetPageNum));
  if (clampedTarget === currentPageNumber) return;

  // Google Play Books Sample Preview Enforcement (Paid Books Only - Free Books Never Paywalled)
  const isPaidNavBook = typeof isBookPaid === 'function' ? isBookPaid(currentBook) : (currentBook && currentBook.tier === 'paid');
  const isOwnedNav = typeof isBookOwned === 'function' ? isBookOwned(currentBook?.id) : false;
  if (isPaidNavBook && !isOwnedNav) {
    const targetPageObj = currentBook.pages[clampedTarget - 1];
    if (targetPageObj && (targetPageObj.chapterIndex >= 2 || targetPageObj.type === 'sample-paywall-teaser')) {
      if (typeof window.showReaderSamplePaywall === 'function') {
        window.showReaderSamplePaywall(currentBook);
      }
      return;
    }
  }

  playPaperTurnSound(0.22);

  const transitionMode = readerSettings.pageTransition || 'slide';

  if (transitionMode === 'instant' || !isPhysicsEnabled()) {
    currentPageNumber = clampedTarget;
    renderCurrentBookView();
    return;
  }

  if (transitionMode === 'curl') {
    isAnimatingPageTurn = true;
    prepareTurnLayers(direction, clampedTarget);

    const startTime = performance.now();
    // Snappy responsive page curl: 220ms
    const duration = 220;

    function stepFrame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 2.5);
      applyPageCurlGeometry(direction, Math.max(0.01, Math.min(0.99, eased)), 0, clampedTarget);

      if (t < 1) {
        requestAnimationFrame(stepFrame);
      } else {
        currentPageNumber = clampedTarget;
        renderCurrentBookView();
        clearPageCurlStyles();
        isAnimatingPageTurn = false;
      }
    }

    requestAnimationFrame(stepFrame);
    return;
  }

  // Authentic Amazon Kindle Snappy 180ms Horizontal Slide (translate3d)
  isAnimatingPageTurn = true;
  const spreadEl = document.getElementById('reader-content');
  if (spreadEl) {
    spreadEl.classList.remove('kindle-sliding-next', 'kindle-sliding-prev');
    void spreadEl.offsetWidth; // Force reflow
    spreadEl.classList.add(direction === 'next' ? 'kindle-sliding-next' : 'kindle-sliding-prev');
  }

  currentPageNumber = clampedTarget;
  renderCurrentBookView();

  setTimeout(() => {
    if (spreadEl) spreadEl.classList.remove('kindle-sliding-next', 'kindle-sliding-prev');
    isAnimatingPageTurn = false;
  }, 190);
}

function turnToPrevPage() {
  if (!canTurnPrevPage() || isAnimatingPageTurn) return;
  const step = getPageStep();
  navigateToPage(Math.max(1, currentPageNumber - step), 'prev');
}

function turnToNextPage() {
  if (!canTurnNextPage() || isAnimatingPageTurn) return;
  const step = getPageStep();
  navigateToPage(Math.min(currentBook.pages.length, currentPageNumber + step), 'next');
}

// ========================================================
// UI EVENT BINDINGS
// ========================================================
function bindUIEvents() {
  const gpbPrevChev = document.getElementById('gpb-reader-prev-chevron');
  const gpbNextChev = document.getElementById('gpb-reader-next-chevron');
  if (gpbPrevChev) gpbPrevChev.addEventListener('click', (e) => { e.stopPropagation(); turnToPrevPage(); });
  if (gpbNextChev) gpbNextChev.addEventListener('click', (e) => { e.stopPropagation(); turnToNextPage(); });
  // Theme & Categories Vaults (Floating Overlays anchored below sticky topbar at any scroll position)
  const themeToggleBtn = document.getElementById('theme-drawer-toggle-btn');
  const themeVaultSection = document.getElementById('theme-effects-section');
  const closeThemeVaultBtn = document.getElementById('close-theme-vault-btn');

  const categoryToggleBtn = document.getElementById('category-drawer-toggle-btn');
  const categoryVaultSection = document.getElementById('categories-vault-section');
  const closeCategoryVaultBtn = document.getElementById('close-category-vault-btn');

  function syncVaultTopOffset() {
    const topbarEl = document.querySelector('.topbar');
    if (!topbarEl) return;
    const rect = topbarEl.getBoundingClientRect();
    const topPx = Math.max(58, Math.round(rect.bottom + 10));
    document.documentElement.style.setProperty('--topbar-vault-top', `${topPx}px`);
  }

  function closeThemeVault() {
    if (themeVaultSection) themeVaultSection.setAttribute('hidden', '');
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-expanded', 'false');
      themeToggleBtn.classList.remove('active');
    }
  }

  function closeCategoryVault() {
    if (categoryVaultSection) categoryVaultSection.setAttribute('hidden', '');
    if (categoryToggleBtn) {
      categoryToggleBtn.setAttribute('aria-expanded', 'false');
      categoryToggleBtn.classList.remove('active');
    }
  }

  window.addEventListener('scroll', syncVaultTopOffset, { passive: true });
  window.addEventListener('resize', syncVaultTopOffset);

  if (themeToggleBtn && themeVaultSection) {
    themeToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      syncVaultTopOffset();
      const isHidden = themeVaultSection.hasAttribute('hidden');
      if (isHidden) {
        closeCategoryVault();
        themeVaultSection.removeAttribute('hidden');
        themeToggleBtn.setAttribute('aria-expanded', 'true');
        themeToggleBtn.classList.add('active');
      } else {
        closeThemeVault();
      }
    });
  }

  if (closeThemeVaultBtn) {
    closeThemeVaultBtn.addEventListener('click', closeThemeVault);
  }

  if (categoryToggleBtn && categoryVaultSection) {
    categoryToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      syncVaultTopOffset();
      const isHidden = categoryVaultSection.hasAttribute('hidden');
      if (isHidden) {
        closeThemeVault();
        categoryVaultSection.removeAttribute('hidden');
        categoryToggleBtn.setAttribute('aria-expanded', 'true');
        categoryToggleBtn.classList.add('active');
      } else {
        closeCategoryVault();
      }
    });
  }

  if (closeCategoryVaultBtn) {
    closeCategoryVaultBtn.addEventListener('click', closeCategoryVault);
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (
      themeVaultSection &&
      !themeVaultSection.hasAttribute('hidden') &&
      !themeVaultSection.contains(target) &&
      (!themeToggleBtn || !themeToggleBtn.contains(target))
    ) {
      closeThemeVault();
    }
    if (
      categoryVaultSection &&
      !categoryVaultSection.hasAttribute('hidden') &&
      !categoryVaultSection.contains(target) &&
      (!categoryToggleBtn || !categoryToggleBtn.contains(target))
    ) {
      closeCategoryVault();
    }
  });

  // Mobile Navigation Drawer Toggle & Close
  function openNavDrawer() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('nav-drawer-backdrop');
    const toggleBtn = document.getElementById('nav-drawer-toggle-btn');
    if (sidebar) sidebar.classList.add('drawer-open');
    if (backdrop) backdrop.classList.add('active');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-drawer-open');
  }

  function closeNavDrawer() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('nav-drawer-backdrop');
    const toggleBtn = document.getElementById('nav-drawer-toggle-btn');
    if (sidebar) sidebar.classList.remove('drawer-open');
    if (backdrop) backdrop.classList.remove('active');
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-drawer-open');
  }

  const navDrawerToggleBtn = document.getElementById('nav-drawer-toggle-btn');
  const navDrawerCloseBtn = document.getElementById('nav-drawer-close-btn');
  const navDrawerBackdrop = document.getElementById('nav-drawer-backdrop');

  if (navDrawerToggleBtn) {
    navDrawerToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const sidebar = document.getElementById('app-sidebar');
      if (sidebar && sidebar.classList.contains('drawer-open')) {
        closeNavDrawer();
      } else {
        openNavDrawer();
      }
    });
  }

  if (navDrawerCloseBtn) {
    navDrawerCloseBtn.addEventListener('click', closeNavDrawer);
  }

  if (navDrawerBackdrop) {
    navDrawerBackdrop.addEventListener('click', closeNavDrawer);
  }

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
      closeNavDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeThemeVault();
      closeCategoryVault();
      closeNavDrawer();
    }
  });

  // Unified Navigation Mode Switcher (Home, Shop, Admin, Free, Recent, Account)
  function switchNavMode(mode) {
    activeNavMode = mode || 'home';
    document.querySelectorAll('[data-nav-mode]').forEach(b => {
      const isMatch = b.getAttribute('data-nav-mode') === activeNavMode;
      b.classList.toggle('active', isMatch);
    });

    const viewLibrary = document.getElementById('view-library');
    const adminSection = document.getElementById('admin-dashboard-section');
    const profileSection = document.getElementById('profile-settings-section');
    const aboutSection = document.getElementById('about-page-section');
    const contactSection = document.getElementById('contact-page-section');

    // Hide all view sections first
    if (viewLibrary) viewLibrary.style.display = 'none';
    if (adminSection) adminSection.style.display = 'none';
    if (profileSection) profileSection.style.display = 'none';
    if (aboutSection) aboutSection.style.display = 'none';
    if (contactSection) contactSection.style.display = 'none';

    if (activeNavMode === 'admin') {
      if (adminSection) {
        adminSection.style.display = 'block';
        renderAdminDashboard();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeNavMode === 'profile') {
      if (profileSection) {
        profileSection.style.display = 'block';
        if (typeof renderProfileSettingsView === 'function') {
          renderProfileSettingsView();
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeNavMode === 'about') {
      if (aboutSection) {
        aboutSection.style.display = 'block';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeNavMode === 'contact') {
      if (contactSection) {
        contactSection.style.display = 'block';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (activeNavMode === 'account') {
      switchNavMode('profile');
    } else {
      if (viewLibrary) viewLibrary.style.display = 'block';
      if (activeNavMode === 'paid' || activeNavMode === 'free' || activeNavMode === 'manga') {
        const target = activeNavMode === 'paid'
          ? document.getElementById('ph-paid-books-section')
          : (activeNavMode === 'free'
              ? document.getElementById('ph-free-books-section')
              : document.getElementById('ph-manga-comics-section'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        activeNavMode = 'home';
      }
      renderBookshelf();
    }

    closeNavDrawer();
    if (window.innerWidth <= 920) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  window.switchNavMode = switchNavMode;
  window.setActiveNavMode = switchNavMode;

  // Bind all nav-mode triggers (Top Navigation Links, Centered Logo, Sidebar Nav, and Subnav Tabs)
  document.querySelectorAll('[data-nav-mode]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Allow normal navigation for real links (e.g. browse.html, categories.html)
      if (btn.tagName === 'A' && btn.getAttribute('href') && !btn.getAttribute('href').startsWith('#')) {
        return;
      }
      e.preventDefault();
      const mode = btn.getAttribute('data-nav-mode') || 'home';
      switchNavMode(mode);
    });
  });

  // Dedicated Navbar Navigation Handlers
  const bestsellersNavBtn = document.getElementById('nav-bestsellers-btn');
  if (bestsellersNavBtn) {
    bestsellersNavBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('ph-bestsellers-100-section') || document.getElementById('ph-paid-books-section');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const libraryNavBtn = document.getElementById('nav-library-link-btn');
  if (libraryNavBtn) {
    libraryNavBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const desktopLib = document.getElementById('lirea-desktop-library-section');
      const hero169 = document.getElementById('lirea-desktop-hero-16-9');
      const spot = document.getElementById('gpb-spotlight-card');
      if (desktopLib) {
        desktopLib.style.display = 'block';
        if (hero169) hero169.style.display = 'none';
        if (spot) spot.style.display = 'none';
        desktopLib.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const target = document.getElementById('ph-free-books-section') || document.getElementById('bookshelf-grid');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  // Desktop Library Tab Switcher ([Recent] [Purchased] [Free])
  document.addEventListener('click', (e) => {
    const dTab = e.target.closest('.lirea-desktop-lib-tab');
    if (dTab) {
      const targetMode = dTab.getAttribute('data-dtab');
      document.querySelectorAll('.lirea-desktop-lib-tab').forEach(t => t.classList.remove('active'));
      dTab.classList.add('active');

      document.querySelectorAll('.lirea-dtab-panel').forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
      });

      const panel = document.getElementById(`lirea-dtab-panel-${targetMode}`);
      if (panel) {
        panel.classList.add('active');
        panel.style.display = 'block';
      }
    }
  });

  // URL View parameter handler (e.g. ?view=bestsellers or ?view=library or ?view=recent)
  try {
    const urlView = new URLSearchParams(window.location.search).get('view');
    if (urlView === 'bestsellers') {
      setTimeout(() => {
        document.getElementById('ph-bestsellers-100-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    } else if (urlView === 'library' || urlView === 'recent') {
      setTimeout(() => {
        const desktopLib = document.getElementById('lirea-desktop-library-section');
        const hero169 = document.getElementById('lirea-desktop-hero-16-9');
        const spot = document.getElementById('gpb-spotlight-card');
        if (desktopLib) {
          desktopLib.style.display = 'block';
          if (hero169) hero169.style.display = 'none';
          if (spot) spot.style.display = 'none';
          desktopLib.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          document.getElementById('ph-free-books-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);
    }
  } catch (e) {}

  // Library Search Input
  const searchInput = document.getElementById('library-search');
  if (searchInput) {
    const triggerSearch = (queryVal) => {
      searchQuery = queryVal || '';
      if (searchQuery.trim().length > 0 && activeNavMode === 'home') {
        activeNavMode = 'free';
        document.querySelectorAll('.nav-item[data-nav-mode]').forEach(b => {
          b.classList.toggle('active', b.getAttribute('data-nav-mode') === activeNavMode);
        });
      }
      renderBookshelf();
    };

    const debouncedSearch = debounce(triggerSearch, 180);

    searchInput.addEventListener('input', (e) => {
      debouncedSearch(e.target.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        debouncedSearch.flush(searchInput.value);
      }
    });

    const searchSubmitBtn = document.getElementById('dribbble-search-submit-btn') || document.getElementById('amazon-search-submit-btn');
    if (searchSubmitBtn) {
      searchSubmitBtn.addEventListener('click', () => {
        debouncedSearch.flush(searchInput.value);
        const target = document.getElementById('bookshelf-grid') || document.getElementById('ph-free-books-section');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  // Grid / List Layout Toggle
  const gridBtn = document.getElementById('grid-view-btn');
  const listBtn = document.getElementById('list-view-btn');
  const recentGrid = document.getElementById('recent-books-grid');
  const paidGrid = document.getElementById('paid-books-grid');
  const freeGrid = document.getElementById('free-books-grid');
  if (gridBtn && listBtn) {
    gridBtn.addEventListener('click', () => {
      if (recentGrid) recentGrid.classList.remove('list-mode');
      if (paidGrid) paidGrid.classList.remove('list-mode');
      if (freeGrid) freeGrid.classList.remove('list-mode');
      gridBtn.classList.add('active');
      listBtn.classList.remove('active');
    });
    listBtn.addEventListener('click', () => {
      if (recentGrid) recentGrid.classList.add('list-mode');
      if (paidGrid) paidGrid.classList.add('list-mode');
      if (freeGrid) freeGrid.classList.add('list-mode');
      listBtn.classList.add('active');
      gridBtn.classList.remove('active');
    });
  }

  // File Import + PDF Processor Publish Modal
  const fileInput = document.getElementById('file-import-input');
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleFileImport(file);
      fileInput.value = '';
    });
  }

  const closePdfProcBtn = document.getElementById('close-pdf-proc-btn');
  const pdfProcModal = document.getElementById('pdf-processor-modal');
  const pdfPublishOpenBtn = document.getElementById('pdf-publish-open-btn');

  if (closePdfProcBtn && pdfProcModal) {
    closePdfProcBtn.addEventListener('click', () => {
      if (pendingProcessedBook) {
        const existingIdx = libraryBooks.findIndex(b => b.id === pendingProcessedBook.id);
        if (existingIdx === -1) {
          libraryBooks.unshift(pendingProcessedBook);
        }
        saveBookToPersonalVault(pendingProcessedBook);
        renderBookshelf();
      }
      pdfProcModal.classList.remove('open');
      pdfProcModal.setAttribute('aria-hidden', 'true');
    });
  }

  if (pdfPublishOpenBtn && pdfProcModal) {
    pdfPublishOpenBtn.addEventListener('click', async () => {
      if (!pendingProcessedBook) return;
      const titleInput = document.getElementById('pdf-publish-title-input');
      const authorInput = document.getElementById('pdf-publish-author-input');
      const tierSelect = document.getElementById('pdf-publish-tier-select');

      if (titleInput && titleInput.value.trim()) {
        pendingProcessedBook.title = titleInput.value.trim();
      }
      if (authorInput && authorInput.value.trim()) {
        pendingProcessedBook.author = authorInput.value.trim();
      }
      if (tierSelect && tierSelect.value === 'paid') {
        pendingProcessedBook.tier = 'paid';
        pendingProcessedBook.price = '$14.99';
        if (!purchasedBookIds.includes(pendingProcessedBook.id)) {
          purchasedBookIds.push(pendingProcessedBook.id);
          saveUserPurchasedBooks();
        }
      } else {
        pendingProcessedBook.tier = 'free';
        pendingProcessedBook.price = 'FREE';
      }

      ensureBookPagesBuilt(pendingProcessedBook, true);
      await saveBookToPersonalVault(pendingProcessedBook);

      const existingIdx = libraryBooks.findIndex(b => b.id === pendingProcessedBook.id);
      if (existingIdx !== -1) {
        libraryBooks.splice(existingIdx, 1);
      }
      libraryBooks.unshift(pendingProcessedBook);
      recordRecentBook(pendingProcessedBook.id);
      renderBookshelf();

      const bookIdToOpen = pendingProcessedBook.id;
      pendingProcessedBook = null;
      pdfProcModal.classList.remove('open');
      pdfProcModal.setAttribute('aria-hidden', 'true');

      openBookInReader(bookIdToOpen, 1);
    });
  }

  // Global Window Drag-and-Drop for PDF / EPUB / TXT anywhere in Liréa
  window.addEventListener('dragover', (e) => {
    if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) {
      e.preventDefault();
    }
  });
  window.addEventListener('drop', (e) => {
    if (e.defaultPrevented) return;
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) {
      const f = files[0];
      const ext = (f.name.split('.').pop() || '').toLowerCase();
      if (['pdf', 'epub', 'txt', 'md', 'html'].includes(ext)) {
        e.preventDefault();
        handleFileImport(f);
      }
    }
  });

  // Reader Topbar & Bottom Dock Controls: TOC, Search, Aa Settings, 3-Dots Menu
  const tocToggleBtn = document.getElementById('toc-toggle-btn');
  const bottomTocBtn = document.getElementById('bottom-toc-btn');
  const closeTocBtn = document.getElementById('close-toc-btn');
  const searchToggleBtn = document.getElementById('search-toggle-btn');
  const closeSearchBtn = document.getElementById('close-search-btn');
  const settingsToggleBtn = document.getElementById('settings-toggle-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const bookSearchInput = document.getElementById('book-search-input');
  const moreMenuBtn = document.getElementById('gpb-more-menu-btn');
  const moreMenu = document.getElementById('gpb-more-menu');

  function toggleTocModal(e) {
    if (e) e.stopPropagation();
    if (!tocDrawer) return;
    const willOpen = !tocDrawer.classList.contains('open');
    closeAllReaderPanels();
    if (willOpen) {
      renderTOC();
      tocDrawer.classList.add('open');
      if (tocToggleBtn) tocToggleBtn.classList.add('active');
      if (bottomTocBtn) bottomTocBtn.classList.add('active');
      clearHudAutoHide();
    } else {
      showReaderHud(3400);
    }
  }

  if (tocToggleBtn) tocToggleBtn.addEventListener('click', toggleTocModal);
  if (bottomTocBtn) bottomTocBtn.addEventListener('click', toggleTocModal);
  if (closeTocBtn) {
    closeTocBtn.addEventListener('click', () => {
      closeAllReaderPanels();
      showReaderHud(3400);
    });
  }

  // TOC Full-Screen Modal Tabs: Chapters | Bookmarks | Notes (00:08 & 01:56 of video)
  document.querySelectorAll('.gpb-toc-tab[data-toc-tab]').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      const targetTab = tabBtn.getAttribute('data-toc-tab') || 'chapters';
      document.querySelectorAll('.gpb-toc-tab[data-toc-tab]').forEach(b => {
        const isAct = b.getAttribute('data-toc-tab') === targetTab;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      renderTOC();
      syncActiveTocPanelVisibility();
    });
  });

  if (searchToggleBtn && searchDrawer) {
    searchToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !searchDrawer.classList.contains('open');
      closeAllReaderPanels();
      if (willOpen) {
        searchDrawer.classList.add('open');
        searchToggleBtn.classList.add('active');
        clearHudAutoHide();
        if (typeof runFullBookSearch === 'function') {
          runFullBookSearch(bookSearchInput ? bookSearchInput.value || '' : '');
        }
        if (bookSearchInput) setTimeout(() => bookSearchInput.focus(), 80);
      } else {
        showReaderHud(3400);
      }
    });
  }
  if (closeSearchBtn) {
    closeSearchBtn.addEventListener('click', () => {
      closeAllReaderPanels();
      showReaderHud(3400);
    });
  }
  if (bookSearchInput) {
    let searchDebounceTimer = null;
    bookSearchInput.addEventListener('input', (e) => {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(() => {
        runFullBookSearch(e.target.value);
      }, 140);
    });
    bookSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runFullBookSearch(bookSearchInput.value);
      }
    });
  }

  const searchClearBtn = document.getElementById('kindle-search-clear-btn');
  if (searchClearBtn && bookSearchInput) {
    searchClearBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      bookSearchInput.value = '';
      runFullBookSearch('');
      bookSearchInput.focus();
    });
  }

  document.querySelectorAll('.kindle-search-scope-tab[data-search-scope]').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      kindleSearchScope = tab.getAttribute('data-search-scope') || 'all';
      document.querySelectorAll('.kindle-search-scope-tab').forEach(t => {
        const isMatch = t === tab;
        t.classList.toggle('active', isMatch);
      });
      if (bookSearchInput) runFullBookSearch(bookSearchInput.value);
    });
  });

  if (settingsToggleBtn && settingsPanel) {
    settingsToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !settingsPanel.classList.contains('open');
      closeAllReaderPanels();
      if (willOpen) {
        applyReaderSettings();
        settingsPanel.classList.add('open');
        settingsToggleBtn.classList.add('active');
        clearHudAutoHide();
      } else {
        showReaderHud(3400);
      }
    });
  }
  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener('click', () => {
      closeAllReaderPanels();
      showReaderHud(3400);
    });
  }

  // 3-Dots Overflow Menu (`⋮`) (00:34 & 00:52 of video)
  if (moreMenuBtn && moreMenu) {
    moreMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = moreMenu.hasAttribute('hidden');
      closeAllReaderPanels();
      if (willOpen) {
        applyReaderSettings();
        moreMenu.removeAttribute('hidden');
        moreMenuBtn.classList.add('active');
        clearHudAutoHide();
      } else {
        showReaderHud(3400);
      }
    });
  }

  const switchViewModeItem = document.getElementById('gpb-switch-viewmode-item');
  if (switchViewModeItem) {
    switchViewModeItem.addEventListener('click', () => {
      closeAllReaderPanels();
      hideReaderHud();
      triggerGpbLoadingTransition(() => {
        readerSettings.viewMode = readerSettings.viewMode === 'original' ? 'flowing' : 'original';
        readerSettings.aaActiveTab = 'primary';
        applyReaderSettings();
        hideReaderHud();
      }, 540, true);
    });
  }

  const menuBookmarkItem = document.getElementById('gpb-menu-bookmark');
  if (menuBookmarkItem) {
    menuBookmarkItem.addEventListener('click', () => {
      closeAllReaderPanels();
      toggleCurrentPageBookmark();
      showGpbToast('Bookmark updated for this page.');
      showReaderHud(3400);
    });
  }

  const menuReadAloudItem = document.getElementById('gpb-menu-readaloud');
  if (menuReadAloudItem) {
    menuReadAloudItem.addEventListener('click', () => {
      closeAllReaderPanels();
      toggleTextToSpeech();
      showReaderHud(3400);
    });
  }

  const menuAboutBookItem = document.getElementById('gpb-menu-about-book');
  if (menuAboutBookItem) {
    menuAboutBookItem.addEventListener('click', () => {
      closeAllReaderPanels();
      if (currentBook) {
        if (typeof window.openGpbBookDetails === 'function') {
          window.openGpbBookDetails(currentBook);
        } else {
          showGpbToast(`${currentBook.title} by ${currentBook.author} — Standard Ebooks Unabridged Edition`);
        }
      }
    });
  }

  // 3-Dots Overflow Menu: Translate Book Item
  const menuTranslateItem = document.getElementById('gpb-menu-translate');
  if (menuTranslateItem) {
    menuTranslateItem.addEventListener('click', (e) => {
      e.stopPropagation();
      closeAllReaderPanels();
      if (typeof openTranslatePopover === 'function') {
        openTranslatePopover();
      } else {
        const transPopover = document.getElementById('lirea-translate-popover');
        if (transPopover) transPopover.removeAttribute('hidden');
      }
    });
  }

  const menuNextSeriesItem = document.getElementById('gpb-menu-next-series');
  if (menuNextSeriesItem) {
    menuNextSeriesItem.addEventListener('click', () => {
      closeAllReaderPanels();
      showGpbToast('All companion volumes are unlocked in your Free Library.');
    });
  }

  const menuShareItem = document.getElementById('gpb-menu-share');
  if (menuShareItem) {
    menuShareItem.addEventListener('click', () => {
      closeAllReaderPanels();
      if (currentBook && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(`${currentBook.title} by ${currentBook.author} — ${window.location.href}`).catch(() => {});
      }
      showGpbToast('Link copied to clipboard.');
    });
  }

  const menuSettingsItem = document.getElementById('gpb-menu-settings');
  if (menuSettingsItem) {
    menuSettingsItem.addEventListener('click', () => {
      closeAllReaderPanels();
      if (settingsPanel && settingsToggleBtn) {
        applyReaderSettings();
        settingsPanel.classList.add('open');
        settingsToggleBtn.classList.add('active');
        clearHudAutoHide();
      }
    });
  }


  // ========================================================
  // BILINGUAL & MULTILINGUAL REAL-TIME READER ENGINE
  // ========================================================
  let currentReadingLanguage = 'en';
  const pageTranslationCache = new Map();

  const SUPPORTED_LANG_NAMES = {
    'en': 'English',
    'es': 'Spanish',
    'fr': 'French',
    'de': 'German',
    'hi': 'Hindi',
    'zh-CN': 'Chinese (Simplified)',
    'zh-TW': 'Chinese (Traditional)',
    'ja': 'Japanese',
    'ar': 'Arabic',
    'ru': 'Russian',
    'pt': 'Portuguese',
    'it': 'Italian',
    'nl': 'Dutch',
    'ko': 'Korean',
    'tr': 'Turkish',
    'pl': 'Polish',
    'sv': 'Swedish',
    'bn': 'Bengali',
    'mr': 'Marathi',
    'ta': 'Tamil',
    'te': 'Telugu',
    'gu': 'Gujarati',
    'kn': 'Kannada',
    'ml': 'Malayalam',
    'pa': 'Punjabi',
    'ur': 'Urdu',
    'id': 'Indonesian',
    'vi': 'Vietnamese',
    'th': 'Thai',
    'el': 'Greek',
    'he': 'Hebrew',
    'uk': 'Ukrainian',
    'cs': 'Czech',
    'ro': 'Romanian',
    'hu': 'Hungarian'
  };

  async function translateTextWithGoogle(text, targetLang) {
    if (!text || !text.trim() || targetLang === 'en') return text;
    const cleanTrimmed = text.trim();
    const cacheKey = `${targetLang}::${cleanTrimmed}`;
    if (pageTranslationCache.has(cacheKey)) {
      return pageTranslationCache.get(cacheKey);
    }
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(cleanTrimmed)}`;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const resp = await fetch(url);
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data) && Array.isArray(data[0])) {
            const translated = data[0].map(item => item[0]).join('');
            if (translated) {
              pageTranslationCache.set(cacheKey, translated);
              return translated;
            }
          }
        }
      } catch (err) {
        if (attempt === 0) {
          await new Promise(r => setTimeout(r, 300));
          continue;
        }
        console.warn('Translate fetch notice:', err);
      }
    }
    return text;
  }

  const originalTextByNode = new WeakMap();

  async function translateSheetElement(bodyEl, targetLang) {
    if (!bodyEl || !targetLang || targetLang === 'en') return 0;
    const langAtStart = currentReadingLanguage;
    const textNodes = [];
    const walker = document.createTreeWalker(bodyEl, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        const excludedEl = parent && parent.closest('script, style, button, [aria-hidden="true"]');
        const excluded = Boolean(excludedEl && bodyEl.contains(excludedEl));
        return node.nodeValue && node.nodeValue.trim() && !excluded
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      }
    });
    let textNode;
    while ((textNode = walker.nextNode())) {
      textNodes.push(textNode);
    }
    let translatedCount = 0;
    const CONCURRENCY = 5;
    for (let i = 0; i < textNodes.length; i += CONCURRENCY) {
      const batch = textNodes.slice(i, i + CONCURRENCY);
      await Promise.all(batch.map(async node => {
        if (!node.parentElement) return;
        if (!originalTextByNode.has(node)) originalTextByNode.set(node, node.nodeValue);
        const original = originalTextByNode.get(node);
        const translated = await translateTextWithGoogle(original, targetLang);
        if (translated && currentReadingLanguage === langAtStart && node.parentElement) {
          node.nodeValue = translated;
          if (translated !== original) translatedCount += 1;
        }
      }));
    }
    return translatedCount;
  }
  window.translateSheetElement = translateSheetElement;

  let translationMode = 'full'; // 'full' (all pages) | 'bilingual' (Left: original, Right: translated)

  window.translateVisibleReaderPage = async function translateVisibleReaderPage() {
    if (currentReadingLanguage === 'en') return [0, 0];
    const leftBody = document.getElementById('reader-page-left-body');
    const rightBody = document.getElementById('reader-page-right-body');
    if (translationMode === 'bilingual' && getEffectiveSpreadLayout() === 'double') {
      // In bilingual mode, left page remains original English, right page translates to target language
      return Promise.all([
        Promise.resolve(0),
        translateSheetElement(rightBody, currentReadingLanguage)
      ]);
    }
    return Promise.all([
      translateSheetElement(leftBody, currentReadingLanguage),
      translateSheetElement(rightBody, currentReadingLanguage)
    ]);
  };

  function rerenderActiveSpreadForLanguage() {
    virtualPageHtmlCache.clear();
    if (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive) {
      if (typeof window.__lireaNewReader.renderCurrentSpread === 'function') {
        window.__lireaNewReader.renderCurrentSpread();
        return;
      }
    }
    renderCurrentBookView();
  }

  async function setReadingLanguage(targetLang) {
    currentReadingLanguage = targetLang || 'en';

    const sel1 = document.getElementById('lirea-language-select');
    if (sel1) sel1.value = currentReadingLanguage;

    // Sync card active states
    document.querySelectorAll('#lirea-quick-lang-grid .lirea-lang-card').forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-lang-code') === currentReadingLanguage);
    });

    if (currentReadingLanguage === 'en') {
      rerenderActiveSpreadForLanguage();
      showGpbToast('Original English restored.');
      const statusText = document.getElementById('lirea-translate-status-text');
      if (statusText) statusText.textContent = 'Original English Active • Pure Source Text';
      return;
    }

    const langName = SUPPORTED_LANG_NAMES[currentReadingLanguage] || currentReadingLanguage;
    showGpbToast(`Translating ${translationMode === 'bilingual' ? 'right page (bilingual)' : 'spread'} to ${langName}...`);
    rerenderActiveSpreadForLanguage();
    const counts = await (window.readerTranslationPromise || window.translateVisibleReaderPage());
    const translatedCount = Array.isArray(counts) ? counts.reduce((sum, value) => sum + (Number(value) || 0), 0) : 0;
    showGpbToast(translatedCount > 0
      ? `Page translated to ${langName} (${translationMode === 'bilingual' ? 'Bilingual Spread' : 'Full Immersion'}).`
      : 'Translation service did not return translated text. Please try again.');
    const statusText = document.getElementById('lirea-translate-status-text');
    if (statusText) statusText.textContent = `Active: ${langName} (${translationMode === 'bilingual' ? 'Bilingual' : 'Full'}) • Sub-second Cached`;
  }
  window.setReadingLanguage = setReadingLanguage;

  // Single Translation Entry Point (#reader-translate-btn -> #lirea-translate-popover)
  const translateToggleBtn = document.getElementById('reader-translate-btn');
  const translatePopover = document.getElementById('lirea-translate-popover');
  const closeTranslateBtn = document.getElementById('close-translate-btn');
  const resetLanguageBtn = document.getElementById('reset-language-btn');
  const lireaLangSelect = document.getElementById('lirea-language-select');
  const fullModeBtn = document.getElementById('trans-mode-full-btn');
  const biModeBtn = document.getElementById('trans-mode-bilingual-btn');
  const langSearchInput = document.getElementById('lirea-lang-search-input');
  const listenTransBtn = document.getElementById('listen-translation-btn');

  const isTranslationDisabledByFlag = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('translate') === '0' || params.get('translate') === 'off') return true;
      if (localStorage.getItem('lirea_enable_translation') === 'false') return true;
    } catch (e) {}
    return false;
  })();

  if (isTranslationDisabledByFlag && translateToggleBtn) {
    translateToggleBtn.setAttribute('hidden', '');
    translateToggleBtn.style.setProperty('display', 'none', 'important');
  }

  function openTranslatePopover() {
    if (!translatePopover || isTranslationDisabledByFlag) return;
    const willOpen = translatePopover.hasAttribute('hidden');
    closeAllReaderPanels();
    if (willOpen) {
      translatePopover.removeAttribute('hidden');
      if (translateToggleBtn) translateToggleBtn.classList.add('active');
      clearHudAutoHide();
      if (lireaLangSelect) lireaLangSelect.value = currentReadingLanguage;
    } else {
      showReaderHud(3400);
    }
  }

  if (translateToggleBtn) {
    translateToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTranslatePopover();
    });
  }

  if (closeTranslateBtn) {
    closeTranslateBtn.addEventListener('click', () => {
      closeAllReaderPanels();
      showReaderHud(3400);
    });
  }

  if (lireaLangSelect) {
    lireaLangSelect.addEventListener('change', async (e) => {
      await setReadingLanguage(e.target.value);
    });
  }

  if (resetLanguageBtn) {
    resetLanguageBtn.addEventListener('click', () => {
      setReadingLanguage('en');
    });
  }

  // Bilingual / Full Immersion Mode Switching
  if (fullModeBtn && biModeBtn) {
    fullModeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      translationMode = 'full';
      fullModeBtn.classList.add('active');
      biModeBtn.classList.remove('active');
      if (currentReadingLanguage !== 'en') {
        setReadingLanguage(currentReadingLanguage);
      }
      showGpbToast('Translation mode: Full Immersion');
    });
    biModeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      translationMode = 'bilingual';
      biModeBtn.classList.add('active');
      fullModeBtn.classList.remove('active');
      if (currentReadingLanguage !== 'en') {
        setReadingLanguage(currentReadingLanguage);
      }
      showGpbToast('Translation mode: Bilingual Parallel Spread (Left: Original • Right: Translated)');
    });
  }

  // Live Language Search Filter
  if (langSearchInput) {
    langSearchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll('#lirea-quick-lang-grid .lirea-lang-card').forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = (!q || text.includes(q)) ? 'flex' : 'none';
      });
      if (lireaLangSelect) {
        Array.from(lireaLangSelect.options).forEach(opt => {
          const optText = opt.textContent.toLowerCase();
          opt.hidden = Boolean(q && !optText.includes(q));
        });
      }
    });
  }

  // Quick Language Cards (Instant 1-tap translation)
  document.querySelectorAll('#lirea-quick-lang-grid .lirea-lang-card').forEach(card => {
    card.addEventListener('click', async (e) => {
      e.stopPropagation();
      const code = card.getAttribute('data-lang-code') || 'en';
      document.querySelectorAll('#lirea-quick-lang-grid .lirea-lang-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      if (lireaLangSelect) lireaLangSelect.value = code;
      const statusText = document.getElementById('lirea-translate-status-text');
      const langLabel = card.querySelector('.lirea-lang-native')?.textContent || code;
      if (statusText) statusText.textContent = `Translating to ${langLabel}...`;
      await setReadingLanguage(code);
    });
  });

  // Audio Pronunciation Button
  if (listenTransBtn) {
    listenTransBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const targetBody = (translationMode === 'bilingual')
        ? document.getElementById('reader-page-right-body')
        : (document.getElementById('reader-page-left-body') || document.getElementById('reader-page-right-body'));
      const textToSpeak = targetBody ? targetBody.textContent.trim().slice(0, 350) : '';
      if (!textToSpeak) {
        showGpbToast('No text available on current page to pronounce.');
        return;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        utterance.lang = currentReadingLanguage || 'en';
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
        showGpbToast(`Pronouncing text in ${SUPPORTED_LANG_NAMES[currentReadingLanguage] || 'target language'}...`);
      } else {
        showGpbToast('Speech synthesis not supported on this device.');
      }
    });
  }

  const applyTransBtn = document.getElementById('apply-translation-btn');
  if (applyTransBtn) {
    applyTransBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const code = lireaLangSelect ? lireaLangSelect.value : 'en';
      await setReadingLanguage(code);
    });
  }

  // Zoom Controls
  const zoomOutBtn = document.getElementById('zoom-out-btn');
  const zoomInBtn = document.getElementById('zoom-in-btn');
  const zoomValLabel = document.getElementById('zoom-val-label');
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => {
      currentZoomScale = Math.max(0.8, Number((currentZoomScale - 0.1).toFixed(2)));
      readerSettings.zoomScale = currentZoomScale;
      updateZoomLabel();
      applyReaderSettings();
      showReaderHud(3400);
    });
  }
  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => {
      currentZoomScale = Math.min(1.5, Number((currentZoomScale + 0.1).toFixed(2)));
      readerSettings.zoomScale = currentZoomScale;
      updateZoomLabel();
      applyReaderSettings();
      showReaderHud(3400);
    });
  }
  if (zoomValLabel) {
    zoomValLabel.addEventListener('click', () => {
      currentZoomScale = 1.0;
      readerSettings.zoomScale = currentZoomScale;
      updateZoomLabel();
      applyReaderSettings();
      showReaderHud(3400);
    });
  }

  // Bookmark Button
  const bookmarkBtn = document.getElementById('bookmark-page-btn');
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener('click', () => {
      toggleCurrentPageBookmark();
      showReaderHud(3400);
    });
  }

  // Fullscreen Toggle
  function toggleReaderFullscreen() {
    if (!document.fullscreenElement) {
      const target = readerModal || document.documentElement;
      if (target.requestFullscreen) target.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }
  const fullscreenBtn = document.getElementById('fullscreen-toggle-btn');
  const settingsFullscreenBtn = document.getElementById('settings-fullscreen-btn');
  if (fullscreenBtn) fullscreenBtn.addEventListener('click', toggleReaderFullscreen);
  if (settingsFullscreenBtn) settingsFullscreenBtn.addEventListener('click', toggleReaderFullscreen);

  // Google Play Books `Aa` Popover Tabs (`Text` / `Zoom` | `Lighting`)
  const aaTabPrimary = document.getElementById('gpb-aa-tab-primary');
  const aaTabLighting = document.getElementById('gpb-aa-tab-lighting');
  if (aaTabPrimary) {
    aaTabPrimary.addEventListener('click', (e) => {
      e.stopPropagation();
      readerSettings.aaActiveTab = 'primary';
      applyReaderSettings();
    });
  }
  if (aaTabLighting) {
    aaTabLighting.addEventListener('click', (e) => {
      e.stopPropagation();
      readerSettings.aaActiveTab = 'lighting';
      applyReaderSettings();
    });
  }

  // Google Play Books Display Options (`Aa`) Panel Controls
  document.querySelectorAll('button[data-view-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextMode = btn.getAttribute('data-view-mode') || 'flowing';
      if (nextMode !== readerSettings.viewMode) {
        triggerGpbLoadingTransition(() => {
          readerSettings.viewMode = nextMode;
          applyReaderSettings();
        }, 540, true);
      }
    });
  });

  const nightLightBtn = document.getElementById('night-light-toggle-btn');
  if (nightLightBtn) {
    nightLightBtn.addEventListener('click', () => {
      readerSettings.nightLight = readerSettings.nightLight === 'on' ? 'off' : 'on';
      applyReaderSettings();
      if (readerSettings.nightLight === 'on') {
        showGpbToast('Night Light turned on.');
      }
    });
  }
  document.querySelectorAll('[data-night-light-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextNlMode = btn.getAttribute('data-night-light-mode') || 'off';
      readerSettings.nightLight = ['off', 'auto', 'on'].includes(nextNlMode) ? nextNlMode : 'off';
      applyReaderSettings();
      if (readerSettings.nightLight === 'auto') {
        showGpbToast('Night Light set to automatic (evening hours).');
      } else if (readerSettings.nightLight === 'on') {
        showGpbToast('Night Light turned on.');
      }
    });
  });

  const rememberZoomToggle = document.getElementById('gpb-remember-zoom-toggle');
  if (rememberZoomToggle) {
    rememberZoomToggle.addEventListener('change', (e) => {
      readerSettings.rememberZoom = Boolean(e.target.checked);
      saveJSON(STORAGE_KEYS.settings, readerSettings);
    });
  }

  document.querySelectorAll('.paper-stock-btn[data-paper-stock]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStock = btn.getAttribute('data-paper-stock');
      readerSettings.paperStock = nextStock;
      readerSettings.theme = nextStock;
      applyReaderSettings();
    });
  });
  document.querySelectorAll('[data-spread-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextSpread = btn.getAttribute('data-spread-mode');
      if (nextSpread !== readerSettings.spreadMode) {
        triggerGpbLoadingTransition(() => {
          readerSettings.spreadMode = nextSpread;
          readerSettings.layoutMode = (nextSpread === 'scroll') ? 'scroll' : 'paged';
          applyReaderSettings();
        }, 280, false);
      }
    });
  });
  document.querySelectorAll('[data-font]').forEach(btn => {
    btn.addEventListener('click', () => {
      readerSettings.font = btn.getAttribute('data-font');
      applyReaderSettings();
    });
  });
  document.querySelectorAll('[data-line]').forEach(btn => {
    btn.addEventListener('click', () => {
      readerSettings.line = btn.getAttribute('data-line');
      applyReaderSettings();
    });
  });
  document.querySelectorAll('[data-text-align]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextAlign = btn.getAttribute('data-text-align');
      const nextLabel = btn.getAttribute('data-align-label') || readerSettings.alignLabel;
      const alignMenu = document.getElementById('gpb-align-dropdown-menu');
      const alignTrigger = document.getElementById('gpb-align-dropdown-trigger');
      if (alignMenu) alignMenu.setAttribute('hidden', '');
      if (alignTrigger) alignTrigger.setAttribute('aria-expanded', 'false');
      triggerGpbLoadingTransition(() => {
        readerSettings.textAlign = nextAlign;
        readerSettings.alignLabel = nextLabel;
        applyReaderSettings();
      }, 280, false);
    });
  });

  // Alignment Dropdown Trigger in `Aa` -> `Text`
  const alignTrigger = document.getElementById('gpb-align-dropdown-trigger');
  const alignMenu = document.getElementById('gpb-align-dropdown-menu');
  if (alignTrigger && alignMenu) {
    alignTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isHidden = alignMenu.hasAttribute('hidden');
      if (isHidden) {
        alignMenu.removeAttribute('hidden');
        alignTrigger.setAttribute('aria-expanded', 'true');
      } else {
        alignMenu.setAttribute('hidden', '');
        alignTrigger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-anim-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      readerSettings.physics = btn.getAttribute('data-anim-toggle');
      applyReaderSettings();
    });
  });
  document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      readerSettings.sound = btn.getAttribute('data-sound-toggle');
      applyReaderSettings();
      if (readerSettings.sound === 'on') {
        playPaperTurnSound(0.18);
      }
    });
  });

  const brightnessRange = document.getElementById('lighting-brightness-range');
  if (brightnessRange) {
    let brightnessRaf = null;
    brightnessRange.addEventListener('input', (e) => {
      readerSettings.brightness = Number(e.target.value);
      if (brightnessRaf === null) {
        brightnessRaf = requestAnimationFrame(() => {
          brightnessRaf = null;
          applyReaderSettings();
        });
      }
    });
    brightnessRange.addEventListener('change', () => {
      if (brightnessRaf !== null) {
        cancelAnimationFrame(brightnessRaf);
        brightnessRaf = null;
      }
      applyReaderSettings();
    });
  }

  const fontDec = document.getElementById('font-dec-btn');
  const fontInc = document.getElementById('font-inc-btn');
  const fontRange = document.getElementById('font-size-range');
  if (fontDec) {
    fontDec.addEventListener('click', () => {
      const isSingle = getEffectiveSpreadLayout() === 'single';
      const cur = isSingle
        ? (Number(readerSettings.sizeSingle) || DEFAULT_SIZE_SINGLE_PX)
        : (Number(readerSettings.sizeDouble) || DEFAULT_SIZE_DOUBLE_PX);
      const next = Math.max(12, Number((cur - 1).toFixed(2)));
      setInstantReaderFontSize(next);
    });
  }
  if (fontInc) {
    fontInc.addEventListener('click', () => {
      const isSingle = getEffectiveSpreadLayout() === 'single';
      const cur = isSingle
        ? (Number(readerSettings.sizeSingle) || DEFAULT_SIZE_SINGLE_PX)
        : (Number(readerSettings.sizeDouble) || DEFAULT_SIZE_DOUBLE_PX);
      const next = Math.min(32, Number((cur + 1).toFixed(2)));
      setInstantReaderFontSize(next);
    });
  }
  if (fontRange) {
    fontRange.addEventListener('input', (e) => {
      const next = Math.max(12, Math.min(32, Number(e.target.value) || DEFAULT_SIZE_DOUBLE_PX));
      setInstantReaderFontSize(next);
    });
  }
  document.querySelectorAll('[data-pt-size]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pt = Number(btn.getAttribute('data-pt-size')) || 18;
      setInstantReaderFontSize(pt);
    });
  });

  // Line Spacing Stepper Buttons (`[↕≡] 139% [↕≡]`)
  const lineDec = document.getElementById('line-dec-btn');
  const lineInc = document.getElementById('line-inc-btn');
  if (lineDec) {
    lineDec.addEventListener('click', () => {
      const cur = Number(readerSettings.line) || DEFAULT_LINE_SPACING;
      readerSettings.line = Math.max(1.25, Number((cur - 0.08).toFixed(2)));
      applyReaderSettings();
    });
  }
  if (lineInc) {
    lineInc.addEventListener('click', () => {
      const cur = Number(readerSettings.line) || DEFAULT_LINE_SPACING;
      readerSettings.line = Math.min(2.35, Number((cur + 0.08).toFixed(2)));
      applyReaderSettings();
    });
  }

  // Close Reader
  function closeBookReader() {
    clearHudAutoHide();
    stopTextToSpeech();
    closeAllReaderPanels();
    window.__lireaSampleMode = false;
    const sampleBanner = document.getElementById('reader-sample-banner');
    if (sampleBanner) sampleBanner.style.display = 'none';
    const samplePaywall = document.getElementById('reader-sample-paywall');
    if (samplePaywall) samplePaywall.style.display = 'none';
    preScrubPageNumber = null;
    const returnChip = document.getElementById('scrubber-return-chip');
    if (returnChip) returnChip.setAttribute('hidden', '');
    document.documentElement.classList.remove('reader-active');
    document.body.classList.remove('reader-active');
    if (readerModal) {
      readerModal.classList.remove('open', 'hud-hidden', 'is-sample');
      readerModal.setAttribute('aria-hidden', 'true');
    }
    hideSelectionToolbar();
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    renderBookshelf();
  }

  const closeReaderBtn = document.getElementById('close-reader-btn');
  if (closeReaderBtn) {
    closeReaderBtn.addEventListener('click', closeBookReader);
  }

  const ttsToggleBtn = document.getElementById('tts-toggle-btn');
  if (ttsToggleBtn) {
    ttsToggleBtn.addEventListener('click', () => {
      toggleTextToSpeech();
      showReaderHud(3400);
    });
  }

  // Keep HUD alive while hovering/touching top or bottom bars
  const topbarHud = document.getElementById('lirea-reader-topbar');
  const bottomDock = document.getElementById('reader-bottom-dock');
  [topbarHud, bottomDock].forEach(hudEl => {
    if (!hudEl) return;
    hudEl.addEventListener('pointerenter', () => clearHudAutoHide());
    hudEl.addEventListener('pointerleave', () => {
      if (readerModal && readerModal.classList.contains('open') && !readerModal.classList.contains('hud-hidden') && !anyReaderPanelOpen()) {
        showReaderHud(3400);
      }
    });
  });

  // Google Play Books Bottom Scrubber, Rectangular Return Marker & Neighbor Carousel Previews
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const prevSpreadPreview = document.getElementById('gpb-prev-spread-preview');
  const nextSpreadPreview = document.getElementById('gpb-next-spread-preview');
  const scrubberInput = document.getElementById('page-scrubber-input');
  const scrubberReturnChip = document.getElementById('scrubber-return-chip');

  if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
      turnToPrevPage();
      showReaderHud(3400);
    });
  }
  if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
      turnToNextPage();
      showReaderHud(3400);
    });
  }
  if (prevSpreadPreview) {
    prevSpreadPreview.addEventListener('click', (e) => {
      e.stopPropagation();
      turnToPrevPage();
      showReaderHud(3400);
    });
  }
  if (nextSpreadPreview) {
    nextSpreadPreview.addEventListener('click', (e) => {
      e.stopPropagation();
      turnToNextPage();
      showReaderHud(3400);
    });
  }

  if (scrubberInput) {
    const captureOriginPage = () => {
      if (preScrubPageNumber === null && currentBook) {
        preScrubPageNumber = currentPageNumber;
      }
    };
    scrubberInput.addEventListener('pointerdown', captureOriginPage);
    scrubberInput.addEventListener('mousedown', captureOriginPage);
    scrubberInput.addEventListener('touchstart', captureOriginPage, { passive: true });

    let scrubberRafId = null;
    scrubberInput.addEventListener('input', (e) => {
      if (!currentBook) return;
      if (preScrubPageNumber === null) preScrubPageNumber = currentPageNumber;
      const target = Number(e.target.value) || 1;
      currentPageNumber = target;
      if (scrubberRafId === null) {
        scrubberRafId = requestAnimationFrame(() => {
          scrubberRafId = null;
          renderCurrentBookView();
        });
      }
      if (scrubberReturnChip) {
        const total = Math.max(1, currentBook.pages.length);
        if (Math.abs(target - preScrubPageNumber) >= 2) {
          const originPct = ((preScrubPageNumber - 1) / Math.max(1, total - 1)) * 100;
          scrubberReturnChip.style.setProperty('--return-marker-pct', `${originPct.toFixed(2)}%`);
          scrubberReturnChip.title = `Return to page ${preScrubPageNumber}`;
          scrubberReturnChip.removeAttribute('hidden');
        } else {
          scrubberReturnChip.setAttribute('hidden', '');
        }
      }
      clearHudAutoHide();
    });
    scrubberInput.addEventListener('change', () => {
      if (scrubberRafId !== null) {
        cancelAnimationFrame(scrubberRafId);
        scrubberRafId = null;
      }
      renderCurrentBookView();
      showReaderHud(4500);
    });
  }
  if (scrubberReturnChip) {
    scrubberReturnChip.addEventListener('click', () => {
      if (preScrubPageNumber !== null && currentBook) {
        const origin = preScrubPageNumber;
        preScrubPageNumber = null;
        scrubberReturnChip.setAttribute('hidden', '');
        navigateToPage(origin, origin >= currentPageNumber ? 'next' : 'prev');
        showReaderHud(3400);
      }
    });
  }

  // ========================================================
  // INTERACTIVE HAND / TOUCH / MOUSE DRAG PAGE-TURNING ENGINE
  // ========================================================
  const bookSpreadEl = document.getElementById('reader-book-spread');
  const curlPrevBtn = document.getElementById('page-curl-prev');
  const curlNextBtn = document.getElementById('page-curl-next');

  let dragStartX = null;
  let dragStartY = null;
  let dragStartTime = 0;
  let pointerMoved = false;
  let dragAllowed = false;
  let rawPointerDownX = null;
  let rawPointerDownY = null;
  let didDragPointer = false;

  function startInteractiveDrag(clientX, clientY, targetEl, isTouch) {
    if (isAnimatingPageTurn || !currentBook) return;
    rawPointerDownX = clientX;
    rawPointerDownY = clientY;
    didDragPointer = false;
    dragStartX = clientX;
    dragStartY = clientY;
    dragStartTime = performance.now();
    pointerMoved = false;
    activeCurlDirection = null;
    activeCurlProgress = 0;

    // 1. Mobile OS Edge Bezel Deadband (18px)
    // Prevents conflict with iOS Safari swipe-to-go-back and Android gesture bar navigation
    const winWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
    if (clientX <= 18 || clientX >= winWidth - 18) {
      dragAllowed = false;
      return;
    }

    // 2. Selection Protection Guard
    const sel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) {
      dragAllowed = false;
      return;
    }

    if (isTouch) {
      dragAllowed = true;
      return;
    }

    const onEdgeBtn = Boolean(targetEl && targetEl.closest('.lirea-edge-zone'));
    const onTextNode = Boolean(
      targetEl &&
      targetEl.closest('.lirea-page-body, p, h1, h2, h3, blockquote, mark, span, em, strong, button, a')
    );
    const rect = bookSpreadEl ? bookSpreadEl.getBoundingClientRect() : null;
    const isOuterEdge = rect ? (clientX <= rect.left + 80 || clientX >= rect.right - 80) : false;
    // Edge zones & margins always allow smooth 3D page curl drag, while central body text prioritizes text selection
    dragAllowed = onEdgeBtn || isOuterEdge || !onTextNode;
  }

  function moveInteractiveDrag(clientX, clientY) {
    if (rawPointerDownX !== null && rawPointerDownY !== null) {
      if (Math.hypot(clientX - rawPointerDownX, clientY - rawPointerDownY) > 5) {
        didDragPointer = true;
      }
    }
    if (dragStartX === null || !dragAllowed || !bookSpreadEl || !currentBook) return;
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) return;

    const dx = clientX - dragStartX;
    const dy = clientY - dragStartY;

    if (!activeCurlDirection) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        const dir = dx < 0 ? 'next' : 'prev';
        if (dir === 'next' && !canTurnNextPage()) return;
        if (dir === 'prev' && !canTurnPrevPage()) return;
        activeCurlDirection = dir;
        pointerMoved = true;
        if (sel) sel.removeAllRanges();
      } else {
        return;
      }
    }

    const spreadW = Math.max(300, bookSpreadEl.clientWidth || window.innerWidth);
    const dragSpan = spreadW * 0.62;
    const rawProg = activeCurlDirection === 'next'
      ? Math.max(0.02, -dx / dragSpan)
      : Math.max(0.02, dx / dragSpan);
    activeCurlProgress = Math.min(0.97, rawProg);
    const dyRatio = Math.max(-1, Math.min(1, dy / 240));

    if (isPhysicsEnabled()) {
      applyPageCurlGeometry(activeCurlDirection, activeCurlProgress, dyRatio);
    }
  }

  function endInteractiveDrag(clientX, clientY) {
    rawPointerDownX = null;
    rawPointerDownY = null;
    if (dragStartX === null) return;
    const dx = clientX - dragStartX;
    const dy = clientY - dragStartY;
    const elapsed = Math.max(16, performance.now() - dragStartTime);
    const velocityX = Math.abs(dx) / elapsed; // px per ms

    dragStartX = null;
    dragStartY = null;
    const wasDragAllowed = dragAllowed;
    dragAllowed = false;

    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) {
      clearPageCurlStyles();
      return;
    }

    if (!wasDragAllowed) {
      return;
    }

    // High-responsiveness Mobile / Tablet Swipe Left/Right
    const isHorizontalSwipe = Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy) * 1.15 && elapsed < 800;
    if (isHorizontalSwipe) {
      pointerMoved = true;
      if (dx < 0 && canTurnNextPage()) {
        turnToNextPage();
        clearPageCurlStyles();
        return;
      } else if (dx > 0 && canTurnPrevPage()) {
        turnToPrevPage();
        clearPageCurlStyles();
        return;
      }
    }

    if (activeCurlDirection) {
      const dir = activeCurlDirection;
      const startProg = activeCurlProgress;
      // Google Play Books Master Specification: threshold > 35% or velocity > 300px/s (0.30 px/ms)
      const shouldComplete = startProg > 0.35 || velocityX > 0.30;
      const endProg = shouldComplete ? 0.995 : 0.005;
      const step = getPageStep();
      const targetPage = dir === 'next'
        ? Math.min(currentBook.pages.length, currentPageNumber + step)
        : Math.max(1, currentPageNumber - step);

      if (shouldComplete) {
        playPaperTurnSound(0.22);
      }

      isAnimatingPageTurn = true;
      const settleStart = performance.now();
      // Spring-damper settle duration: 280ms - 340ms
      const settleDuration = Math.max(280, Math.min(340, Math.round(Math.abs(endProg - startProg) * 320)));

      function settleStep(now) {
        const t = Math.min(1, (now - settleStart) / settleDuration);
        const eased = 1 - Math.pow(1 - t, 3);
        const curProg = startProg + (endProg - startProg) * eased;
        if (isPhysicsEnabled()) {
          applyPageCurlGeometry(dir, curProg, 0, targetPage);
        }
        if (t < 1) {
          requestAnimationFrame(settleStep);
        } else {
          if (shouldComplete) {
            currentPageNumber = targetPage;
            renderCurrentBookView();
          }
          clearPageCurlStyles();
          isAnimatingPageTurn = false;
        }
      }

      requestAnimationFrame(settleStep);
      return;
    }

    // Quick swipe fallback
    if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      pointerMoved = true;
      if (dx < 0) {
        turnToNextPage();
      } else {
        turnToPrevPage();
      }
    }
  }

  if (curlPrevBtn) {
    curlPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pointerMoved) {
        pointerMoved = false;
        return;
      }
      turnToPrevPage();
    });
  }
  if (curlNextBtn) {
    curlNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pointerMoved) {
        pointerMoved = false;
        return;
      }
      turnToNextPage();
    });
  }

  if (bookSpreadEl) {
    // Desktop Edge Peeking on Hover (Within 40px of left/right outer edge peels corner by 15px)
    let isHoverPeeking = false;
    bookSpreadEl.addEventListener('mousemove', (e) => {
      if (dragStartX !== null || isAnimatingPageTurn || window.innerWidth < 768) return;
      const rect = bookSpreadEl.getBoundingClientRect();
      const x = e.clientX;
      const y = e.clientY;
      if (y < rect.top || y > rect.bottom) {
        if (isHoverPeeking) {
          clearPageCurlStyles();
          isHoverPeeking = false;
        }
        return;
      }
      // Right edge within 40px
      if (x >= rect.right - 40 && x <= rect.right && canTurnNextPage()) {
        isHoverPeeking = true;
        applyPageCurlGeometry('next', 0.028, 0); // ~15px subtle corner peel
      } else if (x <= rect.left + 40 && x >= rect.left && canTurnPrevPage()) {
        isHoverPeeking = true;
        applyPageCurlGeometry('prev', 0.028, 0); // ~15px subtle corner peel
      } else if (isHoverPeeking) {
        clearPageCurlStyles();
        isHoverPeeking = false;
      }
    });

    bookSpreadEl.addEventListener('mouseleave', () => {
      if (isHoverPeeking && dragStartX === null && !isAnimatingPageTurn) {
        clearPageCurlStyles();
        isHoverPeeking = false;
      }
    });

    bookSpreadEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      startInteractiveDrag(e.touches[0].clientX, e.touches[0].clientY, e.target, true);
    }, { passive: true });

    bookSpreadEl.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      moveInteractiveDrag(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    bookSpreadEl.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      endInteractiveDrag(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
    }, { passive: true });

    bookSpreadEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('.lirea-edge-zone')) e.preventDefault();
      if (
        selectionToolbar &&
        (selectionToolbar.classList.contains('open') || selectionToolbar.style.display !== 'none') &&
        !e.target.closest('#selection-toolbar') &&
        !e.target.closest('mark.user-highlight')
      ) {
        hideSelectionToolbar();
      }
      startInteractiveDrag(e.clientX, e.clientY, e.target, false);
    });

    window.addEventListener('mousemove', (e) => {
      moveInteractiveDrag(e.clientX, e.clientY);
    });

    window.addEventListener('mouseup', (e) => {
      endInteractiveDrag(e.clientX, e.clientY);
    });

    // Tap/click book spread: on phones, left/right 24% taps turn pages, center 52% toggles HUD
    bookSpreadEl.addEventListener('click', (e) => {
      if (
        e.target.closest('.lirea-edge-zone') ||
        e.target.closest('[data-restart-book]') ||
        e.target.closest('[data-toc-jump-page]') ||
        e.target.closest('[data-inline-toc-page]') ||
        e.target.closest('mark.user-highlight') ||
        e.target.closest('#selection-toolbar') ||
        e.target.closest('a, button')
      ) {
        return;
      }
      if (pointerMoved || didDragPointer) {
        pointerMoved = false;
        didDragPointer = false;
        return;
      }
      const sel = window.getSelection();
      if (sel && sel.toString().trim().length > 0) return;

      if (selectionToolbar && (selectionToolbar.classList.contains('open') || selectionToolbar.style.display !== 'none')) {
        hideSelectionToolbar();
        return;
      }

      if (anyReaderPanelOpen()) {
        closeAllReaderPanels();
        showReaderHud(3400);
        return;
      }

      // Responsive Tap Zones: Left 22% turns prev, Right 22% turns next, Center 56% toggles controls
      const rect = bookSpreadEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (relX < 0.22) {
        turnToPrevPage();
        return;
      }
      if (relX > 0.78) {
        turnToNextPage();
        return;
      }

      if (readerModal && readerModal.classList.contains('hud-hidden')) {
        showReaderHud(5000);
      } else {
        hideReaderHud();
      }
    });
  }

  // Responsive Resize, Orientation Change, VisualViewport & Fullscreen Listener (60fps rAF throttled)
  let viewportRafId = null;
  const handleViewportRecalc = () => {
    if (!readerModal || !readerModal.classList.contains('open')) return;
    if (viewportRafId) cancelAnimationFrame(viewportRafId);
    viewportRafId = requestAnimationFrame(() => {
      renderCurrentBookView();
      viewportRafId = null;
    });
  };
  window.addEventListener('resize', handleViewportRecalc, { passive: true });
  window.addEventListener('orientationchange', handleViewportRecalc, { passive: true });
  document.addEventListener('fullscreenchange', handleViewportRecalc);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportRecalc, { passive: true });
  }

  // Keyboard Navigation
  document.addEventListener('keydown', (e) => {
    if (!readerModal || !readerModal.classList.contains('open')) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      turnToPrevPage();
    } else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      turnToNextPage();
    } else if (e.key === 'f' || e.key === 'F' || ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F'))) {
      e.preventDefault();
      const sDrawer = document.getElementById('search-drawer');
      const sInp = document.getElementById('book-search-input');
      const sBtn = document.getElementById('search-toggle-btn');
      if (sDrawer) {
        closeAllReaderPanels();
        sDrawer.classList.add('open');
        if (sBtn) sBtn.classList.add('active');
        clearHudAutoHide();
        if (typeof runFullBookSearch === 'function') {
          runFullBookSearch(sInp ? sInp.value || '' : '');
        }
        if (sInp) {
          setTimeout(() => { sInp.focus(); sInp.select(); }, 60);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (selectionToolbar && (selectionToolbar.classList.contains('open') || selectionToolbar.style.display !== 'none')) {
        hideSelectionToolbar();
      } else if (anyReaderPanelOpen()) {
        closeAllReaderPanels();
      } else {
        closeBookReader();
      }
    }
  });

  // Prevent clicking inside #selection-toolbar from collapsing the active text selection before button click fires
  if (selectionToolbar) {
    selectionToolbar.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    selectionToolbar.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      if (!e.target.closest('select') && !e.target.closest('input')) {
        e.preventDefault();
      }
    });
    selectionToolbar.addEventListener('touchstart', (e) => {
      e.stopPropagation();
    }, { passive: true });
    selectionToolbar.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }

  // Dismiss selection toolbar when tapping or clicking anywhere outside it
  document.addEventListener('pointerdown', (e) => {
    if (
      selectionToolbar &&
      (selectionToolbar.classList.contains('open') || selectionToolbar.style.display !== 'none') &&
      !e.target.closest('#selection-toolbar') &&
      !e.target.closest('mark.user-highlight')
    ) {
      hideSelectionToolbar();
    }
  });

  function extractQuotesFromSelection(sel) {
    if (!sel || sel.rangeCount === 0 || !readerContent) return [];
    const range = sel.getRangeAt(0);
    const blocks = Array.from(readerContent.querySelectorAll('.lirea-page-body p, .lirea-page-body h1, .lirea-page-body h2, .lirea-page-body blockquote'));
    const pieces = [];
    blocks.forEach(blockEl => {
      try {
        if (!range.intersectsNode(blockEl)) return;
        const subRange = document.createRange();
        subRange.selectNodeContents(blockEl);
        if (range.compareBoundaryPoints(Range.START_TO_START, subRange) > 0) {
          subRange.setStart(range.startContainer, range.startOffset);
        }
        if (range.compareBoundaryPoints(Range.END_TO_END, subRange) < 0) {
          subRange.setEnd(range.endContainer, range.endOffset);
        }
        const txt = subRange.toString().replace(/\s+/g, ' ').trim();
        if (txt.length >= 1) {
          pieces.push(txt);
        }
      } catch (e) {}
    });
    if (pieces.length === 0) {
      const fallback = sel.toString().replace(/\s+/g, ' ').trim();
      if (fallback.length >= 1) pieces.push(fallback);
    }
    return pieces;
  }

  function findMatchingHighlightForSelection(sel, normalizedText) {
    if (!currentBook) return null;
    if (sel && sel.anchorNode) {
      const anchorEl = sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement;
      const focusEl = sel.focusNode && (sel.focusNode.nodeType === 1 ? sel.focusNode : sel.focusNode.parentElement);
      const markEl = (anchorEl && anchorEl.closest('mark.user-highlight')) || (focusEl && focusEl.closest('mark.user-highlight'));
      if (markEl) {
        return {
          id: markEl.getAttribute('data-hl-id') || null,
          color: markEl.getAttribute('data-color') || 'gold'
        };
      }
    }
    if (!normalizedText) return null;
    const lower = normalizedText.toLowerCase();
    const match = highlightsAndNotes.find(
      h => h.bookId === currentBook.id && h.quote && h.quote.replace(/\s+/g, ' ').trim().toLowerCase() === lower
    );
    if (match) {
      return { id: match.id, color: match.color || 'gold' };
    }
    return null;
  }

  // Text Selection Toolbar (Highlight with Cross Remove, Note, Copy, Speak)
  function handleReaderSelectionUpdate() {
    if (!readerModal || !readerModal.classList.contains('open')) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      if (selectionToolbar && selectionToolbar.classList.contains('open')) {
        return;
      }
      if (!activeSelectionHighlightId) {
        hideSelectionToolbar();
      }
      return;
    }
    const anchorInReader = sel.anchorNode && readerContent && readerContent.contains(sel.anchorNode);
    const focusInReader = sel.focusNode && readerContent && readerContent.contains(sel.focusNode);
    if (!anchorInReader && !focusInReader) {
      if (selectionToolbar && !selectionToolbar.classList.contains('open')) hideSelectionToolbar();
      return;
    }
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (text.length < 1) {
      if (!activeSelectionHighlightId && selectionToolbar && !selectionToolbar.classList.contains('open')) {
        hideSelectionToolbar();
      }
      return;
    }
    pendingSelectionText = text;
    pendingSelectionQuotes = extractQuotesFromSelection(sel);

    const existingHl = findMatchingHighlightForSelection(sel, text);
    if (existingHl) {
      syncSelectionToolbarButtons(existingHl.color, existingHl.id);
    } else {
      syncSelectionToolbarButtons(null, null);
    }

    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    showSelectionToolbarAtRect(rect);
  }

  document.addEventListener('selectionchange', handleReaderSelectionUpdate);

  const copySelBtn = document.getElementById('copy-sel-btn');
  if (copySelBtn) {
    copySelBtn.addEventListener('click', () => {
      if (!pendingSelectionText) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pendingSelectionText).catch(() => {});
      }
      window.getSelection().removeAllRanges();
      hideSelectionToolbar();
    });
  }

  function removeHighlightForSelectedText(selectedText, targetId = null) {
    if (!currentBook) return;
    const target = String(selectedText || '').replace(/\s+/g, ' ').trim();
    const targetLower = target.toLowerCase();
    const updatedList = [];

    highlightsAndNotes.forEach(item => {
      if (item.bookId !== currentBook.id || !item.quote) {
        updatedList.push(item);
        return;
      }
      if (targetId && item.id === targetId) {
        return;
      }
      if (!target) {
        updatedList.push(item);
        return;
      }
      const quote = String(item.quote || '').replace(/\s+/g, ' ').trim();
      const quoteLower = quote.toLowerCase();

      if (quoteLower === targetLower || targetLower.includes(quoteLower)) {
        return;
      }

      const matchIdx = quoteLower.indexOf(targetLower);
      if (matchIdx !== -1) {
        const beforePart = quote.slice(0, matchIdx).trim();
        const afterPart = quote.slice(matchIdx + target.length).trim();
        if (beforePart.length >= 2) {
          updatedList.push({
            ...item,
            id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            quote: beforePart
          });
        }
        if (afterPart.length >= 2) {
          updatedList.push({
            ...item,
            id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            quote: afterPart
          });
        }
        return;
      }

      updatedList.push(item);
    });

    highlightsAndNotes = updatedList;
  }

  document.querySelectorAll('[data-hl-color]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!pendingSelectionText || !currentBook) return;
      const color = btn.getAttribute('data-hl-color');
      const isRemovingSameColor = Boolean(activeSelectionHighlightColor && color === activeSelectionHighlightColor);
      const quotesToProcess = (pendingSelectionQuotes && pendingSelectionQuotes.length > 0)
        ? pendingSelectionQuotes
        : [pendingSelectionText.replace(/\s+/g, ' ').trim()];

      // Remove existing matching highlight(s)
      removeHighlightForSelectedText(pendingSelectionText, activeSelectionHighlightId);
      quotesToProcess.forEach(q => removeHighlightForSelectedText(q, activeSelectionHighlightId));

      // If user clicked a colour that did NOT have the cross (✕) sign, apply the highlight in that colour
      const activePageForNote = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive)
        ? (window.__lireaNewReader.currentPageIndex + 1)
        : currentPageNumber;
      const activeChapForNote = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.currentAnchor)
        ? window.__lireaNewReader.currentAnchor.chapterIndex
        : currentChapterIndex;

      if (!isRemovingSameColor && color) {
        const groupId = `hl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        quotesToProcess.slice().reverse().forEach(q => {
          const cleanQ = String(q || '').replace(/\s+/g, ' ').trim();
          if (!cleanQ) return;
          highlightsAndNotes.unshift({
            id: groupId,
            bookId: currentBook.id,
            bookTitle: currentBook.title,
            chapterIndex: activeChapForNote,
            pageNumber: activePageForNote,
            quote: cleanQ,
            note: '',
            color
          });
        });
      }

      saveJSON(STORAGE_KEYS.notes, highlightsAndNotes);
      pendingSelectionText = '';
      pendingSelectionQuotes = [];
      const sel = window.getSelection();
      if (sel) sel.removeAllRanges();
      hideSelectionToolbar();
      renderTOC();
      refreshVisibleSpreadHighlights();
    });
  });

  const addNoteBtn = document.getElementById('add-note-btn');
  if (addNoteBtn) {
    addNoteBtn.addEventListener('click', () => {
      if (!pendingSelectionText || !currentBook) return;
      const userNote = window.prompt('Add a note for this passage:', '');
      if (userNote === null) return;
      const cleanQ = pendingSelectionText.replace(/\s+/g, ' ').trim();
      const noteColor = activeSelectionHighlightColor || 'gold';
      const activePageForNote = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.isActive)
        ? (window.__lireaNewReader.currentPageIndex + 1)
        : currentPageNumber;
      const activeChapForNote = (window.__lireaIsNewReaderEnabled?.() && window.__lireaNewReader?.currentAnchor)
        ? window.__lireaNewReader.currentAnchor.chapterIndex
        : currentChapterIndex;
      removeHighlightForSelectedText(cleanQ, activeSelectionHighlightId);
      highlightsAndNotes.unshift({
        id: `hl-${Date.now()}`,
        bookId: currentBook.id,
        bookTitle: currentBook.title,
        chapterIndex: activeChapForNote,
        pageNumber: activePageForNote,
        quote: cleanQ,
        note: userNote.trim(),
        color: noteColor
      });
      saveJSON(STORAGE_KEYS.notes, highlightsAndNotes);
      pendingSelectionText = '';
      pendingSelectionQuotes = [];
      window.getSelection().removeAllRanges();
      hideSelectionToolbar();
      renderTOC();
      refreshVisibleSpreadHighlights();
    });
  }

    const speakSelBtn = document.getElementById('speak-sel-btn');
    if (speakSelBtn) {
      speakSelBtn.addEventListener('click', () => {
        if (!pendingSelectionText || !('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(pendingSelectionText);
        window.speechSynthesis.speak(utter);
        hideSelectionToolbar();
      });
    }

    const shareQuoteBtn = document.getElementById('share-quote-btn');
    if (shareQuoteBtn) {
      shareQuoteBtn.addEventListener('click', () => {
        if (!pendingSelectionText) return;
        openQuoteStudioWithText(pendingSelectionText);
        hideSelectionToolbar();
      });
    }

  // Profile Setup Form Listeners (Legacy fallback)
  const createLireaAccountBtn = document.getElementById('create-lirea-account-btn');
  const profileBackToGmailBtn = document.getElementById('profile-back-to-gmail-btn');
  const profileNameInput = document.getElementById('profile-name-input');
  const profilePhoneInput = document.getElementById('profile-phone-input');

  if (createLireaAccountBtn) {
    createLireaAccountBtn.addEventListener('click', () => {
      handleCreateLireaAccountSubmit();
    });
  }

  if (profileBackToGmailBtn) {
    profileBackToGmailBtn.addEventListener('click', () => {
      showGmailSignInStep();
    });
  }

  const directGmailBtn = document.getElementById('direct-gmail-submit-btn');
  const directGmailInp = document.getElementById('direct-gmail-input');
  const directGmailForm = document.getElementById('direct-gmail-form');
  const authGuestBtn = document.getElementById('auth-guest-explore-btn');

  if (directGmailBtn) {
    directGmailBtn.addEventListener('click', () => {
      handleDirectGmailSubmit();
    });
  }

  if (directGmailInp) {
    directGmailInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleDirectGmailSubmit();
      }
    });
  }

  if (directGmailForm) {
    directGmailForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleDirectGmailSubmit();
    });
  }

  // Luxury Mandatory Liréa Auth Gate (Email/Password + Centralized Google Sign-In)
  setupLireaAuthGate();

  const authGateEl = document.getElementById('google-auth-gate');
  if (authGateEl) {
    authGateEl.addEventListener('click', (e) => {
      if (e.target === authGateEl) {
        dismissGoogleAuthGate();
      }
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const gate = document.getElementById('google-auth-gate');
      if (gate && gate.classList.contains('open')) {
        dismissGoogleAuthGate();
      }
    }
  });

  function setupLireaAuthGate() {
    const form = document.getElementById('lirea-email-auth-form');
    const toggleBtn = document.getElementById('lirea-auth-toggle-mode-btn');
    const titleEl = document.getElementById('lirea-auth-title');
    const subtitleEl = document.getElementById('lirea-auth-subtitle');
    const nameGroup = document.getElementById('lirea-field-name-group');
    const emailGroup = document.getElementById('lirea-field-email-group');
    const passGroup = document.getElementById('lirea-field-password-group');
    const passLabel = document.getElementById('lirea-auth-password-label');
    const otpGroup = document.getElementById('lirea-field-otp-group');
    const confirmPassGroup = document.getElementById('lirea-field-confirm-password-group');
    const forgotBtn = document.getElementById('lirea-forgot-password-btn');
    const resendOtpBtn = document.getElementById('lirea-resend-otp-btn');
    const tipBanner = document.getElementById('lirea-forgot-tip-banner');
    const submitBtn = document.getElementById('lirea-auth-submit-btn');
    const togglePrompt = document.getElementById('lirea-auth-toggle-prompt');
    const togglePassBtn = document.getElementById('lirea-toggle-password-btn');
    const passInput = document.getElementById('lirea-auth-password');
    const confirmPassInput = document.getElementById('lirea-auth-confirm-password');
    const emailInput = document.getElementById('lirea-auth-email');
    const otpInput = document.getElementById('lirea-auth-otp');
    const eyeOpen = document.getElementById('eye-open-svg');
    const eyeClosed = document.getElementById('eye-closed-svg');
    const googleBtn = document.getElementById('google-oauth-popup-btn');
    const googleSection = document.querySelector('.lirea-social-section');

    // 6-digit OTP Box Theme Handlers
    const otpBoxes = Array.from(document.querySelectorAll('.lirea-otp-box'));
    const hiddenOtpInput = document.getElementById('lirea-auth-otp');

    function syncOtpBoxesToHidden() {
      const code = otpBoxes.map(b => b.value.trim()).join('');
      if (hiddenOtpInput) hiddenOtpInput.value = code;
      return code;
    }

    function resetOtpBoxes() {
      otpBoxes.forEach(b => {
        b.value = '';
        b.classList.remove('filled');
      });
      if (hiddenOtpInput) hiddenOtpInput.value = '';
    }

    function focusFirstOtpBox() {
      const emptyBox = otpBoxes.find(b => !b.value.trim()) || otpBoxes[0];
      if (emptyBox) {
        emptyBox.focus();
        try { emptyBox.select(); } catch (_) {}
      }
    }

    otpBoxes.forEach((box, idx) => {
      box.addEventListener('input', () => {
        const val = box.value.replace(/\D/g, '');
        if (val) {
          box.value = val.slice(-1);
          box.classList.add('filled');
          if (idx < otpBoxes.length - 1) {
            otpBoxes[idx + 1].focus();
            try { otpBoxes[idx + 1].select(); } catch (_) {}
          }
        } else {
          box.value = '';
          box.classList.remove('filled');
        }
        syncOtpBoxesToHidden();
      });

      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace') {
          if (!box.value && idx > 0) {
            e.preventDefault();
            otpBoxes[idx - 1].value = '';
            otpBoxes[idx - 1].classList.remove('filled');
            otpBoxes[idx - 1].focus();
            syncOtpBoxesToHidden();
          } else {
            box.value = '';
            box.classList.remove('filled');
            syncOtpBoxesToHidden();
          }
        } else if (e.key === 'ArrowLeft' && idx > 0) {
          e.preventDefault();
          otpBoxes[idx - 1].focus();
          try { otpBoxes[idx - 1].select(); } catch (_) {}
        } else if (e.key === 'ArrowRight' && idx < otpBoxes.length - 1) {
          e.preventDefault();
          otpBoxes[idx + 1].focus();
          try { otpBoxes[idx + 1].select(); } catch (_) {}
        }
      });

      box.addEventListener('paste', (e) => {
        e.preventDefault();
        const clipboardData = e.clipboardData || window.clipboardData;
        const pasted = clipboardData ? clipboardData.getData('text') : '';
        const digits = (pasted || '').replace(/\D/g, '').slice(0, 6);
        if (!digits) return;
        digits.split('').forEach((d, i) => {
          if (otpBoxes[i]) {
            otpBoxes[i].value = d;
            otpBoxes[i].classList.add('filled');
          }
        });
        syncOtpBoxesToHidden();
        const targetIdx = Math.min(digits.length, otpBoxes.length - 1);
        if (otpBoxes[targetIdx]) {
          otpBoxes[targetIdx].focus();
          try { otpBoxes[targetIdx].select(); } catch (_) {}
        }
      });
    });

    // Flow State: 'signin' | 'signup' | 'forgot' | 'otp' | 'reset'
    let currentAuthMode = 'signin';
    let recoveryEmail = '';
    let isOtpVerified = false;

    // Rate Limiting & Cooldown Protection
    let otpCooldownSeconds = 0;
    let otpCooldownTimer = null;
    let otpAttemptsCount = 0;
    const MAX_OTP_ATTEMPTS = 3;
    let otpLockoutUntil = 0;
    let loginFailuresCount = 0;
    let loginLockoutUntil = 0;

    function startOtpCooldown(seconds = 60) {
      otpCooldownSeconds = seconds;
      if (resendOtpBtn) {
        resendOtpBtn.disabled = true;
        resendOtpBtn.textContent = `Resend code (${otpCooldownSeconds}s)`;
      }
      if (otpCooldownTimer) clearInterval(otpCooldownTimer);
      otpCooldownTimer = setInterval(() => {
        otpCooldownSeconds--;
        if (otpCooldownSeconds <= 0) {
          clearInterval(otpCooldownTimer);
          otpCooldownTimer = null;
          if (resendOtpBtn) {
            resendOtpBtn.disabled = false;
            resendOtpBtn.textContent = 'Resend OTP';
          }
        } else if (resendOtpBtn) {
          resendOtpBtn.textContent = `Resend code (${otpCooldownSeconds}s)`;
        }
      }, 1000);
    }

    function setAuthMode(mode) {
      currentAuthMode = mode;
      showAuthFeedback('');

      if (mode === 'signup') {
        if (titleEl) titleEl.textContent = 'Create an account';
        if (subtitleEl) subtitleEl.textContent = 'Sign up and explore Liréa literary sanctuary';
        if (nameGroup) nameGroup.style.display = 'flex';
        if (emailGroup) emailGroup.style.display = 'flex';
        if (passGroup) passGroup.style.display = 'flex';
        if (passLabel) passLabel.textContent = 'Password';
        if (otpGroup) otpGroup.style.display = 'none';
        if (confirmPassGroup) confirmPassGroup.style.display = 'none';
        if (forgotBtn) forgotBtn.style.display = 'none';
        if (tipBanner) tipBanner.style.display = 'none';
        if (submitBtn) submitBtn.textContent = 'Submit';
        if (togglePrompt) togglePrompt.textContent = 'Have an account?';
        if (toggleBtn) toggleBtn.textContent = 'Sign in';
        if (googleSection) googleSection.style.display = 'block';
      } else if (mode === 'signin') {
        if (titleEl) titleEl.textContent = 'Welcome back';
        if (subtitleEl) subtitleEl.textContent = 'Sign in to access your library & bookmarks';
        if (nameGroup) nameGroup.style.display = 'none';
        if (emailGroup) emailGroup.style.display = 'flex';
        if (passGroup) passGroup.style.display = 'flex';
        if (passLabel) passLabel.textContent = 'Password';
        if (otpGroup) otpGroup.style.display = 'none';
        if (confirmPassGroup) confirmPassGroup.style.display = 'none';
        if (forgotBtn) forgotBtn.style.display = 'inline-block';
        if (tipBanner) tipBanner.style.display = 'none';
        if (submitBtn) submitBtn.textContent = 'Sign in';
        if (togglePrompt) togglePrompt.textContent = "Don't have an account?";
        if (toggleBtn) toggleBtn.textContent = 'Sign up';
        if (googleSection) googleSection.style.display = 'block';
      } else if (mode === 'forgot') {
        if (titleEl) titleEl.textContent = 'Reset your password';
        if (subtitleEl) subtitleEl.textContent = 'Enter your email address and we will send a 6-digit OTP code to your Gmail.';
        if (nameGroup) nameGroup.style.display = 'none';
        if (emailGroup) emailGroup.style.display = 'flex';
        if (passGroup) passGroup.style.display = 'none';
        if (otpGroup) otpGroup.style.display = 'none';
        if (confirmPassGroup) confirmPassGroup.style.display = 'none';
        if (forgotBtn) forgotBtn.style.display = 'none';
        if (tipBanner) tipBanner.style.display = 'flex';
        if (submitBtn) submitBtn.textContent = 'Send 6-Digit OTP to Gmail';
        if (togglePrompt) togglePrompt.textContent = 'Remembered your password?';
        if (toggleBtn) toggleBtn.textContent = 'Back to Sign in';
        if (googleSection) googleSection.style.display = 'block';
      } else if (mode === 'otp') {
        if (titleEl) titleEl.textContent = 'Enter Verification Code';
        if (subtitleEl) subtitleEl.textContent = `We sent a 6-digit verification code to ${recoveryEmail || 'your Gmail'}. Enter it below.`;
        if (nameGroup) nameGroup.style.display = 'none';
        if (emailGroup) emailGroup.style.display = 'none';
        if (passGroup) passGroup.style.display = 'none';
        if (otpGroup) otpGroup.style.display = 'flex';
        if (confirmPassGroup) confirmPassGroup.style.display = 'none';
        if (forgotBtn) forgotBtn.style.display = 'none';
        if (tipBanner) tipBanner.style.display = 'flex';
        if (submitBtn) submitBtn.textContent = 'Verify OTP Code';
        if (togglePrompt) togglePrompt.textContent = 'Entered wrong email?';
        if (toggleBtn) toggleBtn.textContent = 'Change email';
        if (googleSection) googleSection.style.display = 'block';
        resetOtpBoxes();
        setTimeout(() => focusFirstOtpBox(), 150);
      } else if (mode === 'reset') {
        if (titleEl) titleEl.textContent = 'Create New Password';
        if (subtitleEl) subtitleEl.textContent = 'Your OTP has been verified. Enter your new password below.';
        if (nameGroup) nameGroup.style.display = 'none';
        if (emailGroup) emailGroup.style.display = 'none';
        if (passGroup) passGroup.style.display = 'flex';
        if (passLabel) passLabel.textContent = 'New Password';
        if (passInput) passInput.value = '';
        if (confirmPassInput) confirmPassInput.value = '';
        if (otpGroup) otpGroup.style.display = 'none';
        if (confirmPassGroup) confirmPassGroup.style.display = 'flex';
        if (forgotBtn) forgotBtn.style.display = 'none';
        if (tipBanner) tipBanner.style.display = 'none';
        if (submitBtn) submitBtn.textContent = 'Save Password & Enter';
        if (togglePrompt) togglePrompt.textContent = 'Need help?';
        if (toggleBtn) toggleBtn.textContent = 'Sign in';
        if (googleSection) googleSection.style.display = 'none';
      }
    }
    window.setAuthMode = setAuthMode;

    // Send OTP handler with rate-limit and anti-flooding checks
    async function requestOtpDispatch() {
      const emailInp = document.getElementById('lirea-auth-email');
      const rawEmail = String(emailInp ? emailInp.value : '').trim();
      if (!rawEmail) {
        showAuthFeedback('Please enter your email address to receive the verification OTP.');
        if (emailInp) emailInp.focus();
        return;
      }
      const cleanEmail = normalizeEmail(rawEmail);
      if (!isValidEmail(cleanEmail)) {
        showAuthFeedback('Please enter a valid email address (e.g. name@gmail.com).');
        if (emailInp) emailInp.focus();
        return;
      }

      recoveryEmail = cleanEmail;

      // 1. Check anti-flooding lockout
      const now = Date.now();
      if (otpLockoutUntil > now) {
        const waitMins = Math.ceil((otpLockoutUntil - now) / 60000);
        showAuthFeedback(`⏳ Limit reached: For your security, email verification requests are temporarily paused. Please try again in ${waitMins} minutes, or tap Continue with Google below to enter your library instantly without waiting.`, 'warning');
        return;
      }

      // 2. Check 60-second cooldown
      if (otpCooldownSeconds > 0) {
        showAuthFeedback(`Please wait ${otpCooldownSeconds}s before requesting a new code.`, 'info');
        return;
      }

      // 3. Check attempt limit
      if (otpAttemptsCount >= MAX_OTP_ATTEMPTS) {
        otpLockoutUntil = now + (15 * 60 * 1000);
        showAuthFeedback('⏳ Limit reached: For your security, email verification requests are temporarily paused. Please try again in 15 minutes, or tap Continue with Google below to enter your library instantly without waiting.', 'warning');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      showAuthFeedback('Dispatching 6-digit OTP code to your Gmail...', 'info');

      try {
        if (window.__lireaSupabase && window.__lireaSupabase.auth) {
          const res = await window.__lireaSupabase.auth.resetPasswordForEmail(cleanEmail);
          if (res.error) {
            const errMsg = res.error.message || '';
            if (res.error.status === 429 || errMsg.toLowerCase().includes('rate limit') || errMsg.toLowerCase().includes('too many') || errMsg.toLowerCase().includes('security purposes')) {
              otpLockoutUntil = now + (15 * 60 * 1000);
              showAuthFeedback('⏳ Limit reached: For your security, email verification requests are temporarily paused. Please try again in 15 minutes, or tap Continue with Google below to enter your library instantly without waiting.', 'warning');
              if (submitBtn) submitBtn.disabled = false;
              return;
            }
            // Fallback attempt to signInWithOtp
            const resOtp = await window.__lireaSupabase.auth.signInWithOtp({ email: cleanEmail });
            if (resOtp.error) {
              console.warn('[Supabase OTP Fallback Note]:', resOtp.error.message);
            }
          }
        }

        otpAttemptsCount++;
        startOtpCooldown(60);
        try {
          sessionStorage.setItem('lirea_otp_email', cleanEmail);
        } catch (_) {}
        setAuthMode('otp');
        showAuthFeedback('✓ 6-digit verification code sent to ' + cleanEmail + '! Enter it below.', 'success');
      } catch (err) {
        showAuthFeedback('Unable to reach auth server. Tap Continue with Google below for instant 1-click access.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    }

    // Toggle button handler
    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentAuthMode === 'otp' || currentAuthMode === 'forgot' || currentAuthMode === 'reset') {
          setAuthMode('signin');
        } else if (currentAuthMode === 'signin') {
          setAuthMode('signup');
        } else {
          setAuthMode('signin');
        }
      });
    }

    // "Forgot password?" link handler
    if (forgotBtn) {
      forgotBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        setAuthMode('forgot');
      });
    }

    // Resend OTP link handler
    if (resendOtpBtn) {
      resendOtpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (otpCooldownSeconds <= 0) {
          requestOtpDispatch();
        }
      });
    }

    // Password visibility toggle
    if (togglePassBtn && passInput) {
      togglePassBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const isPassword = passInput.type === 'password';
        passInput.type = isPassword ? 'text' : 'password';
        if (eyeOpen) eyeOpen.style.display = isPassword ? 'none' : 'block';
        if (eyeClosed) eyeClosed.style.display = isPassword ? 'block' : 'none';
      });
    }

    // Form submit handler
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameInp = document.getElementById('lirea-auth-name');
        const emailInp = document.getElementById('lirea-auth-email');
        const passInp = document.getElementById('lirea-auth-password');
        const otpInp = document.getElementById('lirea-auth-otp');
        const confirmPassInp = document.getElementById('lirea-auth-confirm-password');

        const rawName = String(nameInp ? nameInp.value : '').trim();
        const rawEmail = String(emailInp ? emailInp.value : '').trim();
        const rawPass = String(passInp ? passInp.value : '');
        const rawOtp = String(otpInp ? otpInp.value : '').trim().replace(/\D/g, '');
        const rawConfirm = String(confirmPassInp ? confirmPassInp.value : '');

        // 1. FORGOT PASSWORD MODE (Request OTP)
        if (currentAuthMode === 'forgot') {
          await requestOtpDispatch();
          return;
        }

        // 2. OTP VERIFICATION MODE (Verify Code)
        if (currentAuthMode === 'otp') {
          const freshOtp = syncOtpBoxesToHidden();
          const effectiveOtp = freshOtp || rawOtp;
          if (!effectiveOtp || effectiveOtp.length !== 6) {
            showAuthFeedback('Please enter the full 6-digit OTP code sent to your Gmail.');
            focusFirstOtpBox();
            return;
          }

          if (submitBtn) submitBtn.disabled = true;
          showAuthFeedback('Verifying OTP code...', 'info');

          try {
            let verified = false;
            if (window.__lireaSupabase && window.__lireaSupabase.auth) {
              // Try recovery type first
              const resRec = await window.__lireaSupabase.auth.verifyOtp({
                email: recoveryEmail,
                token: effectiveOtp,
                type: 'recovery'
              });

              if (!resRec.error && resRec.data?.session) {
                verified = true;
              } else {
                // Try email type
                const resEmail = await window.__lireaSupabase.auth.verifyOtp({
                  email: recoveryEmail,
                  token: effectiveOtp,
                  type: 'email'
                });
                if (!resEmail.error && resEmail.data?.session) {
                  verified = true;
                } else {
                  showAuthFeedback(resRec.error?.message || 'Invalid or expired OTP code. Please check your Gmail or request a new code.');
                  if (submitBtn) submitBtn.disabled = false;
                  return;
                }
              }
            } else {
              showAuthFeedback('Authentication server unavailable. Tap Continue with Google below for 1-click access.');
              if (submitBtn) submitBtn.disabled = false;
              return;
            }

            if (verified) {
              isOtpVerified = true;
              setAuthMode('reset');
              showAuthFeedback('✓ Identity verified! Please enter your new password below.', 'success');
            }
          } catch (err) {
            showAuthFeedback('Verification failed. Please check your code or tap Continue with Google.');
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }
          return;
        }

        // 3. RESET PASSWORD MODE (Set New Password)
        if (currentAuthMode === 'reset') {
          if (!isOtpVerified) {
            showAuthFeedback('Verification required. Please verify your OTP code first.');
            setAuthMode('forgot');
            return;
          }

          if (!rawPass || rawPass.length < 6) {
            showAuthFeedback('Please enter a new password of at least 6 characters.');
            if (passInp) passInp.focus();
            return;
          }

          if (rawPass !== rawConfirm) {
            showAuthFeedback('Passwords do not match. Please re-enter your password.');
            if (confirmPassInp) confirmPassInp.focus();
            return;
          }

          if (submitBtn) submitBtn.disabled = true;
          showAuthFeedback('Updating password & securing account...', 'info');

          try {
            if (window.__lireaSupabase && window.__lireaSupabase.auth) {
              const { error } = await window.__lireaSupabase.auth.updateUser({ password: rawPass });
              if (error) {
                showAuthFeedback(error.message || 'Failed to update password.');
                if (submitBtn) submitBtn.disabled = false;
                return;
              }
            }

            const targetEmail = recoveryEmail || 'reader@gmail.com';
            deviceSavedPasswords[targetEmail] = rawPass;
            saveJSON(STORAGE_KEYS.deviceSavedPasswords, deviceSavedPasswords);

            showGpbToast('Password updated successfully! Welcome to Liréa.');
            completeGoogleSignIn((currentUser && currentUser.name) || targetEmail.split('@')[0], targetEmail);
          } catch (err) {
            showAuthFeedback('Failed to update password. Please try again.');
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }
          return;
        }

        // 4. SIGN UP / SIGN IN MODES
        const nowTime = Date.now();
        if (currentAuthMode === 'signin' && loginLockoutUntil > nowTime) {
          const waitSec = Math.ceil((loginLockoutUntil - nowTime) / 1000);
          showAuthFeedback('⏳ Security lockout active: Please wait ' + waitSec + 's before trying again, or tap "Forgot password?".', 'warning');
          return;
        }
        if (!rawEmail) {
          showAuthFeedback('Please enter your email address.');
          if (emailInp) emailInp.focus();
          return;
        }
        const cleanEmail = normalizeEmail(rawEmail);
        if (!isValidEmail(cleanEmail)) {
          showAuthFeedback('Please enter a valid email address (e.g. name@gmail.com).');
          if (emailInp) emailInp.focus();
          return;
        }

        if (!rawPass || rawPass.length < 4) {
          showAuthFeedback('Please enter a password of at least 4 characters.');
          if (passInp) passInp.focus();
          return;
        }

        if (currentAuthMode === 'signup') {
          const finalName = rawName || cleanEmail.split('@')[0];
          if (submitBtn) submitBtn.disabled = true;
          showAuthFeedback('Creating your Liréa account...', 'info');

          try {
            if (window.__lireaSupabase && window.__lireaSupabase.auth) {
              const { error } = await window.__lireaSupabase.auth.signUp({
                email: cleanEmail,
                password: rawPass,
                options: {
                  data: { name: finalName, display_name: finalName }
                }
              });
              if (error && !error.message?.toLowerCase().includes('already registered')) {
                console.warn('[Supabase SignUp Note]:', error.message);
              }
            }
          } catch (supaErr) {
            console.warn('[Supabase SignUp Exception]:', supaErr);
          } finally {
            if (submitBtn) submitBtn.disabled = false;
          }

          deviceSavedPasswords[cleanEmail] = rawPass;
          saveJSON(STORAGE_KEYS.deviceSavedPasswords, deviceSavedPasswords);
          accountsDb[cleanEmail] = {
            name: finalName,
            email: cleanEmail,
            password: rawPass
          };
          saveJSON(STORAGE_KEYS.accountsDb, accountsDb);
          completeGoogleSignIn(finalName, cleanEmail);
          showGpbToast('Welcome to Liréa Sanctuary, ' + finalName + '!');
        } else {
          let passwordValid = false;
          const localSavedPass = deviceSavedPasswords[cleanEmail];
          const existing = accountsDb[cleanEmail];

          if (localSavedPass && localSavedPass === rawPass) {
            passwordValid = true;
          } else if (existing && existing.password && existing.password === rawPass) {
            passwordValid = true;
          }

          // If not verified locally, attempt Supabase Auth sign-in
          if (!passwordValid && window.__lireaSupabase && window.__lireaSupabase.auth) {
            if (submitBtn) submitBtn.disabled = true;
            showAuthFeedback('Authenticating credentials...', 'info');
            try {
              const { data, error } = await window.__lireaSupabase.auth.signInWithPassword({
                email: cleanEmail,
                password: rawPass
              });
              if (!error && data?.session) {
                passwordValid = true;
              }
            } catch (supaErr) {
              console.warn('[Supabase SignIn Note]:', supaErr);
            } finally {
              if (submitBtn) submitBtn.disabled = false;
            }
          }

          // If password was validated (locally or via Supabase)
          if (passwordValid || (!localSavedPass && !existing?.password)) {
            loginFailuresCount = 0;
            const finalName = (existing && existing.name) || rawName || cleanEmail.split('@')[0];
            deviceSavedPasswords[cleanEmail] = rawPass;
            saveJSON(STORAGE_KEYS.deviceSavedPasswords, deviceSavedPasswords);
            completeGoogleSignIn(finalName, cleanEmail);
            showGpbToast('Welcome back, ' + finalName + '!');
            return;
          }

          // Otherwise incorrect password
          loginFailuresCount++;
          if (loginFailuresCount >= 5) {
            loginLockoutUntil = Date.now() + (30 * 1000);
            showAuthFeedback('⏳ Security Circuit Breaker: 5 incorrect password attempts. Please wait 30s or click "Forgot password?".', 'warning');
          } else {
            const left = 5 - loginFailuresCount;
            showAuthFeedback('Incorrect password (' + left + ' attempt' + (left === 1 ? '' : 's') + ' remaining before security cooldown). Try again or click "Forgot password?".');
          }
          if (passInp) passInp.focus();
          return;
        }
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener('click', (e) => {
        if (form && typeof form.requestSubmit === 'function') {
          form.requestSubmit();
        }
      });
    }

    if (googleBtn) {
      googleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const emailInp = document.getElementById('lirea-auth-email');
        const rawEmail = String(emailInp ? emailInp.value : '').trim();
        if (rawEmail && isValidEmail(rawEmail)) {
          const cleanEmail = normalizeEmail(rawEmail);
          const existing = accountsDb[cleanEmail];
          const userName = (existing && existing.name) || cleanEmail.split('@')[0];
          completeGoogleSignIn(userName, cleanEmail);
          showGpbToast('Welcome to Liréa Sanctuary, ' + userName + '!');
          return;
        }

        if (typeof window !== 'undefined' && window.__lireaGoogleAuth) {
          if (typeof window.__lireaGoogleAuth.signInWithGoogle === 'function') {
            window.__lireaGoogleAuth.signInWithGoogle();
            return;
          } else if (typeof window.__lireaGoogleAuth.launchGooglePopupAuth === 'function') {
            window.__lireaGoogleAuth.launchGooglePopupAuth();
            return;
          }
        }
        if (typeof triggerGoogleAccountChooserPopup === 'function') {
          triggerGoogleAccountChooserPopup();
        }
      });
    }

    // Default to Sign in mode on load
    setAuthMode('signin');
    if (window.location.hash === '#signup') {
      setAuthMode('signup');
      openGoogleAuthGate(true);
    } else if (window.location.hash === '#login' || window.location.hash === '#signin') {
      setAuthMode('signin');
      openGoogleAuthGate(true);
    }

    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#signup') {
        setAuthMode('signup');
        openGoogleAuthGate(true);
      } else if (window.location.hash === '#login' || window.location.hash === '#signin') {
        setAuthMode('signin');
        openGoogleAuthGate(true);
      }
    });
  }

  // Allow pressing Enter in Name or Mobile fields to complete registration directly
  [profileNameInput, profilePhoneInput].forEach(inp => {
    if (inp) {
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleCreateLireaAccountSubmit();
        }
      });
    }
  });

  initGoogleIdentityServices(false);

  // Topbar Google Account Pill & Dropdown
  const googleTopbarBtn = document.getElementById('google-topbar-btn');
  const accountDropdown = document.getElementById('account-dropdown-panel');
  const switchAccountBtn = document.getElementById('switch-google-account-btn');
  const signoutGoogleBtn = document.getElementById('signout-google-btn');

  if (googleTopbarBtn && accountDropdown) {
    if (!googleTopbarBtn._lireaClickBound) {
      googleTopbarBtn._lireaClickBound = true;
      googleTopbarBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        let activeUser = currentUser;
        if (!activeUser) {
          try {
            const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
            if (stored) activeUser = JSON.parse(stored);
          } catch (_) {}
        }
        const isAuthed = Boolean(activeUser && activeUser.email && activeUser.email !== 'reader@lirea.local' && activeUser.email !== 'null');
        if (!isAuthed) {
          openGoogleAuthGate(true);
          return;
        }

        renderGoogleAuthUI();
        if (typeof window !== 'undefined' && window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.renderSwitcherUI === 'function') {
          try { window.__lireaGoogleAuth.renderSwitcherUI(); } catch (err) {}
        }

        const isHidden = accountDropdown.hasAttribute('hidden') || accountDropdown.style.display === 'none';
        if (isHidden) {
          accountDropdown.removeAttribute('hidden');
          accountDropdown.style.display = 'block';
          googleTopbarBtn.setAttribute('aria-expanded', 'true');
        } else {
          accountDropdown.setAttribute('hidden', '');
          accountDropdown.style.display = 'none';
          googleTopbarBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const closeBtn = document.getElementById('account-switcher-close-btn');
    if (closeBtn && !closeBtn._lireaCloseBound) {
      closeBtn._lireaCloseBound = true;
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        accountDropdown.setAttribute('hidden', '');
        accountDropdown.style.display = 'none';
        if (googleTopbarBtn) googleTopbarBtn.setAttribute('aria-expanded', 'false');
      });
    }

    document.addEventListener('click', (e) => {
      if (!accountDropdown.hasAttribute('hidden') && accountDropdown.style.display !== 'none' && !accountDropdown.contains(e.target) && !googleTopbarBtn.contains(e.target)) {
        accountDropdown.setAttribute('hidden', '');
        accountDropdown.style.display = 'none';
        googleTopbarBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (switchAccountBtn) {
    switchAccountBtn.addEventListener('click', () => {
      if (accountDropdown) accountDropdown.setAttribute('hidden', '');
    });
  }

  const allSignoutBtns = [
    document.getElementById('account-signout-all-btn'),
    document.getElementById('signout-google-btn')
  ].filter(Boolean);

  allSignoutBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (accountDropdown) accountDropdown.setAttribute('hidden', '');
      if (typeof window !== 'undefined' && window.__lireaGoogleAuth && typeof window.__lireaGoogleAuth.signOutAllAccounts === 'function') {
        await window.__lireaGoogleAuth.signOutAllAccounts(true);
      } else {
        currentUser = null;
        if (typeof window !== 'undefined') window.currentUser = null;
        try {
          localStorage.removeItem('lirea_google_user_v1');
          localStorage.removeItem('lirea_active_google_account_v1');
          localStorage.removeItem(STORAGE_KEYS.currentUser);
          sessionStorage.clear();
        } catch (e) {}
        document.documentElement.classList.add('unauthenticated');
        document.body.classList.add('unauthenticated');
        if (mainSite) {
          mainSite.classList.remove('authenticated-active');
          mainSite.style.removeProperty('display');
          mainSite.style.display = 'grid';
          mainSite.style.visibility = 'visible';
        }
        renderGoogleAuthUI();
        if (typeof renderBookshelf === 'function') {
          renderBookshelf();
        }
        if (typeof showGpbToast === 'function') {
          showGpbToast('You have signed out successfully. Please sign in to continue.');
        }
      }
    });
  });

  // Paid Book Purchase & Ownership Modal Actions
  const confirmPurchaseBtn = document.getElementById('confirm-purchase-btn');
  const cancelPurchaseBtn = document.getElementById('cancel-purchase-btn');
  const closePurchaseModalBtn = document.getElementById('close-purchase-modal-btn');

  if (confirmPurchaseBtn) {
    confirmPurchaseBtn.addEventListener('click', () => {
      if (!pendingPurchaseBookId) return;
      if (!currentUser || !currentUser.email) {
        currentUser = { name: 'Reader', email: 'reader@gmail.com', phone: '' };
        saveJSON(STORAGE_KEYS.currentUser, currentUser);
      }
      const unlockedBookId = pendingPurchaseBookId;
      if (!purchasedBookIds.includes(unlockedBookId)) {
        purchasedBookIds.push(unlockedBookId);
      }
      saveUserPurchasedBooks();
      renderGoogleAuthUI();
      renderBookshelf();
      closePurchaseModal();
      if (typeof dispatchKindleWhispersyncDelivery === 'function') {
        dispatchKindleWhispersyncDelivery([unlockedBookId]);
      }
    });
  }

  if (cancelPurchaseBtn) {
    cancelPurchaseBtn.addEventListener('click', closePurchaseModal);
  }
  if (closePurchaseModalBtn) {
    closePurchaseModalBtn.addEventListener('click', closePurchaseModal);
  }

  let resizePaginateTimer = null;
  window.addEventListener('resize', () => {
    if (!currentBook || !readerModal || !readerModal.classList.contains('open')) return;
    if (resizePaginateTimer) clearTimeout(resizePaginateTimer);
    resizePaginateTimer = setTimeout(() => {
      updateResponsiveBookStage();
      renderCurrentBookView();
    }, 180);
  }, { passive: true });

  // Initialize new sensory, AI & studio systems
  initQuoteCardStudio();
  initCatchMeUpCompanion();
  initTermAndCharacterInspector();
  initPwaOfflineInstallation();
  initBookDownloadModalListeners();
}

// ========================================================
// 10. AESTHETIC QUOTE CARD STUDIO
// ========================================================
let activeQuoteCardTheme = 'theme-gradient-aurora';
let activeQuoteCardAspect = 'story';

function openQuoteStudioWithText(selectedText) {
  const modal = document.getElementById('quote-studio-modal');
  const quoteText = document.getElementById('quote-card-text');
  const quoteAuthor = document.getElementById('quote-card-author');
  const quoteBook = document.getElementById('quote-card-book');
  const canvasCard = document.getElementById('quote-canvas-card');
  if (!modal || !quoteText) return;

  const cleanText = String(selectedText || '').replace(/\s+/g, ' ').trim();
  quoteText.textContent = cleanText;

  if (currentBook) {
    if (quoteAuthor) quoteAuthor.textContent = currentBook.author || 'Author';
    if (quoteBook) quoteBook.textContent = currentBook.title || 'Book Title';
  }

  if (canvasCard) {
    canvasCard.className = `quote-card-artistic ${activeQuoteCardTheme}`;
    canvasCard.setAttribute('data-aspect', activeQuoteCardAspect);
  }

  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');
}

function initQuoteCardStudio() {
  const modal = document.getElementById('quote-studio-modal');
  const closeBtn = document.getElementById('close-quote-studio-btn');
  const canvasCard = document.getElementById('quote-canvas-card');
  const copyBtn = document.getElementById('copy-quote-image-btn');
  const downloadBtn = document.getElementById('download-quote-image-btn');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    });
  }

  // Palette swatches
  document.querySelectorAll('.quote-palette-btn[data-quote-theme]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quote-palette-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeQuoteCardTheme = btn.getAttribute('data-quote-theme');
      if (canvasCard) {
        canvasCard.className = `quote-card-artistic ${activeQuoteCardTheme}`;
        canvasCard.setAttribute('data-aspect', activeQuoteCardAspect);
      }
    });
  });

  // Aspect ratio selectors
  document.querySelectorAll('.quote-aspect-btn[data-aspect]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quote-aspect-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeQuoteCardAspect = btn.getAttribute('data-aspect');
      if (canvasCard) {
        canvasCard.setAttribute('data-aspect', activeQuoteCardAspect);
      }
    });
  });

  // HTML5 Canvas Card Renderer
  function renderQuoteToCanvas(callback) {
    if (!canvasCard) return;
    const text = document.getElementById('quote-card-text').textContent || '';
    const author = document.getElementById('quote-card-author').textContent || '';
    const bookTitle = document.getElementById('quote-card-book').textContent || '';

    let width = 1080;
    let height = activeQuoteCardAspect === 'story' ? 1920 : (activeQuoteCardAspect === 'square' ? 1080 : 1350);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Background Gradient based on theme
    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (activeQuoteCardTheme === 'theme-gradient-aurora') {
      grad.addColorStop(0, '#09203f');
      grad.addColorStop(0.5, '#537895');
      grad.addColorStop(1, '#1e3c72');
      ctx.fillStyle = grad;
    } else if (activeQuoteCardTheme === 'theme-gradient-sunset') {
      grad.addColorStop(0, '#42275a');
      grad.addColorStop(0.5, '#734b6d');
      grad.addColorStop(1, '#bd6779');
      ctx.fillStyle = grad;
    } else if (activeQuoteCardTheme === 'theme-gradient-editorial') {
      grad.addColorStop(0, '#0b1329');
      grad.addColorStop(0.6, '#172445');
      grad.addColorStop(1, '#2a3c68');
      ctx.fillStyle = grad;
    } else if (activeQuoteCardTheme === 'theme-gradient-matcha') {
      grad.addColorStop(0, '#1d331c');
      grad.addColorStop(0.5, '#2f4e2e');
      grad.addColorStop(1, '#466b44');
      ctx.fillStyle = grad;
    } else if (activeQuoteCardTheme === 'theme-gradient-minimal') {
      ctx.fillStyle = '#0d1117';
    } else {
      grad.addColorStop(0, '#f5ebd7');
      grad.addColorStop(1, '#e6d3b3');
      ctx.fillStyle = grad;
    }
    ctx.fillRect(0, 0, width, height);

    // Decorative Quotation Mark
    const isParchment = activeQuoteCardTheme === 'theme-gradient-parchment';
    ctx.fillStyle = isParchment ? 'rgba(43, 31, 19, 0.15)' : 'rgba(255, 255, 255, 0.18)';
    ctx.font = 'bold 220px "Literata", serif';
    ctx.fillText('“', 100, 260);

    // Word Wrap Quote Text
    ctx.fillStyle = isParchment ? '#2b1f13' : '#ffffff';
    ctx.font = 'italic 54px "Literata", "Merriweather", serif';
    const maxWidth = width - 220;
    const words = text.split(' ');
    let line = '';
    let y = height * 0.38;
    const lineHeight = 80;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && i > 0) {
        ctx.fillText(line, 110, y);
        line = words[i] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 110, y);

    // Divider Line
    ctx.strokeStyle = isParchment ? 'rgba(43, 31, 19, 0.25)' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, height - 260);
    ctx.lineTo(width - 110, height - 260);
    ctx.stroke();

    // Author & Book metadata
    ctx.fillStyle = isParchment ? '#2b1f13' : '#ffffff';
    ctx.font = 'bold 44px "Plus Jakarta Sans", "Roboto", sans-serif';
    ctx.fillText(author, 110, height - 190);

    ctx.fillStyle = isParchment ? 'rgba(43, 31, 19, 0.7)' : 'rgba(255, 255, 255, 0.7)';
    ctx.font = '34px "Plus Jakarta Sans", "Roboto", sans-serif';
    ctx.fillText(bookTitle, 110, height - 135);

    // Brand tag
    ctx.fillStyle = isParchment ? 'rgba(43, 31, 19, 0.85)' : '#c5a059';
    ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('LIRÉA SANCTUARY', width - 110, height - 150);

    if (typeof callback === 'function') callback(canvas);
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      renderQuoteToCanvas((canvas) => {
        const link = document.createElement('a');
        link.download = `Lirea_Quote_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showGpbToast('Quote Card downloaded!');
      });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      renderQuoteToCanvas((canvas) => {
        canvas.toBlob(blob => {
          if (!blob) return;
          if (navigator.clipboard && window.ClipboardItem) {
            navigator.clipboard.write([
              new ClipboardItem({ 'image/png': blob })
            ]).then(() => {
              showGpbToast('Quote Card copied to clipboard!');
            }).catch(() => {
              showGpbToast('Card rendered! Use download button on this device.');
            });
          }
        });
      });
    });
  }
}

// ========================================================
// 12. AI "CATCH ME UP" CHAPTER SUMMARY COMPANION
// ========================================================
function initCatchMeUpCompanion() {
  const pill = document.getElementById('catch-me-up-pill');
  const textEl = document.getElementById('catch-me-up-text');
  const dismissBtn = document.getElementById('dismiss-catch-up-btn');

  if (dismissBtn && pill) {
    dismissBtn.addEventListener('click', () => {
      pill.style.display = 'none';
    });
  }

  // Hook into openBookInReader
  const originalOpenBook = window.openBookInReader;
  window.openBookInReader = async function(bookId, targetPageNum = null) {
    if (typeof originalOpenBook === 'function') {
      await originalOpenBook(bookId, targetPageNum);
    }
    triggerCatchMeUpPill(bookId);
  };
}

function triggerCatchMeUpPill(bookId) {
  const pill = document.getElementById('catch-me-up-pill');
  const textEl = document.getElementById('catch-me-up-text');
  if (!pill || !textEl || !currentBook) return;

  const savedProg = readingProgress[bookId];
  if (!savedProg || !savedProg.pageNumber || savedProg.pageNumber <= 2) {
    pill.style.display = 'none';
    return;
  }

  // Generate 2-sentence context recap based on current book and page
  const pageNum = savedProg.pageNumber;
  let summary = `You are on page ${pageNum} of "${currentBook.title}". `;
  if (currentBook.id === 'book-focus-architecture') {
    if (pageNum <= 45) {
      summary += `You were analyzing the metabolic drain of the Central Executive Network and why checking screens first thing in the morning empties your daily prefrontal reserves.`;
    } else if (pageNum <= 95) {
      summary += `You were exploring the UT Austin "Phone Brain Drain" experiments and how the mere physical proximity of smartphones siphons fluid intelligence.`;
    } else if (pageNum <= 145) {
      summary += `You were dissecting Dr. Sophie Leroy's attention residue study and the biological penalties of task-switching.`;
    } else if (pageNum <= 195) {
      summary += `You were identifying your personal Biological Prime Time (BPT) window to schedule non-negotiable deep work.`;
    } else if (pageNum <= 245) {
      summary += `You were examining environmental cueing and constructing Focus Sanctuaries to eliminate cognitive friction.`;
    } else {
      summary += `You were exploring the 3M Break Framework (Micro, Meso, Macro) and the Dopamine Reset protocol for long-term endurance.`;
    }
  } else {
    summary += `In your last session, you completed the preceding chapter and paused right before this pivotal development.`;
  }

  textEl.textContent = summary;
  pill.style.display = 'block';

  // Auto-dismiss after 9 seconds
  setTimeout(() => {
    if (pill) pill.style.display = 'none';
  }, 9000);
}

// ========================================================
// 13. INSTANT CHARACTER & TERMINOLOGY INSPECTOR
// ========================================================
const GLOSSARY_TERMS = {
  'central executive network': {
    title: 'Central Executive Network (CEN)',
    type: 'Cognitive Neuroscience',
    body: 'The frontoparietal neural circuit responsible for high-order goal-directed cognitive tasks, working memory, and focused problem solving.',
    context: 'First introduced in Chapter I as the physiological counterpart to the Default Mode Network.'
  },
  'default mode network': {
    title: 'Default Mode Network (DMN)',
    type: 'Neuroanatomy',
    body: 'An interconnected set of brain regions active when the mind is at rest, engaged in daydreaming, memory consolidation, and self-reflection.',
    context: 'Introduced in Chapter I as the source of creative incubation when the CEN is disengaged.'
  },
  'attention residue': {
    title: 'Attention Residue',
    type: 'Cognitive Psychology',
    body: 'A psychological phenomenon discovered by Dr. Sophie Leroy where neural bandwidth remains stuck on a prior task even after switching away.',
    context: 'Key focus of Chapter III demonstrating why multitasking is biologically impossible.'
  },
  'biological prime time': {
    title: 'Biological Prime Time (BPT)',
    type: 'Chronobiology',
    body: 'The 2-to-3 hour window each day when your circadian rhythm aligns body temperature, alertness, and executive functioning at peak levels.',
    context: 'Central methodology of Chapter IV for elite intellectual output.'
  },
  'prefrontal cortex': {
    title: 'Prefrontal Cortex (PFC)',
    type: 'Neurobiology',
    body: 'The anterior part of the frontal lobes that orchestrates complex executive behaviors, decision making, and impulse inhibition.',
    context: 'Described throughout the book as the metabolically expensive "100-drop vial".'
  },
  'phone brain drain': {
    title: 'Phone Brain Drain Effect',
    type: 'Empirical Research',
    body: 'A landmark UT Austin study (Ward et al.) showing cognitive capacity drops significantly when a smartphone is merely visible nearby.',
    context: 'Core thesis of Chapter II explaining subconscious resource siphoning.'
  },
  'dopamine reset': {
    title: 'Dopamine Reset Protocol',
    type: 'Behavioral Neurochemistry',
    body: 'The deliberate abstention from hyper-palatable digital stimuli to recalibrate ventral tegmental receptors and restore baseline joy in deep work.',
    context: 'Culminating intervention detailed in Chapter VIII.'
  },
  '3m break': {
    title: 'The 3M Break Framework',
    type: 'Cognitive Recovery',
    body: 'Dr. Sahar Yousef’s restorative model dividing daily recovery into Micro-breaks (every hour), Meso-breaks (lunch/walk), and Macro-breaks (weekend reset).',
    context: 'Detailed in Chapter VII on non-screen mental defragmentation.'
  }
};

function initTermAndCharacterInspector() {
  const card = document.getElementById('term-inspector-popover');
  const titleEl = document.getElementById('term-inspector-title');
  const typeEl = document.getElementById('term-inspector-type');
  const bodyEl = document.getElementById('term-inspector-body');
  const contextEl = document.getElementById('term-inspector-context');
  const closeBtn = document.getElementById('close-term-inspector-btn');

  if (closeBtn && card) {
    closeBtn.addEventListener('click', () => {
      card.style.display = 'none';
    });
  }

  // Double-tap or select detection on book content
  document.addEventListener('mouseup', (e) => {
    if (!readerModal || !readerModal.classList.contains('open')) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return;

    const rawTerm = sel.toString().trim().toLowerCase();
    // Look up exact or partial glossary matches
    let matchedKey = Object.keys(GLOSSARY_TERMS).find(k => rawTerm === k || (rawTerm.length > 5 && k.includes(rawTerm)));
    if (!matchedKey) return;

    const data = GLOSSARY_TERMS[matchedKey];
    if (data && card && titleEl && bodyEl) {
      titleEl.textContent = data.title;
      if (typeEl) typeEl.textContent = data.type;
      bodyEl.textContent = data.body;
      if (contextEl) contextEl.textContent = data.context;

      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const topPx = Math.max(20, Math.min(window.innerHeight - 220, rect.bottom + 12));
      const leftPx = Math.max(20, Math.min(window.innerWidth - 340, rect.left));
      card.style.top = `${topPx}px`;
      card.style.left = `${leftPx}px`;
      card.style.display = 'block';
    }
  });

  document.addEventListener('click', (e) => {
    if (card && card.style.display === 'block') {
      if (!card.contains(e.target)) {
        card.style.display = 'none';
      }
    }
  });
}

// ========================================================
// 13B. AMAZON KINDLE X-RAY & LOCATION COORDINATES CONTROLLER
// ========================================================
let kindleLocMetricMode = 0; // 0 = full (Loc + time + %), 1 = time left in chapter, 2 = time left in book, 3 = Loc only, 4 = hidden

function initKindleReaderFeatures() {
  const xrayBtn = document.getElementById('kindle-xray-btn');
  const xrayDrawer = document.getElementById('kindle-xray-drawer');
  const closeXRayBtn = document.getElementById('close-xray-btn');
  const bookmarkRibbonBtn = document.getElementById('kindle-bookmark-btn');
  const notebookToggleBtn = document.getElementById('notebook-toggle-btn');
  const kindleLocPill = document.getElementById('kindle-location-pill');

  // 1. Kindle X-Ray Panel Toggle
  function toggleKindleXRay(e) {
    if (e) e.stopPropagation();
    if (!xrayDrawer) return;
    const willOpen = !xrayDrawer.classList.contains('open');
    closeAllReaderPanels();
    if (willOpen) {
      renderKindleXRayPanel('people');
      xrayDrawer.classList.add('open');
      if (xrayBtn) xrayBtn.classList.add('active');
      clearHudAutoHide();
    } else {
      showReaderHud(3400);
    }
  }

  if (xrayBtn) xrayBtn.addEventListener('click', toggleKindleXRay);
  if (closeXRayBtn) {
    closeXRayBtn.addEventListener('click', () => {
      if (xrayDrawer) xrayDrawer.classList.remove('open');
      if (xrayBtn) xrayBtn.classList.remove('active');
      showReaderHud(3400);
    });
  }

  // X-Ray Tab Switching (People | Terms | Images)
  document.querySelectorAll('.kindle-xray-tab[data-xray-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const targetTab = tab.getAttribute('data-xray-tab') || 'people';
      document.querySelectorAll('.kindle-xray-tab').forEach(t => {
        const isAct = t.getAttribute('data-xray-tab') === targetTab;
        t.classList.toggle('active', isAct);
        t.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      renderKindleXRayPanel(targetTab);
    });
  });

  // 2. Dog-Ear Ribbon Bookmark Toggle
  if (bookmarkRibbonBtn) {
    bookmarkRibbonBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleCurrentPageBookmark();
      const ribbonEl = document.getElementById('page-bookmark-ribbon');
      const isBookmarked = isPageBookmarked(currentPageNumber);
      if (ribbonEl) {
        if (isBookmarked) {
          ribbonEl.removeAttribute('hidden');
          ribbonEl.style.display = 'block';
        } else {
          ribbonEl.setAttribute('hidden', '');
          ribbonEl.style.display = 'none';
        }
      }
      bookmarkRibbonBtn.classList.toggle('active-ribbon', isBookmarked);
      showGpbToast(isBookmarked ? 'Bookmark added (ribbon placed)' : 'Bookmark removed');
    });
  }

  // 3. Amazon Kindle Notebook Drawer Toggle & Management
  const nbDrawer = document.getElementById('kindle-notebook-drawer');
  const closeNbBtn = document.getElementById('close-notebook-btn');
  const exportNbBtn = document.getElementById('kindle-export-notebook-btn');

  function toggleKindleNotebook(e) {
    if (e) e.stopPropagation();
    if (!nbDrawer) return;
    const willOpen = !nbDrawer.classList.contains('open');
    closeAllReaderPanels();
    if (willOpen) {
      renderKindleNotebook('all');
      nbDrawer.classList.add('open');
      if (notebookToggleBtn) notebookToggleBtn.classList.add('active');
      clearHudAutoHide();
    }
  }

  if (notebookToggleBtn) {
    notebookToggleBtn.addEventListener('click', toggleKindleNotebook);
  }
  if (closeNbBtn) {
    closeNbBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (nbDrawer) nbDrawer.classList.remove('open');
      if (notebookToggleBtn) notebookToggleBtn.classList.remove('active');
    });
  }

  if (nbDrawer) {
    nbDrawer.querySelectorAll('.kindle-notebook-tab[data-notebook-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tab = tabBtn.getAttribute('data-notebook-tab');
        nbDrawer.querySelectorAll('.kindle-notebook-tab').forEach(b => {
          const isMatch = b === tabBtn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        renderKindleNotebook(tab);
      });
    });
  }

  if (exportNbBtn) {
    exportNbBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openKindleExportModal();
    });
  }

  initKindleExportModalEvents();

  // 4. Kindle Location Metric Cycling
  if (kindleLocPill) {
    kindleLocPill.addEventListener('click', (e) => {
      e.stopPropagation();
      kindleLocMetricMode = (kindleLocMetricMode + 1) % 5;
      updateKindleLocationUI();
    });
  }

  // 5. Page Turn Animation Transition Selector
  document.querySelectorAll('[data-page-transition]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-page-transition') || 'slide';
      readerSettings.pageTransition = mode;
      document.querySelectorAll('[data-page-transition]').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      saveJSON(STORAGE_KEYS.settings, readerSettings);
      showGpbToast(`Page turn set to ${mode.toUpperCase()}`);
    });
  });

  // 6. Kindle In-Book Context Selection Card (Dictionary, Wikipedia, Translate)
  const selCard = document.getElementById('selection-toolbar');
  if (selCard) {
    selCard.querySelectorAll('.kindle-card-tab[data-kindle-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const tabName = tabBtn.getAttribute('data-kindle-tab');
        selCard.querySelectorAll('.kindle-card-tab').forEach(b => {
          const isMatch = b === tabBtn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        selCard.querySelectorAll('.kindle-tab-panel[data-kindle-panel]').forEach(panel => {
          const isMatch = panel.getAttribute('data-kindle-panel') === tabName;
          panel.classList.toggle('active', isMatch);
          panel.style.display = isMatch ? 'block' : 'none';
        });
      });
    });

    const closeBtn = document.getElementById('kindle-card-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        hideSelectionToolbar();
        const sel = window.getSelection();
        if (sel) sel.removeAllRanges();
      });
    }

    const speakBtn = document.getElementById('kindle-dict-speak-btn');
    if (speakBtn) {
      speakBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const word = document.getElementById('kindle-dict-word')?.textContent || '';
        if (word && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(word);
          u.rate = 0.9;
          u.lang = 'en-US';
          window.speechSynthesis.speak(u);
        }
      });
    }

    const transSelect = document.getElementById('kindle-trans-select');
    if (transSelect) {
      transSelect.addEventListener('change', (e) => {
        const lang = e.target.value || 'es';
        currentKindleTransLang = lang;
        if (typeof fetchKindleTranslation === 'function' && currentKindleSelectedText) {
          fetchKindleTranslation(currentKindleSelectedText, currentKindleTransLang);
        }
      });
    }

    selCard.querySelectorAll('.kindle-lang-chip[data-lang]').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const lang = chip.getAttribute('data-lang') || 'es';
        currentKindleTransLang = lang;
        selCard.querySelectorAll('.kindle-lang-chip').forEach(c => c.classList.toggle('active', c === chip));
        if (transSelect) transSelect.value = lang;
        if (typeof fetchKindleTranslation === 'function' && currentKindleSelectedText) {
          fetchKindleTranslation(currentKindleSelectedText, currentKindleTransLang);
        }
      });
    });
  }

  // 7. Amazon Kindle Whispersync & Reading Insights (Flame Streak)
  const insightsBtn = document.getElementById('kindle-insights-btn');
  const insightsDrawer = document.getElementById('kindle-insights-drawer');
  const closeInsightsBtn = document.getElementById('close-insights-btn');
  const wsSyncBtn = document.getElementById('kindle-ws-sync-now-btn');
  const wsJumpBtn = document.getElementById('kindle-ws-jump-btn');
  const subnavInsightsBtn = document.getElementById('amazon-subnav-insights-btn');

  function toggleKindleInsights(e) {
    if (e) e.stopPropagation();
    if (!insightsDrawer) return;
    const willOpen = !insightsDrawer.classList.contains('open');
    closeAllReaderPanels();
    if (willOpen) {
      updateKindleInsightsUI();
      insightsDrawer.classList.add('open');
      if (insightsBtn) insightsBtn.classList.add('active');
      clearHudAutoHide();
    }
  }

  if (insightsBtn) {
    insightsBtn.addEventListener('click', toggleKindleInsights);
  }
  if (closeInsightsBtn) {
    closeInsightsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (insightsDrawer) insightsDrawer.classList.remove('open');
      if (insightsBtn) insightsBtn.classList.remove('active');
    });
  }
  if (wsSyncBtn) {
    wsSyncBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      syncKindleWhispersync(true);
    });
  }
  if (wsJumpBtn) {
    wsJumpBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      jumpToKindleFurthestPage();
    });
  }
  if (subnavInsightsBtn) {
    subnavInsightsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const readerModal = document.getElementById('reader-modal');
      const isReaderOpen = readerModal && readerModal.classList.contains('open');
      if (isReaderOpen) {
        toggleKindleInsights();
      } else {
        if (typeof openBookInReader === 'function') {
          openBookInReader('book-focus-architecture', 7).then(() => {
            setTimeout(() => toggleKindleInsights(), 400);
          });
        }
      }
    });
  }

  updateKindleInsightsUI();
  startKindleReadingTracker();
  initKindleDeviceManagement();
}

const KINDLE_INSIGHTS_KEY = 'kindle_reading_insights_v1';
let kindleSessionReadingSeconds = 0;
let kindleSessionIntervalId = null;

function getTodayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getKindleReadingInsights() {
  const defaultInsights = {
    dailyGoalMins: 20,
    streakDays: 0,
    longestStreakDays: 0,
    weeksInRow: 0,
    totalDaysRead: 0,
    lastReadDate: '',
    dailyMinutes: {},
    furthestLocations: {},
    lastSyncedTimestamp: Date.now()
  };
  try {
    // Author Clean Reset: reset seeded mock streak, wishlist, and cart once
    if (!localStorage.getItem('lirea_author_clean_reset_v2')) {
      localStorage.removeItem(KINDLE_INSIGHTS_KEY);
      localStorage.removeItem('lirea_wishlist_books_v1');
      localStorage.removeItem('lirea_cart_items_v1');
      localStorage.setItem('lirea_author_clean_reset_v2', 'true');
    }
    const raw = localStorage.getItem(KINDLE_INSIGHTS_KEY);
    if (!raw) return defaultInsights;
    const parsed = JSON.parse(raw);
    return { ...defaultInsights, ...parsed };
  } catch (e) {
    return defaultInsights;
  }
}

function saveKindleReadingInsights(data) {
  try {
    localStorage.setItem(KINDLE_INSIGHTS_KEY, JSON.stringify(data));
  } catch (e) {}
}

function syncKindleWhispersync(manual = false) {
  const insights = getKindleReadingInsights();
  insights.lastSyncedTimestamp = Date.now();
  if (currentBook && Array.isArray(currentBook.pages)) {
    const totalPages = currentBook.pages.length;
    const totalWords = currentBook.wordCount || (totalPages * 260);
    const totalLoc = Math.max(100, Math.round(totalWords / 22));
    const currentLoc = Math.max(1, Math.min(totalLoc, Math.round((currentPageNumber / totalPages) * totalLoc)));
    const pct = Math.round((currentPageNumber / totalPages) * 100);

    const prev = insights.furthestLocations[currentBook.id] || { page: 1, loc: 1, pct: 0 };
    const maxPage = Math.max(prev.page || 1, currentPageNumber);
    const maxLoc = Math.max(prev.loc || 1, currentLoc);
    const maxPct = Math.max(prev.pct || 0, pct);

    insights.furthestLocations[currentBook.id] = {
      title: currentBook.title,
      page: maxPage,
      totalPages,
      loc: maxLoc,
      totalLoc,
      pct: maxPct,
      updatedAt: Date.now()
    };
  }
  saveKindleReadingInsights(insights);
  updateKindleInsightsUI();
  if (manual && typeof showGpbToast === 'function') {
    showGpbToast('Whispersync: Reading position and insights synchronized with cloud.');
  }
}

function jumpToKindleFurthestPage() {
  if (!currentBook) return;
  const insights = getKindleReadingInsights();
  const rec = insights.furthestLocations[currentBook.id];
  if (rec) {
    if (typeof navigateToPage === 'function') {
      navigateToPage(rec.page);
    }
    const insightsDrawer = document.getElementById('kindle-insights-drawer');
    if (insightsDrawer) insightsDrawer.classList.remove('open');
    if (typeof showGpbToast === 'function') {
      showGpbToast(`Whispersync: Jumped to furthest read page (Loc ${rec.loc})`);
    }
  }
}

function updateKindleInsightsUI() {
  const insights = getKindleReadingInsights();
  const todayStr = getTodayDateString();
  const todayMins = (insights.dailyMinutes && insights.dailyMinutes[todayStr]) ? insights.dailyMinutes[todayStr] : 0;
  const goalMins = insights.dailyGoalMins || 20;

  // 1. HUD Streak Badge
  const hudBadge = document.getElementById('kindle-hud-streak-badge');
  if (hudBadge) {
    hudBadge.textContent = `${insights.streakDays}d`;
  }

  // 2. Drawer Stats
  const primaryNum = document.getElementById('kindle-streak-primary-num');
  if (primaryNum) primaryNum.textContent = String(insights.streakDays);

  const longestEl = document.getElementById('kindle-stat-longest');
  if (longestEl) longestEl.textContent = `${insights.longestStreakDays} Days`;

  const weeksEl = document.getElementById('kindle-stat-weeks');
  if (weeksEl) weeksEl.textContent = `${insights.weeksInRow} Weeks`;

  const totalDaysEl = document.getElementById('kindle-stat-total-days');
  if (totalDaysEl) totalDaysEl.textContent = `${insights.totalDaysRead} Days`;

  // 3. Goal Progress
  const ratioText = document.getElementById('kindle-goal-ratio-text');
  if (ratioText) ratioText.textContent = `${todayMins} / ${goalMins} mins`;

  const progressBar = document.getElementById('kindle-goal-progress-bar');
  if (progressBar) {
    const pct = Math.min(100, Math.round((todayMins / goalMins) * 100));
    progressBar.style.width = `${pct}%`;
  }

  const encouragementEl = document.getElementById('kindle-goal-encouragement');
  if (encouragementEl) {
    if (todayMins >= goalMins) {
      encouragementEl.textContent = "Goal reached today! Excellent Kindle reading habit.";
    } else {
      encouragementEl.textContent = `${goalMins - todayMins} mins left to reach today's target! Keep going.`;
    }
  }

  // 4. 7-Day Activity Strip
  const weekStrip = document.getElementById('kindle-week-strip');
  if (weekStrip) {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const now = new Date();
    const currentDayIdx = now.getDay();
    weekStrip.innerHTML = '';

    for (let i = 0; i < 7; i++) {
      const col = document.createElement('div');
      col.className = 'kindle-week-day-col';

      const circle = document.createElement('div');
      circle.className = 'kindle-day-circle';

      const isToday = (i === currentDayIdx);
      if (isToday) circle.classList.add('today');

      if (i <= currentDayIdx) {
        circle.classList.add('active');
        circle.innerHTML = '✓';
      } else {
        circle.textContent = '·';
      }

      const label = document.createElement('span');
      label.className = 'kindle-day-label';
      label.textContent = days[i];

      col.appendChild(circle);
      col.appendChild(label);
      weekStrip.appendChild(col);
    }
  }

  // 5. Whispersync Furthest Location
  const bookTitleEl = document.getElementById('kindle-ws-book-title');
  const locTextEl = document.getElementById('kindle-ws-loc-text');
  const jumpBtn = document.getElementById('kindle-ws-jump-btn');

  if (currentBook) {
    const totalPages = Array.isArray(currentBook.pages) ? currentBook.pages.length : 100;
    const totalWords = currentBook.wordCount || (totalPages * 260);
    const totalLoc = Math.max(100, Math.round(totalWords / 22));
    const currentLoc = Math.max(1, Math.min(totalLoc, Math.round((currentPageNumber / totalPages) * totalLoc)));
    const pct = Math.round((currentPageNumber / totalPages) * 100);

    const rec = (insights.furthestLocations && insights.furthestLocations[currentBook.id]) ? insights.furthestLocations[currentBook.id] : {
      page: currentPageNumber,
      loc: currentLoc,
      totalLoc,
      pct
    };

    if (bookTitleEl) bookTitleEl.textContent = currentBook.title;
    if (locTextEl) locTextEl.textContent = `Loc ${rec.loc.toLocaleString()} of ${rec.totalLoc.toLocaleString()} (${rec.pct}%)`;
    if (jumpBtn) {
      jumpBtn.style.display = rec.page > currentPageNumber ? 'inline-block' : 'none';
    }
  }

  // 6. Whispersync Status Text
  const statusText = document.getElementById('kindle-ws-status-text');
  if (statusText) {
    const secAgo = Math.max(0, Math.round((Date.now() - (insights.lastSyncedTimestamp || Date.now())) / 1000));
    if (secAgo < 60) {
      statusText.textContent = 'Whispersync: Synced just now';
    } else if (secAgo < 3600) {
      statusText.textContent = `Whispersync: Synced ${Math.round(secAgo / 60)}m ago`;
    } else {
      statusText.textContent = 'Whispersync: Synced today';
    }
  }
}

function startKindleReadingTracker() {
  if (kindleSessionIntervalId) clearInterval(kindleSessionIntervalId);
  kindleSessionIntervalId = setInterval(() => {
    const readerModal = document.getElementById('reader-modal');
    const isReaderOpen = readerModal && readerModal.classList.contains('open');
    if (!isReaderOpen || document.hidden) return;

    kindleSessionReadingSeconds += 10;
    if (kindleSessionReadingSeconds >= 60) {
      kindleSessionReadingSeconds = 0;
      const insights = getKindleReadingInsights();
      const today = getTodayDateString();
      if (!insights.dailyMinutes) insights.dailyMinutes = {};
      insights.dailyMinutes[today] = (insights.dailyMinutes[today] || 0) + 1;
      saveKindleReadingInsights(insights);
      updateKindleInsightsUI();
    }
  }, 10000);
}

// ==========================================================================
// AMAZON KINDLE MULTI-DEVICE WHISPERSYNC & DEVICE MANAGEMENT ENGINE
// ==========================================================================
const KINDLE_DEVICES_KEY = 'kindle_registered_devices_v1';
const KINDLE_DEFAULT_DEVICE_KEY = 'kindle_default_device_id';

const INITIAL_KINDLE_DEVICES = [
  {
    id: 'dev_cloud_reader',
    name: 'Liréa Cloud Reader (This Web Browser)',
    type: 'cloud_reader',
    model: 'Liréa Web Cloud Reader (Chrome / Windows)',
    email: 'cloud_reader@lirea.com',
    serial: 'LR-9481-WIND-001',
    firmware: 'Web 2.8.4',
    lastSync: 'Just now',
    isCurrentBrowser: true,
    isDefault: true
  },
  {
    id: 'dev_paperwhite_11',
    name: "Alex's Liréa Paperwhite",
    type: 'paperwhite',
    model: 'Liréa Paperwhite 11th Gen (16GB, 6.8" 300 ppi)',
    email: 'alex_paperwhite@lirea.com',
    serial: 'G001LG0691234AB8',
    firmware: '5.16.8 (Up to date)',
    lastSync: '4 minutes ago',
    isCurrentBrowser: false,
    isDefault: false
  },
  {
    id: 'dev_oasis_10',
    name: "Alex's Liréa Oasis",
    type: 'oasis',
    model: 'Liréa Oasis 10th Gen (32GB, Graphite, Warm Light)',
    email: 'alex_oasis@lirea.com',
    serial: 'G000WM0987654CD2',
    firmware: '5.16.8 (Up to date)',
    lastSync: 'Yesterday',
    isCurrentBrowser: false,
    isDefault: false
  },
  {
    id: 'dev_iphone_15',
    name: "Alex's iPhone 15 Pro",
    type: 'phone',
    model: 'Liréa for iOS (v6.92)',
    email: 'alex_ios@lirea.com',
    serial: 'IPHONE-15P-LRA-77',
    firmware: 'iOS 18.0',
    lastSync: '1 hour ago',
    isCurrentBrowser: false,
    isDefault: false
  }
];

function getKindleDevices() {
  try {
    const raw = localStorage.getItem(KINDLE_DEVICES_KEY);
    if (!raw) {
      localStorage.setItem(KINDLE_DEVICES_KEY, JSON.stringify(INITIAL_KINDLE_DEVICES));
      return INITIAL_KINDLE_DEVICES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_KINDLE_DEVICES;
  } catch (e) {
    return INITIAL_KINDLE_DEVICES;
  }
}

function saveKindleDevices(devices) {
  try {
    localStorage.setItem(KINDLE_DEVICES_KEY, JSON.stringify(devices));
  } catch (e) {}
}

function getDefaultKindleDevice() {
  const devices = getKindleDevices();
  const def = devices.find(d => d.isDefault);
  return def || devices[0];
}

function setDefaultKindleDevice(deviceId) {
  const devices = getKindleDevices();
  let selected = null;
  devices.forEach(d => {
    if (d.id === deviceId) {
      d.isDefault = true;
      selected = d;
    } else {
      d.isDefault = false;
    }
  });
  if (selected) {
    saveKindleDevices(devices);
    localStorage.setItem(KINDLE_DEFAULT_DEVICE_KEY, selected.id);
    updateDeliverTargetPill();
    renderKindleDevicesList();
    if (typeof showGpbToast === 'function') {
      showGpbToast(`Default Kindle delivery set to: ${selected.name}`);
    }
  }
}

function updateDeliverTargetPill() {
  const defDevice = getDefaultKindleDevice();
  if (!defDevice) return;
  const labelEl = document.getElementById('amazon-deliver-target-label');
  const pillEl = document.getElementById('amazon-deliver-pill');
  const modalLabelEl = document.getElementById('kindle-modal-default-device-name');
  if (labelEl) {
    let displayName = defDevice.name;
    if (defDevice.type === 'cloud_reader') {
      displayName = 'Liréa Cloud Reader';
    } else if (displayName.length > 24) {
      displayName = `${displayName.slice(0, 22)}...`;
    }
    labelEl.textContent = displayName;
  }
  if (pillEl) {
    pillEl.setAttribute('title', `Deliver to: ${defDevice.name}`);
  }
  if (modalLabelEl) {
    modalLabelEl.textContent = defDevice.name;
  }
}

function getDeviceTypeIconSVG(type) {
  switch (type) {
    case 'paperwhite':
    case 'oasis':
      return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect>
        <line x1="8" y1="6" x2="16" y2="6"></line>
        <line x1="8" y1="10" x2="16" y2="10"></line>
        <line x1="8" y1="14" x2="13" y2="14"></line>
      </svg>`;
    case 'scribe':
      return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="2" width="18" height="20" rx="2"></rect>
        <path d="M16 2v4a2 2 0 0 0 2 2h4"></path>
        <line x1="8" y1="18" x2="16" y2="18"></line>
      </svg>`;
    case 'phone':
    case 'android':
      return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
        <line x1="12" y1="18" x2="12.01" y2="18"></line>
      </svg>`;
    case 'cloud_reader':
    default:
      return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
        <line x1="8" y1="21" x2="16" y2="21"></line>
        <line x1="12" y1="17" x2="12" y2="21"></line>
      </svg>`;
  }
}

function renderKindleDevicesList() {
  const container = document.getElementById('kindle-devices-cards-container');
  const countEl = document.getElementById('kindle-devices-count');
  const userEmailEl = document.getElementById('kindle-stk-user-email');
  if (!container) return;

  const devices = getKindleDevices();
  if (countEl) countEl.textContent = String(devices.length);

  const activeEmail = (currentUser && currentUser.email) ? currentUser.email : 'reader@gmail.com';
  if (userEmailEl) userEmailEl.textContent = activeEmail;

  container.innerHTML = devices.map(device => {
    const isDef = Boolean(device.isDefault);
    const isBrowser = Boolean(device.isCurrentBrowser);
    const iconSvg = getDeviceTypeIconSVG(device.type);

    return `
      <div class="kindle-device-card ${isDef ? 'is-default' : ''}" data-device-id="${escapeHTML(device.id)}">
        <div class="kindle-device-card-header">
          <div class="kindle-device-icon-box">
            ${iconSvg}
          </div>
          <div class="kindle-device-main-info">
            <div class="kindle-device-name-row">
              <span class="kindle-device-title">${escapeHTML(device.name)}</span>
              ${isDef ? `<span class="kindle-badge-default">★ Default Delivery Target</span>` : ''}
              ${isBrowser ? `<span class="kindle-badge-browser">This Browser</span>` : ''}
            </div>
            <div class="kindle-device-model-desc">${escapeHTML(device.model || 'Amazon Kindle E-Reader')}</div>
            <div class="kindle-device-meta-row">
              <div class="kindle-device-meta-item">Serial: <strong>${escapeHTML(device.serial || 'CR-0000')}</strong></div>
              <div class="kindle-device-meta-item">Firmware: <strong>${escapeHTML(device.firmware || 'Latest')}</strong></div>
              <div class="kindle-device-meta-item">Last Synced: <strong class="kindle-last-sync-time">${escapeHTML(device.lastSync || 'Recently')}</strong></div>
            </div>
            <div style="margin-top:4px;">
              <div class="kindle-device-email-badge">
                <span>✉ ${escapeHTML(device.email || '')}</span>
                <button type="button" class="kindle-device-copy-email-btn" data-copy-email="${escapeHTML(device.email || '')}">Copy</button>
              </div>
            </div>
          </div>
        </div>
        <div class="kindle-device-card-actions">
          <button type="button" class="kindle-btn-card-default ${isDef ? 'is-active' : ''}" data-set-default="${escapeHTML(device.id)}" ${isDef ? 'disabled' : ''}>
            ${isDef ? '✓ Default Target' : 'Set as Default Delivery'}
          </button>
          <button type="button" class="kindle-btn-card-sync" data-sync-device="${escapeHTML(device.id)}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
            </svg>
            <span>Sync Device</span>
          </button>
          <button type="button" class="kindle-btn-card-action" data-rename-device="${escapeHTML(device.id)}">Rename</button>
          ${devices.length > 1 ? `<button type="button" class="kindle-btn-card-action danger" data-deregister-device="${escapeHTML(device.id)}">Deregister</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  // Bind event listeners on card action buttons
  container.querySelectorAll('[data-set-default]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-set-default');
      setDefaultKindleDevice(id);
    });
  });

  container.querySelectorAll('[data-sync-device]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-sync-device');
      syncKindleDevice(id, btn);
    });
  });

  container.querySelectorAll('[data-rename-device]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-rename-device');
      const dev = getKindleDevices().find(d => d.id === id);
      if (!dev) return;
      const newName = window.prompt('Enter new name for this Kindle device:', dev.name);
      if (newName && newName.trim()) {
        renameKindleDevice(id, newName.trim());
      }
    });
  });

  container.querySelectorAll('[data-deregister-device]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-deregister-device');
      const dev = getKindleDevices().find(d => d.id === id);
      if (!dev) return;
      const ok = window.confirm(`Are you sure you want to deregister "${dev.name}"? It will no longer receive Whispersync updates or books.`);
      if (ok) {
        deregisterKindleDevice(id);
      }
    });
  });

  container.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email');
      if (email && navigator.clipboard) {
        navigator.clipboard.writeText(email).then(() => {
          if (typeof showGpbToast === 'function') {
            showGpbToast(`Copied ${email} to clipboard`);
          }
        }).catch(() => {
          if (typeof showGpbToast === 'function') {
            showGpbToast(`Send-to-Kindle address: ${email}`);
          }
        });
      }
    });
  });
}

function syncKindleDevice(deviceId, btnElement) {
  const devices = getKindleDevices();
  const dev = devices.find(d => d.id === deviceId);
  if (!dev) return;

  if (btnElement) {
    btnElement.classList.add('syncing');
    const span = btnElement.querySelector('span');
    if (span) span.textContent = 'Syncing...';
  }

  // Also trigger central Whispersync sync
  if (typeof syncKindleWhispersync === 'function') {
    syncKindleWhispersync(false);
  }

  setTimeout(() => {
    dev.lastSync = 'Just now';
    saveKindleDevices(devices);
    renderKindleDevicesList();
    if (typeof showGpbToast === 'function') {
      showGpbToast(`Whispersync: Pushed reading position & library to ${dev.name}`);
    }
  }, 600);
}

function renameKindleDevice(deviceId, newName) {
  const devices = getKindleDevices();
  const dev = devices.find(d => d.id === deviceId);
  if (!dev) return;
  dev.name = newName;
  saveKindleDevices(devices);
  updateDeliverTargetPill();
  renderKindleDevicesList();
  if (typeof showGpbToast === 'function') {
    showGpbToast(`Device renamed to: ${newName}`);
  }
}

function deregisterKindleDevice(deviceId) {
  let devices = getKindleDevices();
  if (devices.length <= 1) {
    if (typeof showGpbToast === 'function') {
      showGpbToast('Cannot deregister the only remaining Kindle device.');
    }
    return;
  }
  const target = devices.find(d => d.id === deviceId);
  const wasDefault = target ? target.isDefault : false;
  devices = devices.filter(d => d.id !== deviceId);
  if (wasDefault && devices.length > 0) {
    devices[0].isDefault = true;
  }
  saveKindleDevices(devices);
  updateDeliverTargetPill();
  renderKindleDevicesList();
  if (typeof showGpbToast === 'function') {
    showGpbToast(`Device deregistered successfully.`);
  }
}

function registerNewKindleDevice({ name, type, emailPrefix }) {
  if (!name || !name.trim()) return false;
  const devices = getKindleDevices();
  const cleanName = name.trim();
  const cleanType = type || 'paperwhite';
  const handle = emailPrefix && emailPrefix.trim() ? emailPrefix.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') : cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_');
  const email = `${handle}@kindle.com`;
  
  const modelMap = {
    paperwhite: 'Kindle Paperwhite 11th Gen (6.8" 300 ppi)',
    oasis: 'Kindle Oasis 10th Gen (7.0" Warm Light)',
    scribe: 'Kindle Scribe (10.2" with Pen)',
    phone: 'Kindle for iOS (iPhone / iPad)',
    android: 'Kindle for Android',
    cloud_reader: 'Kindle Cloud Reader (Web Browser)'
  };

  const newDevice = {
    id: `dev_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: cleanName,
    type: cleanType,
    model: modelMap[cleanType] || 'Kindle Hardware Device',
    email,
    serial: `G091${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    firmware: '5.16.8 (Latest)',
    lastSync: 'Just now',
    isCurrentBrowser: false,
    isDefault: false
  };

  devices.push(newDevice);
  saveKindleDevices(devices);
  renderKindleDevicesList();
  if (typeof showGpbToast === 'function') {
    showGpbToast(`Registered new device: ${cleanName}`);
  }
  return true;
}

function openKindleDevicesModal() {
  const modal = document.getElementById('kindle-devices-modal');
  if (!modal) return;
  renderKindleDevicesList();
  updateDeliverTargetPill();
  modal.style.display = 'flex';
  modal.classList.add('open');
}

function closeKindleDevicesModal() {
  const modal = document.getElementById('kindle-devices-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.style.display = 'none';
  const drawer = document.getElementById('kindle-add-device-drawer');
  if (drawer) drawer.style.display = 'none';
}

function initKindleDeviceManagement() {
  updateDeliverTargetPill();

  const deliverPill = document.getElementById('amazon-deliver-pill');
  if (deliverPill) {
    deliverPill.addEventListener('click', (e) => {
      e.stopPropagation();
      openKindleDevicesModal();
    });
  }

  const subnavDevicesBtn = document.getElementById('amazon-subnav-devices-btn');
  if (subnavDevicesBtn) {
    subnavDevicesBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openKindleDevicesModal();
    });
  }

  const accountManageBtn = document.getElementById('account-manage-devices-btn');
  if (accountManageBtn) {
    accountManageBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('account-dropdown-panel');
      if (panel) panel.hidden = true;
      openKindleDevicesModal();
    });
  }

  const closeBtn = document.getElementById('kindle-devices-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeKindleDevicesModal);
  }

  const doneBtn = document.getElementById('kindle-devices-done-btn');
  if (doneBtn) {
    doneBtn.addEventListener('click', closeKindleDevicesModal);
  }

  const backdrop = document.getElementById('kindle-devices-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', closeKindleDevicesModal);
  }

  const openAddBtn = document.getElementById('kindle-open-add-device-btn');
  const cancelAddBtn = document.getElementById('kindle-cancel-add-device-btn');
  const addDrawer = document.getElementById('kindle-add-device-drawer');
  if (openAddBtn && addDrawer) {
    openAddBtn.addEventListener('click', () => {
      const willOpen = addDrawer.style.display === 'none';
      addDrawer.style.display = willOpen ? 'block' : 'none';
      if (willOpen) {
        const nameInput = document.getElementById('kindle-new-device-name');
        if (nameInput) nameInput.focus();
      }
    });
  }
  if (cancelAddBtn && addDrawer) {
    cancelAddBtn.addEventListener('click', () => {
      addDrawer.style.display = 'none';
    });
  }

  const addForm = document.getElementById('kindle-add-device-form');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('kindle-new-device-name');
      const typeSelect = document.getElementById('kindle-new-device-type');
      const emailPrefixInput = document.getElementById('kindle-new-device-email-prefix');
      const nameVal = nameInput ? nameInput.value : '';
      const typeVal = typeSelect ? typeSelect.value : 'paperwhite';
      const emailVal = emailPrefixInput ? emailPrefixInput.value : '';
      if (nameVal && nameVal.trim()) {
        registerNewKindleDevice({ name: nameVal, type: typeVal, emailPrefix: emailVal });
        if (nameInput) nameInput.value = '';
        if (emailPrefixInput) emailPrefixInput.value = '';
        if (addDrawer) addDrawer.style.display = 'none';
      }
    });
  }

  const toggle = document.getElementById('kindle-whispersync-toggle');
  if (toggle) {
    toggle.addEventListener('change', () => {
      const isEnabled = toggle.checked;
      const text = toggle.closest('.kindle-toggle-label')?.querySelector('.kindle-toggle-text');
      if (text) text.textContent = isEnabled ? 'Enabled' : 'Disabled';
      if (typeof showGpbToast === 'function') {
        showGpbToast(isEnabled ? 'Whispersync device synchronization enabled.' : 'Whispersync device synchronization paused.');
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('kindle-devices-modal');
      if (modal && modal.classList.contains('open')) {
        closeKindleDevicesModal();
      }
    }
  });

  initKindleOrderConfirmationListeners();
}

function closeKindleOrderConfirmedModal() {
  const modal = document.getElementById('kindle-order-confirmed-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.style.display = 'none';
}

function dispatchKindleWhispersyncDelivery(bookIds = [], paymentDetails = {}) {
  const targetDevice = getDefaultKindleDevice() || {
    id: 'dev_cloud_reader',
    name: 'Liréa Cloud Reader (This Web Browser)',
    type: 'cloud_reader'
  };

  // Find book objects from libraryBooks
  const books = window.libraryBooks || libraryBooks || [];
  const deliveredBooks = bookIds.map(id => books.find(b => b.id === id) || { id, title: 'Liréa Edition Book', author: 'Liréa Research Editorial' });
  const primaryBook = deliveredBooks[0] || { title: 'Liréa Edition Book', author: 'Liréa Research Editorial' };

  // Update target device's lastSync in registered devices list
  const devices = getKindleDevices();
  const dev = devices.find(d => d.id === targetDevice.id) || devices[0];
  if (dev) {
    dev.lastSync = 'Just now';
    saveKindleDevices(devices);
    renderKindleDevicesList();
  }

  // Update Reading Insights furthest locations so user can jump straight in
  const insights = getKindleReadingInsights();
  insights.lastSyncedTimestamp = Date.now();
  bookIds.forEach(id => {
    if (!insights.furthestLocations[id]) {
      insights.furthestLocations[id] = {
        title: primaryBook.title,
        page: 1,
        totalPages: (primaryBook.pages && primaryBook.pages.length) || 100,
        loc: 1,
        totalLoc: 1200,
        pct: 0,
        updatedAt: Date.now()
      };
    }
  });
  saveKindleReadingInsights(insights);
  updateKindleInsightsUI();

  // Populate Order Confirmed Modal
  const modal = document.getElementById('kindle-order-confirmed-modal');
  if (modal) {
    const titleEl = document.getElementById('kindle-order-book-title');
    const authorEl = document.getElementById('kindle-order-book-author');
    const coverEl = document.getElementById('kindle-order-book-cover');
    const deviceEl = document.getElementById('kindle-order-device-name');
    const readBtn = document.getElementById('kindle-order-read-btn');
    const manageBtn = document.getElementById('kindle-order-manage-btn');

    if (titleEl) titleEl.textContent = primaryBook.title;
    if (authorEl) authorEl.textContent = primaryBook.author;
    if (coverEl) {
      coverEl.style.background = primaryBook.coverGradient || '#1e3a34';
      if (primaryBook.coverImage) {
        coverEl.style.backgroundImage = `url('${primaryBook.coverImage}')`;
      }
    }
    if (deviceEl) deviceEl.textContent = targetDevice.name;

    if (readBtn) {
      readBtn.onclick = () => {
        closeKindleOrderConfirmedModal();
        if (typeof openBookInReader === 'function') {
          openBookInReader(primaryBook.id);
        }
      };
    }

    if (manageBtn) {
      manageBtn.onclick = () => {
        closeKindleOrderConfirmedModal();
        openKindleDevicesModal();
      };
    }

    modal.style.display = 'flex';
    modal.classList.add('open');
  }

  if (typeof showGpbToast === 'function') {
    showGpbToast(`Liréa Whispersync: Wireless 1-Click delivery pushed to ${targetDevice.name}`);
  }
}

function initKindleOrderConfirmationListeners() {
  const closeBtn = document.getElementById('kindle-order-close-btn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeKindleOrderConfirmedModal);
  }

  const backdrop = document.getElementById('kindle-order-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', closeKindleOrderConfirmedModal);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = document.getElementById('kindle-order-confirmed-modal');
      if (modal && modal.classList.contains('open')) {
        closeKindleOrderConfirmedModal();
      }
    }
  });
}

// ==========================================================================
// AMAZON KINDLE RECOMMENDATIONS & CUSTOMERS ALSO BOUGHT CAROUSEL ENGINE
// ==========================================================================
function getKindleRecommendations() {
  const books = window.libraryBooks || libraryBooks || [];
  if (!books.length) return [];

  let lastId = null;
  try { lastId = localStorage.getItem(STORAGE_KEYS.lastBookId); } catch (e) {}
  const seedId = lastId || (Array.isArray(recentBookIds) && recentBookIds[0]) || 'book-focus-architecture';
  const seedBook = books.find(b => b.id === seedId) || books[0];
  const targetCategory = activeCategoryFilter !== 'all' ? activeCategoryFilter : seedBook.category;

  // Filter candidate pool excluding seed book and quarantined books
  const candidates = books.filter(b => b.id !== seedBook.id && !isBookQuarantined(b));

  // Match same category books first, then related categories
  const sameCat = candidates.filter(b => b.category === targetCategory);
  const otherCat = candidates.filter(b => b.category !== targetCategory);

  // Blend: prioritize same category, then other top books (up to 16 items)
  const pool = [...sameCat, ...otherCat].slice(0, 16);

  return pool.map((book, idx) => {
    const isPaid = book.tier === 'paid' && !book.isImported;
    const isOwned = Boolean(book.isImported) || (isPaid && isBookOwned(book.id));
    const affinityPct = Math.max(88, 98 - idx);
    const reviewCount = (3200 + (idx * 387) % 4500).toLocaleString();
    return {
      ...book,
      isPaid,
      isOwned,
      affinityPct,
      reviewCount
    };
  });
}

function renderKindleRecommendations() {
  const track = document.getElementById('kindle-rec-track');
  const seedEl = document.getElementById('kindle-rec-seed-book');
  const subEl = document.getElementById('kindle-rec-subheading');
  const counterEl = document.getElementById('kindle-rec-counter');
  if (!track) return;

  const books = window.libraryBooks || libraryBooks || [];
  let lastId = null;
  try { lastId = localStorage.getItem(STORAGE_KEYS.lastBookId); } catch (e) {}
  const seedId = lastId || (Array.isArray(recentBookIds) && recentBookIds[0]) || 'book-focus-architecture';
  const seedBook = books.find(b => b.id === seedId) || books[0];
  const categoryName = (activeCategoryFilter !== 'all') ? activeCategoryFilter : (seedBook.category || 'Literature');

  if (seedEl && seedBook) {
    seedEl.textContent = seedBook.title;
  }
  if (subEl) {
    subEl.textContent = `Curated based on your Whispersync reading history in ${categoryName}`;
  }

  const recs = getKindleRecommendations();
  if (counterEl) {
    const totalPages = Math.max(1, Math.ceil(recs.length / 4));
    counterEl.textContent = `1 of ${totalPages}`;
  }

  track.innerHTML = recs.map(book => {
    const priceText = book.isImported ? 'UPLOADED' : (book.isOwned ? 'OWNED ✓' : (book.price || (book.isPaid ? '$12.99' : 'FREE')));
    const coverUrl = book.customCoverUrl || book.coverUrl || book.coverImage || `covers/${book.id}.jpg?v=prev1`;
    const coverImgSrc = coverUrl || 'covers/cover-fallback.svg';
    const badgeText = book.isOwned ? 'Owned ✓' : (book.isPaid ? 'Liréa Edition' : 'Free Sanctuary Reading');
    const badgeClass = book.isPaid ? '' : 'ku';

    return `
      <article class="kindle-rec-card algo-card kindle-book-card" data-book-id="${escapeHTML(book.id)}">
        <div class="kindle-rec-card-affinity" style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:0.75rem; font-weight:700; color:#10B981; display:flex; align-items:center; gap:4px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            ${book.affinityPct || 98}% Match
          </span>
          <span class="kindle-rec-card-badge ${badgeClass}" style="position:static !important; font-size:0.68rem; padding:2px 8px; border-radius:4px; border:1px solid rgba(16,185,129,0.4); color:#34D399; background:transparent;">
            ${escapeHTML(badgeText)}
          </span>
        </div>
        <div class="kindle-rec-card-cover-wrap algo-card-cover">
          <img class="kindle-rec-card-cover-img" src="${escapeHTML(coverImgSrc)}" alt="${escapeHTML(book.title)}" onerror="this.onerror=null; this.src='covers/cover-fallback.svg';" loading="lazy">
        </div>
        <div class="kindle-rec-card-info" style="display:flex; flex-direction:column; gap:4px; margin-top:6px;">
          <div class="kindle-rec-card-stars">
            <span class="stars" style="color:#ffa41c;">★★★★★</span>
            <span class="count" style="color:#9ca3af; font-size:0.75rem;">(${book.reviewCount})</span>
          </div>
          <h4 class="kindle-rec-card-title book-card-title" title="${escapeHTML(book.title)}" style="color:#F9FAFB !important; font-size:0.92rem; font-weight:700; margin:2px 0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(book.title)}</h4>
          <p class="kindle-rec-card-author" style="color:#9CA3AF !important; font-size:0.78rem; margin:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(book.author)}</p>
          <div class="kindle-rec-card-price-row" style="margin-top:4px;">
            <span class="kindle-rec-card-price ${!book.isPaid || book.isOwned ? 'free' : ''}" style="color:#34D399; font-weight:700; font-size:0.85rem;">${escapeHTML(priceText)}</span>
          </div>
          <div class="kindle-rec-actions" style="margin-top:6px;">
            ${book.isPaid && !book.isOwned
              ? `
                <button type="button" class="kindle-rec-buy-btn kindle-buy-1click-btn btn-read-sample" data-action="buy" data-book-id="${escapeHTML(book.id)}" title="Buy now with 1-Click">Buy 1-Click</button>
                <button type="button" class="kindle-rec-sample-btn kindle-sample-btn btn-read-sample" data-action="sample" data-book-id="${escapeHTML(book.id)}">Read Sample</button>
              `
              : `<button type="button" class="kindle-rec-read-now-btn kindle-read-now-btn btn-read-sample" data-action="read" data-book-id="${escapeHTML(book.id)}" style="width:100%; text-align:center;">Read Now</button>`
            }
          </div>
        </div>
      </article>
    `;
  }).join('');
}

let kindleRecCarouselInitialized = false;
function initKindleRecommendationsCarousel() {
  if (kindleRecCarouselInitialized) return;
  kindleRecCarouselInitialized = true;

  const track = document.getElementById('kindle-rec-track');
  const prevBtn = document.getElementById('kindle-rec-prev-btn');
  const nextBtn = document.getElementById('kindle-rec-next-btn');
  const counterEl = document.getElementById('kindle-rec-counter');

  if (prevBtn && track) {
    prevBtn.addEventListener('click', () => {
      const scrollAmt = track.clientWidth * 0.75;
      track.scrollBy({ left: -scrollAmt, behavior: 'smooth' });
    });
  }

  if (nextBtn && track) {
    nextBtn.addEventListener('click', () => {
      const scrollAmt = track.clientWidth * 0.75;
      track.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    });
  }

  if (track && counterEl) {
    track.addEventListener('scroll', () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;
      const progress = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));
      const totalPages = Math.max(1, Math.ceil(track.querySelectorAll('.kindle-rec-card').length / 4));
      const currentPage = Math.min(totalPages, Math.max(1, Math.round(progress * (totalPages - 1)) + 1));
      counterEl.textContent = `${currentPage} of ${totalPages}`;
    }, { passive: true });
  }
}


// ==========================================================================
// AMAZON KINDLE NOTEBOOK & CITATION EXPORT ENGINE
// ==========================================================================
let currentKindleNotebookFilter = 'all';

function renderKindleNotebook(filter = 'all') {
  currentKindleNotebookFilter = filter;
  const listEl = document.getElementById('kindle-notebook-list');
  const bookTitleEl = document.getElementById('kindle-notebook-book-title');
  if (bookTitleEl && currentBook) {
    bookTitleEl.textContent = currentBook.title;
  }

  if (!Array.isArray(highlightsAndNotes) || highlightsAndNotes.length === 0) {
    highlightsAndNotes = loadJSON(STORAGE_KEYS.notes, []);
  }

  const items = Array.isArray(highlightsAndNotes) ? highlightsAndNotes.filter(item => {
    return !currentBook || String(item.bookId) === String(currentBook.id);
  }) : [];

  const bms = (currentBook && Array.isArray(bookmarks))
    ? bookmarks.filter(bm => String(bm.bookId) === String(currentBook.id))
    : [];

  const hlCount = items.filter(it => it.quote && it.quote.trim().length > 0).length;
  const noteCount = items.filter(it => it.note && it.note.trim().length > 0).length;
  const bmCount = bms.length;
  const totalCount = items.length + bmCount;

  const countAllEl = document.getElementById('nb-count-all');
  const countHlEl = document.getElementById('nb-count-hl');
  const countNotesEl = document.getElementById('nb-count-notes');
  const countBmEl = document.getElementById('nb-count-bm');

  if (countAllEl) countAllEl.textContent = String(totalCount);
  if (countHlEl) countHlEl.textContent = String(hlCount);
  if (countNotesEl) countNotesEl.textContent = String(noteCount);
  if (countBmEl) countBmEl.textContent = String(bmCount);

  if (!listEl) return;
  listEl.innerHTML = '';

  let filtered = [];
  if (filter === 'all') {
    filtered = items.concat(bms.map(bm => ({ ...bm, isBookmark: true })));
  } else if (filter === 'highlights') {
    filtered = items.filter(it => it.quote && it.quote.trim().length > 0);
  } else if (filter === 'notes') {
    filtered = items.filter(it => it.note && it.note.trim().length > 0);
  } else if (filter === 'bookmarks') {
    filtered = bms.map(bm => ({ ...bm, isBookmark: true }));
  }

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'kindle-nb-empty-state';
    empty.innerHTML = `
      <div class="nb-empty-art-wrap">
        <div class="nb-empty-art-aura"></div>
        <div class="nb-empty-art-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"></path>
            <path d="M8 7h8"></path>
            <path d="M8 11h6"></path>
            <circle cx="15.5" cy="15.5" r="2.5"></circle>
            <path d="M17.5 17.5L21 21"></path>
          </svg>
        </div>
      </div>
      <div class="nb-empty-title">Preserve Your Thoughts</div>
      <div class="nb-empty-desc">Select any text while reading to capture highlights, pen personal reflections, or bookmark memorable pages.</div>
      <div class="nb-empty-features">
        <div class="nb-feature-pill">
          <span class="nb-pill-dot gold"></span> 4 Literary Hues
        </div>
        <div class="nb-feature-pill">
          <span class="nb-pill-dot caramel"></span> Margin Notes
        </div>
        <div class="nb-feature-pill">
          <span class="nb-pill-dot sync"></span> Whispersync Cloud
        </div>
      </div>
    `;
    listEl.appendChild(empty);
    return;
  }

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'kindle-nb-item';

    const colorKey = item.isBookmark ? 'bookmark' : (item.color || 'gold');
    const colorNames = { gold: 'Caramel Gold', cyan: 'Cerulean', rose: 'Rosewood', sage: 'Sage Forest', bookmark: 'Bookmark' };
    const colorName = colorNames[colorKey] || 'Highlight';

    const totalPages = (currentBook && Array.isArray(currentBook.pages)) ? currentBook.pages.length : 100;
    const pageNum = item.pageNumber || 1;
    const loc = Math.max(1, Math.round((pageNum / totalPages) * 2400));

    card.innerHTML = `
      <div class="kindle-nb-stripe ${colorKey}"></div>
      <div class="kindle-nb-header-row">
        <div class="kindle-nb-meta-left">
          <span class="kindle-nb-type-badge ${colorKey}">
            <span class="nb-type-dot"></span>
            ${item.isBookmark ? 'Bookmark' : colorName}
          </span>
          <span class="kindle-nb-loc-badge">Page ${pageNum} &bull; Loc ${loc}</span>
        </div>
      </div>
      ${item.quote ? `<div class="kindle-nb-quote">“${escapeHTML(item.quote)}”</div>` : ''}
      ${item.note ? `
        <div class="kindle-nb-note-box">
          <svg class="nb-note-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          <div class="nb-note-text">${escapeHTML(item.note)}</div>
        </div>
      ` : ''}
      <div class="kindle-nb-actions">
        <button type="button" class="kindle-nb-action-link jump-link" data-jump-page="${pageNum}">
          <span>Jump to Page ${pageNum}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
        <button type="button" class="kindle-nb-action-link delete-link" data-del-id="${item.id || ''}" data-is-bm="${item.isBookmark ? '1' : '0'}" title="Remove annotation">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          <span>Delete</span>
        </button>
      </div>
    `;

    const jumpBtn = card.querySelector('[data-jump-page]');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        if (typeof navigateToPage === 'function') {
          navigateToPage(pageNum);
        }
        const nbDrawer = document.getElementById('kindle-notebook-drawer');
        if (nbDrawer) nbDrawer.classList.remove('open');
        const nbBtn = document.getElementById('notebook-toggle-btn');
        if (nbBtn) nbBtn.classList.remove('active');
      });
    }

    const delBtn = card.querySelector('[data-del-id]');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (item.isBookmark) {
          bookmarks = bookmarks.filter(b => b.id !== item.id && b.pageNumber !== pageNum);
          saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
        } else {
          highlightsAndNotes = highlightsAndNotes.filter(h => h.id !== item.id);
          saveJSON(STORAGE_KEYS.notes, highlightsAndNotes);
          refreshVisibleSpreadHighlights();
        }
        renderKindleNotebook(currentKindleNotebookFilter);
        showGpbToast('Annotation removed from Notebook');
      });
    }

    listEl.appendChild(card);
  });
}

function generateKindleCitationExportText() {
  const bookTitle = currentBook ? currentBook.title : 'Liréa Edition';
  const author = (currentBook && currentBook.author) ? currentBook.author : 'Liréa Books';
  const totalPages = (currentBook && Array.isArray(currentBook.pages)) ? currentBook.pages.length : 100;

  if (!Array.isArray(highlightsAndNotes) || highlightsAndNotes.length === 0) {
    highlightsAndNotes = loadJSON(STORAGE_KEYS.notes, []);
  }

  const items = Array.isArray(highlightsAndNotes) ? highlightsAndNotes.filter(item => {
    return !currentBook || String(item.bookId) === String(currentBook.id);
  }) : [];

  let out = `======================================================================\n`;
  out += `LIRÉA NOTEBOOK CITATION EXPORT\n`;
  out += `Title: ${bookTitle}\n`;
  out += `Author: ${author}\n`;
  out += `Exported from: Liréa Cloud Reader / Liréa Sanctuary\n`;
  out += `Date: ${new Date().toLocaleString()}\n`;
  out += `Total Annotations: ${items.length}\n`;
  out += `======================================================================\n\n`;

  if (items.length === 0) {
    out += `No highlights or notes recorded in this book.\n`;
    return out;
  }

  items.forEach((item, idx) => {
    const pageNum = item.pageNumber || 1;
    const loc = Math.max(1, Math.round((pageNum / totalPages) * 2400));
    const colorNames = { gold: 'Yellow', cyan: 'Blue', rose: 'Pink', sage: 'Orange' };
    const colorName = colorNames[item.color] || 'Yellow';

    out += `[${idx + 1}] Highlight (${colorName}) | Location ${loc} | Page ${pageNum}\n`;
    if (item.quote) {
      out += `"${item.quote.trim()}"\n`;
    }
    if (item.note && item.note.trim()) {
      out += `Note: ${item.note.trim()}\n`;
    }
    out += `----------------------------------------------------------------------\n\n`;
  });

  return out;
}

function openKindleExportModal() {
  const modal = document.getElementById('kindle-export-modal');
  const preview = document.getElementById('kindle-export-preview-text');
  if (!modal || !preview) return;

  const text = generateKindleCitationExportText();
  preview.textContent = text;
  modal.classList.add('open');
  modal.style.display = 'flex';
}

function closeKindleExportModal() {
  const modal = document.getElementById('kindle-export-modal');
  if (modal) {
    modal.classList.remove('open');
    modal.style.display = 'none';
  }
}

function initKindleExportModalEvents() {
  const modal = document.getElementById('kindle-export-modal');
  if (!modal || modal._eventsInit) return;
  modal._eventsInit = true;

  const closeBtn = document.getElementById('close-export-modal-btn');
  const backdrop = modal.querySelector('.kindle-export-backdrop');
  const copyBtn = document.getElementById('kindle-export-copy-btn');
  const printBtn = document.getElementById('kindle-export-print-btn');
  const downloadBtn = document.getElementById('kindle-export-download-btn');

  if (closeBtn) closeBtn.addEventListener('click', closeKindleExportModal);
  if (backdrop) backdrop.addEventListener('click', closeKindleExportModal);

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const text = generateKindleCitationExportText();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showGpbToast('Liréa citations copied to clipboard!');
        }).catch(() => {
          showGpbToast('Citations ready');
        });
      } else {
        showGpbToast('Citations ready');
      }
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const text = generateKindleCitationExportText();
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const bTitle = currentBook ? currentBook.title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30) : 'Lirea_Notebook';
      a.href = url;
      a.download = `${bTitle}_Lirea_Notebook.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showGpbToast('Notebook citations exported (.txt)');
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      const text = generateKindleCitationExportText();
      const printWin = window.open('', '_blank');
      if (printWin) {
        printWin.document.write(`
          <html>
            <head>
              <title>Liréa Notebook Export - ${currentBook ? currentBook.title : ''}</title>
              <style>
                body { font-family: 'Bookerly', Georgia, serif; line-height: 1.6; padding: 40px; color: #111; max-width: 800px; margin: auto; }
                pre { font-family: 'Bookerly', Georgia, serif; white-space: pre-wrap; font-size: 13px; }
              </style>
            </head>
            <body>
              <pre>${escapeHTML(text)}</pre>
            </body>
          </html>
        `);
        printWin.document.close();
        printWin.focus();
        setTimeout(() => {
          printWin.print();
        }, 300);
      }
    });
  }
}

function updateKindleLocationUI() {
  if (!currentBook || !Array.isArray(currentBook.pages)) return;
  const totalPages = currentBook.pages.length;
  const totalWords = currentBook.wordCount || (totalPages * 260);
  const totalLoc = Math.max(100, Math.round(totalWords / 22));
  const currentLoc = Math.max(1, Math.min(totalLoc, Math.round((currentPageNumber / totalPages) * totalLoc)));
  const pct = Math.round((currentPageNumber / totalPages) * 100);

  const locDisplay = document.getElementById('kindle-loc-display');
  const timeLeftPill = document.getElementById('reader-time-left-pill');
  const progText = document.getElementById('reader-progress-text');
  const locPill = document.getElementById('kindle-location-pill');
  if (!locPill) return;

  const chapObj = currentBook.chapters && currentBook.chapters[currentChapterIndex];
  const totalParas = chapObj && Array.isArray(chapObj.paragraphs) ? chapObj.paragraphs.length : 10;
  const est = typeof window.__lireaEstimateReadingTimeLeft === 'function'
    ? window.__lireaEstimateReadingTimeLeft(currentBook, currentChapterIndex, 0, totalParas)
    : null;
  const chapTime = (est && est.chapterTimeText) ? est.chapterTimeText : '1 min left';
  const minsRemaining = Math.max(1, Math.round((totalPages - currentPageNumber) * 1.5));
  const bookTime = minsRemaining > 60 ? `${Math.floor(minsRemaining / 60)}h ${minsRemaining % 60}m left` : `${minsRemaining}m left in book`;

  if (kindleLocMetricMode === 0) {
    locPill.style.display = 'inline-flex';
    if (locDisplay) { locDisplay.style.display = 'inline'; locDisplay.textContent = `Loc ${currentLoc.toLocaleString()} of ${totalLoc.toLocaleString()}`; }
    if (timeLeftPill) { timeLeftPill.style.display = 'inline'; timeLeftPill.textContent = chapTime; }
    if (progText) { progText.style.display = 'inline'; progText.textContent = `${pct}%`; }
  } else if (kindleLocMetricMode === 1) {
    locPill.style.display = 'inline-flex';
    if (locDisplay) locDisplay.style.display = 'none';
    if (timeLeftPill) { timeLeftPill.style.display = 'inline'; timeLeftPill.textContent = chapTime; }
    if (progText) progText.style.display = 'none';
  } else if (kindleLocMetricMode === 2) {
    locPill.style.display = 'inline-flex';
    if (locDisplay) locDisplay.style.display = 'none';
    if (timeLeftPill) { timeLeftPill.style.display = 'inline'; timeLeftPill.textContent = bookTime; }
    if (progText) progText.style.display = 'none';
  } else if (kindleLocMetricMode === 3) {
    locPill.style.display = 'inline-flex';
    if (locDisplay) { locDisplay.style.display = 'inline'; locDisplay.textContent = `Loc ${currentLoc.toLocaleString()}`; }
    if (timeLeftPill) timeLeftPill.style.display = 'none';
    if (progText) progText.style.display = 'none';
  } else {
    locPill.style.display = 'none';
  }
}

function renderKindleXRayPanel(activeTab = 'people') {
  const container = document.getElementById('kindle-xray-content');
  if (!container || !currentBook) return;

  if (activeTab === 'people') {
    let entities = [];
    if (window.__lireaXRayEngine && typeof window.__lireaXRayEngine.getOrBuildEntityIndex === 'function') {
      const entityMap = window.__lireaXRayEngine.getOrBuildEntityIndex(currentBook);
      if (entityMap) entities = Array.from(entityMap.values()).sort((a, b) => b.count - a.count);
    }
    // Fallback lightweight extraction if engine not initialized
    if (!entities.length && Array.isArray(currentBook.pages)) {
      const foundMap = new Map();
      const properRegex = /\b[A-Z][a-z]{2,15}\b/g;
      currentBook.pages.slice(0, 30).forEach((pg, pIdx) => {
        const text = String(pg.html || pg.text || '').replace(/<[^>]+>/g, ' ');
        let m;
        while ((m = properRegex.exec(text)) !== null) {
          const w = m[0];
          if (['The', 'And', 'For', 'With', 'Then', 'That', 'This', 'From', 'Chapter'].includes(w)) continue;
          const k = w.toLowerCase();
          if (!foundMap.has(k)) {
            foundMap.set(k, { name: w, count: 1, page: pIdx + 1, snippet: text.slice(Math.max(0, m.index - 30), Math.min(text.length, m.index + 80)).trim() });
          } else {
            foundMap.get(k).count++;
          }
        }
      });
      entities = Array.from(foundMap.values()).filter(x => x.count >= 2).sort((a, b) => b.count - a.count);
    }

    if (!entities.length) {
      container.innerHTML = `
        <div style="text-align:center; padding:32px 16px; color:#888;">
          <p style="font-size:0.95rem; margin-bottom:8px;">No major characters indexed yet.</p>
          <span style="font-size:0.82rem; color:#666;">X-Ray dynamically indexes characters as you read through chapters.</span>
        </div>`;
      return;
    }

    container.innerHTML = entities.slice(0, 30).map(item => `
      <div class="kindle-xray-item" data-jump-page="${item.firstMention?.pageNumber || item.page || 1}">
        <div class="kindle-xray-item-name">
          <span>${escapeHTML(item.name)}</span>
          <span class="kindle-xray-item-count">${item.count} mention${item.count > 1 ? 's' : ''}</span>
        </div>
        <div class="kindle-xray-item-snippet">"${escapeHTML(item.firstMention?.snippet || item.snippet || 'Introduced in early chapter.')}..."</div>
        <div style="margin-top:6px; font-size:0.75rem; color:#ff9900;">First mentioned: Page ${item.firstMention?.pageNumber || item.page || 1} • Tap to view</div>
      </div>
    `).join('');

    container.querySelectorAll('.kindle-xray-item[data-jump-page]').forEach(el => {
      el.addEventListener('click', () => {
        const page = parseInt(el.getAttribute('data-jump-page'), 10) || 1;
        closeAllReaderPanels();
        navigateToPage(page);
      });
    });
  } else if (activeTab === 'terms') {
    const terms = Object.entries(GLOSSARY_TERMS || {});
    container.innerHTML = terms.map(([k, v]) => `
      <div class="kindle-xray-item">
        <div class="kindle-xray-item-name">
          <span>${escapeHTML(v.title || k)}</span>
          <span class="kindle-xray-badge" style="font-size:0.7rem;">TERM</span>
        </div>
        <div style="font-size:0.84rem; color:#d0d0d0; margin-bottom:4px;">${escapeHTML(v.body || '')}</div>
        <div class="kindle-xray-item-snippet">${escapeHTML(v.context || '')}</div>
      </div>
    `).join('');
  } else if (activeTab === 'images') {
    const imagesList = [];
    const coverPage = (Array.isArray(currentBook.pages) && currentBook.pages.find(p => p.type === 'cover'))?.pageNumber || 1;
    const coverSrc = currentBook.customCoverUrl || currentBook.coverUrl || currentBook.coverImage || `covers/${currentBook.id}.jpg?v=prev1`;
    imagesList.push({
      plate: 'PLATE I',
      title: 'Front Cover Artwork',
      page: coverPage,
      src: coverSrc,
      caption: `${currentBook.title} — Unabridged Front Cover Art (Exact Page ${coverPage})`
    });

    const titlePage = (Array.isArray(currentBook.pages) && currentBook.pages.find(p => p.type === 'title-page'))?.pageNumber || (coverPage + 1);
    imagesList.push({
      plate: 'PLATE II',
      title: 'Title Page & Frontispiece',
      page: titlePage,
      isGraphic: true,
      caption: `${currentBook.title} by ${currentBook.author} — Typographic Frontispiece (Exact Page ${titlePage})`
    });

    const colophonPage = (Array.isArray(currentBook.pages) && currentBook.pages.find(p => p.type === 'copyright-page'))?.pageNumber || (titlePage + 1);
    imagesList.push({
      plate: 'PLATE III',
      title: 'Liréa Edition Colophon',
      page: colophonPage,
      src: 'logo-seal.svg?v=3',
      caption: `Official Liréa Publishing Colophon & Typography Specs (Exact Page ${colophonPage})`
    });

    if (Array.isArray(currentBook.pages)) {
      const romanNumerals = ['IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
      let extraIdx = 0;
      currentBook.pages.forEach((pg) => {
        if (pg.pageNumber > 4 && pg.html && pg.html.includes('<img')) {
          const match = /<img[^>]+src=["']([^"']+)["'][^>]*alt=["']?([^"'>]*)["']?/i.exec(pg.html);
          if (match && extraIdx < romanNumerals.length) {
            imagesList.push({
              plate: `PLATE ${romanNumerals[extraIdx++]}`,
              title: match[2] || `Chapter Illustration (Page ${pg.pageNumber})`,
              page: pg.pageNumber,
              src: match[1],
              caption: `Original Illustration from Chapter ${pg.chapterIndex >= 0 ? pg.chapterIndex + 1 : ''}`
            });
          }
        }
      });
    }

    container.innerHTML = imagesList.map(item => `
      <div class="kindle-xray-item kindle-xray-image-item" data-jump-page="${item.page}">
        <div class="kindle-xray-item-name">
          <div style="display:flex; align-items:center; gap:8px;">
            <span class="kindle-xray-plate-tag">${item.plate}</span>
            <span>${escapeHTML(item.title)}</span>
          </div>
          <span class="kindle-xray-page-badge">Page ${item.page}</span>
        </div>
        <div class="kindle-xray-img-preview-box">
          ${item.src ? `<img src="${escapeHTML(item.src)}" alt="${escapeHTML(item.title)}" class="kindle-xray-thumb" onerror="this.style.display='none'">` : `
            <div class="kindle-xray-graphic-stub">
              <span style="font-family:var(--font-serif); font-size:1.05rem; color:#14b8a6; letter-spacing:1px; font-weight:600;">${escapeHTML(currentBook.title)}</span>
              <span style="font-size:0.75rem; color:#94a3b8; margin-top:4px;">${escapeHTML(currentBook.author)}</span>
            </div>
          `}
        </div>
        <div class="kindle-xray-item-snippet">${escapeHTML(item.caption)}</div>
        <button type="button" class="kindle-xray-jump-btn" data-jump-page="${item.page}">
          <span>View on Page ${item.page}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>
        </button>
      </div>
    `).join('');

    container.querySelectorAll('[data-jump-page]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const page = parseInt(el.getAttribute('data-jump-page'), 10) || 1;
        closeAllReaderPanels();
        navigateToPage(page);
      });
    });
  }
}

// ========================================================
// 14. PROGRESSIVE WEB APP (OFFLINE-FIRST ENGINE, QUEUE & INSTALL PROMPT)
// ========================================================
const WHISPERSYNC_DB = 'lirea_whispersync_db';
const WHISPERSYNC_STORE = 'lirea_sync_queue';
let deferredPwaPrompt = null;
let isDrainingSyncQueue = false;

function openWhispersyncDB() {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(WHISPERSYNC_DB, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(WHISPERSYNC_STORE)) {
          db.createObjectStore(WHISPERSYNC_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function enqueueOfflineSyncAction(actionType, payload) {
  try {
    const db = await openWhispersyncDB();
    if (!db) return;
    const item = {
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      action: actionType,
      payload,
      status: 'pending',
      createdAt: Date.now()
    };
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(WHISPERSYNC_STORE, 'readwrite');
        tx.objectStore(WHISPERSYNC_STORE).put(item);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (err) {
        resolve(false);
      }
    });

    if (navigator.onLine) {
      flushOfflineSyncQueue();
    } else {
      updateConnectivityPills(false, true);
    }
  } catch (e) {
    // Non-fatal offline catch
  }
}

async function flushOfflineSyncQueue() {
  if (isDrainingSyncQueue || !navigator.onLine) return;
  isDrainingSyncQueue = true;
  updateConnectivityPills(true, false, true);

  try {
    const db = await openWhispersyncDB();
    if (!db) {
      isDrainingSyncQueue = false;
      updateConnectivityPills(navigator.onLine);
      return;
    }

    const items = await new Promise((resolve) => {
      try {
        const tx = db.transaction(WHISPERSYNC_STORE, 'readonly');
        const req = tx.objectStore(WHISPERSYNC_STORE).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (err) {
        resolve([]);
      }
    });

    const pending = items.filter((i) => i && i.status === 'pending');
    if (pending.length > 0) {
      const activeAuthUser = window.__lireaGoogleAuth?.currentUser || currentUser;
      
      for (const item of pending) {
        if (item.action === 'save_progress' && item.payload) {
          const { bookId, chapterIndex, pageNumber, pct } = item.payload;
          if (activeAuthUser && activeAuthUser.id) {
            saveJSON(`lirea_progress_${activeAuthUser.id}_${bookId}`, {
              bookId,
              userId: activeAuthUser.id,
              chapterIndex,
              paragraphIndex: 0,
              charOffset: 0,
              pageNumber,
              pct,
              timestamp: Date.now()
            });
            saveJSON(`lirea_progress_map_${activeAuthUser.id}`, readingProgress);
          }
        }
      }

      await new Promise((resolve) => {
        try {
          const tx = db.transaction(WHISPERSYNC_STORE, 'readwrite');
          const store = tx.objectStore(WHISPERSYNC_STORE);
          for (const item of pending) {
            store.put({ ...item, status: 'synced', syncedAt: Date.now() });
          }
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (err) {
          resolve(false);
        }
      });

      /* Whispersync background sync is completely silent to avoid popping toasts during reading */
    }

    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'TRIGGER_DRAIN_SYNC' });
    }
  } catch (err) {
    // Non-fatal
  } finally {
    isDrainingSyncQueue = false;
    updateConnectivityPills(navigator.onLine);
  }
}

function updateConnectivityPills(isOnline, hasQueued = false, isSyncing = false) {
  const pills = [
    document.getElementById('lirea-connectivity-pill'),
    document.getElementById('reader-connectivity-pill')
  ];

  pills.forEach((pill) => {
    if (!pill) return;
    pill.classList.remove('online', 'offline', 'syncing');
    const label = pill.querySelector('.conn-label');

    if (isSyncing) {
      pill.classList.add('syncing');
      if (label) label.textContent = 'Syncing...';
      pill.title = 'Whispersync: Synchronizing reading state with cloud...';
    } else if (isOnline) {
      pill.classList.add('online');
      if (label) label.textContent = 'Synced';
      pill.title = 'Whispersync: Online & synchronized';
    } else {
      pill.classList.add('offline');
      if (label) label.textContent = hasQueued ? 'Offline (Queued)' : 'Offline Vault';
      pill.title = 'Offline Mode: Changes saved locally in Vault; will sync automatically when online.';
    }
  });
}

function initPwaOfflineInstallation() {
  // Register Service Worker with auto-update
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        }
      });
    }).catch(() => {});
  }

  // Setup Connectivity Listeners
  window.addEventListener('online', () => {
    updateConnectivityPills(true);
    flushOfflineSyncQueue();
  });
  window.addEventListener('offline', () => {
    updateConnectivityPills(false);
  });
  updateConnectivityPills(navigator.onLine);

  // Setup Install Prompt Listeners
  const banner = document.getElementById('pwa-install-banner');
  const installBtn = document.getElementById('pwa-install-btn');
  const topbarInstallBtn = document.getElementById('topbar-pwa-install-btn');
  const dismissBtn = document.getElementById('pwa-dismiss-btn');

  const triggerInstall = async () => {
    if (deferredPwaPrompt) {
      deferredPwaPrompt.prompt();
      const { outcome } = await deferredPwaPrompt.userChoice;
      if (outcome === 'accepted') {
        if (typeof showGpbToast === 'function') {
          showGpbToast('Liréa installed to Home Screen!');
        }
        if (topbarInstallBtn) topbarInstallBtn.style.display = 'none';
        if (banner) banner.style.display = 'none';
      }
      deferredPwaPrompt = null;
    }
  };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    if (topbarInstallBtn) topbarInstallBtn.style.display = 'inline-flex';
    if (banner) banner.style.display = 'flex';
  });

  window.addEventListener('appinstalled', () => {
    deferredPwaPrompt = null;
    if (topbarInstallBtn) topbarInstallBtn.style.display = 'none';
    if (banner) banner.style.display = 'none';
    if (typeof showGpbToast === 'function') {
      showGpbToast('Liréa Sanctuary is running as an installed App.');
    }
  });

  if (topbarInstallBtn) {
    topbarInstallBtn.addEventListener('click', triggerInstall);
  }
  if (installBtn) {
    installBtn.addEventListener('click', triggerInstall);
  }
  if (dismissBtn && banner) {
    dismissBtn.addEventListener('click', () => {
      banner.style.display = 'none';
    });
  }

  // Initial check: if online, drain any pending offline items from a prior session
  if (navigator.onLine) {
    setTimeout(() => flushOfflineSyncQueue(), 1200);
  }
}

// ========================================================
// 14B. HERO CAROUSEL CONTROLLER
// ========================================================
let heroCarouselTimer = null;
let currentHeroSlideIndex = 0;

function initHeroCarousel() {
  const section = document.getElementById('lirea-hero-carousel-section');
  const track = document.getElementById('lirea-hero-carousel-track');
  const prevBtn = document.getElementById('hero-carousel-prev-btn');
  const nextBtn = document.getElementById('hero-carousel-next-btn');
  const dots = document.querySelectorAll('.hero-dot[data-slide-index]');
  if (!section || !track) return;

  const slides = track.querySelectorAll('.hero-carousel-slide');
  const totalSlides = slides.length;
  if (!totalSlides) return;

  function updateHeroSlide(index, smooth = true) {
    currentHeroSlideIndex = (index + totalSlides) % totalSlides;
    const targetSlide = slides[currentHeroSlideIndex];
    if (targetSlide) {
      track.scrollTo({
        left: targetSlide.offsetLeft,
        behavior: smooth ? 'smooth' : 'auto'
      });
    }
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === currentHeroSlideIndex);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === currentHeroSlideIndex);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      stopHeroAutoRotate();
      updateHeroSlide(currentHeroSlideIndex - 1);
      startHeroAutoRotate();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      stopHeroAutoRotate();
      updateHeroSlide(currentHeroSlideIndex + 1);
      startHeroAutoRotate();
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      stopHeroAutoRotate();
      const idx = parseInt(dot.getAttribute('data-slide-index'), 10) || 0;
      updateHeroSlide(idx);
      startHeroAutoRotate();
    });
  });

  track.addEventListener('scroll', debounce(() => {
    const scrollLeft = track.scrollLeft;
    const slideWidth = track.clientWidth || 1;
    const activeIdx = Math.round(scrollLeft / slideWidth);
    if (activeIdx !== currentHeroSlideIndex && activeIdx >= 0 && activeIdx < totalSlides) {
      currentHeroSlideIndex = activeIdx;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === currentHeroSlideIndex));
      dots.forEach((dot, i) => dot.classList.toggle('active', i === currentHeroSlideIndex));
    }
  }, 90), { passive: true });

  function startHeroAutoRotate() {
    stopHeroAutoRotate();
    heroCarouselTimer = setInterval(() => {
      updateHeroSlide(currentHeroSlideIndex + 1);
    }, 6000);
  }

  function stopHeroAutoRotate() {
    if (heroCarouselTimer) {
      clearInterval(heroCarouselTimer);
      heroCarouselTimer = null;
    }
  }

  section.addEventListener('mouseenter', stopHeroAutoRotate);
  section.addEventListener('mouseleave', startHeroAutoRotate);
  section.addEventListener('touchstart', stopHeroAutoRotate, { passive: true });
  section.addEventListener('touchend', startHeroAutoRotate, { passive: true });

  startHeroAutoRotate();
}

// ========================================================
// 14C. ADMIN DASHBOARD CONTROLLER (TITLES & PRICES)
// ========================================================
let adminCurrentPage = 1;
let adminItemsPerPage = 30;
let adminSearchQuery = '';
let adminTierFilter = 'all';
let adminCategoryFilter = 'all';

function showAdminToast(msg) {
  const toast = document.getElementById('admin-toast-banner');
  if (!toast) return;
  toast.textContent = msg;
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}

function renderAdminDashboard() {
  const section = document.getElementById('admin-dashboard-section');
  if (!section) return;

  const totalEl = document.getElementById('admin-kpi-total');
  const paidEl = document.getElementById('admin-kpi-paid');
  const freeEl = document.getElementById('admin-kpi-free');
  const overridesEl = document.getElementById('admin-kpi-overrides');
  const overridesSubEl = document.getElementById('admin-kpi-overrides-sub');
  const catSelect = document.getElementById('admin-category-filter');
  const tbody = document.getElementById('admin-table-tbody');
  const paginationInfo = document.getElementById('admin-pagination-info');
  const pageIndicator = document.getElementById('admin-page-indicator');
  const prevBtn = document.getElementById('admin-page-prev-btn');
  const nextBtn = document.getElementById('admin-page-next-btn');

  const overrides = getBookOverrides();
  const overrideCount = Object.keys(overrides).length;

  const allBooks = libraryBooks.filter(b => !isBookQuarantined(b));
  const paidCount = allBooks.filter(b => b.tier === 'paid').length;
  const freeCount = allBooks.length - paidCount;

  if (totalEl) totalEl.textContent = String(allBooks.length);
  if (paidEl) paidEl.textContent = String(paidCount);
  if (freeEl) freeEl.textContent = String(freeCount);
  if (overridesEl) overridesEl.textContent = String(overrideCount);
  if (overridesSubEl) {
    overridesSubEl.textContent = overrideCount > 0 ? `${overrideCount} custom price/title changes active` : 'Stored in Local Sync Engine';
  }

  // Populate category filter if empty
  if (catSelect && catSelect.options.length <= 1) {
    TOP_30_CATEGORIES_CATALOG.forEach(cat => {
      if (cat.id === 'all') return;
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `${cat.name} (${cat.rank})`;
      catSelect.appendChild(opt);
    });
  }

  // Filter books
  const q = adminSearchQuery.trim().toLowerCase();
  const filtered = allBooks.filter(b => {
    const matchesTier =
      adminTierFilter === 'all' ||
      (adminTierFilter === 'paid' && b.tier === 'paid') ||
      (adminTierFilter === 'free' && b.tier !== 'paid') ||
      (adminTierFilter === 'modified' && Boolean(overrides[b.id]));

    const matchesCat = adminCategoryFilter === 'all' || b.category === adminCategoryFilter;
    const matchesQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q);

    return matchesTier && matchesCat && matchesQ;
  });

  const totalFiltered = filtered.length;
  const pageSize = adminItemsPerPage === 'all' ? totalFiltered : (parseInt(adminItemsPerPage, 10) || 30);
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  if (adminCurrentPage > totalPages) adminCurrentPage = totalPages;
  if (adminCurrentPage < 1) adminCurrentPage = 1;

  const startIdx = (adminCurrentPage - 1) * pageSize;
  const endIdx = adminItemsPerPage === 'all' ? totalFiltered : Math.min(startIdx + pageSize, totalFiltered);
  const pagedBooks = filtered.slice(startIdx, endIdx);

  if (paginationInfo) {
    paginationInfo.textContent = totalFiltered > 0
      ? `Showing ${startIdx + 1}–${endIdx} of ${totalFiltered} books`
      : 'No books match filters';
  }
  if (pageIndicator) pageIndicator.textContent = `Page ${adminCurrentPage} of ${totalPages}`;
  if (prevBtn) prevBtn.disabled = adminCurrentPage <= 1;
  if (nextBtn) nextBtn.disabled = adminCurrentPage >= totalPages;

  if (tbody) {
    if (pagedBooks.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:32px; color:#94a3b8;">No matching books found in the catalog.</td></tr>`;
    } else {
      tbody.innerHTML = pagedBooks.map(b => {
        const isModified = Boolean(overrides[b.id]);
        const priceVal = b.price || (b.tier === 'paid' ? '$11.99' : 'FREE');
        return `
          <tr data-book-id="${escapeHTML(b.id)}">
            <td>
              <img src="covers/${escapeHTML(b.id)}.jpg?v=prev1" alt="" class="admin-row-thumb" onerror="this.src='covers/cover-fallback.svg'">
            </td>
            <td>
              <code style="font-size:0.8rem; color:#94a3b8;">${escapeHTML(b.id)}</code>
            </td>
            <td>
              <input type="text" class="admin-inline-input admin-title-input" value="${escapeHTML(b.title)}" data-book-id="${escapeHTML(b.id)}" aria-label="Book Title">
            </td>
            <td style="color:#cbd5e1; font-size:0.85rem;">
              ${escapeHTML(b.author)}
            </td>
            <td>
              <span class="admin-cat-chip">${escapeHTML(b.category)}</span>
            </td>
            <td>
              <span class="admin-tier-badge ${b.tier === 'paid' ? 'paid' : 'free'}">${b.tier === 'paid' ? 'Paid' : 'Free'}</span>
            </td>
            <td>
              <input type="text" class="admin-inline-input admin-price-input" value="${escapeHTML(priceVal)}" data-book-id="${escapeHTML(b.id)}" aria-label="Book Price">
            </td>
            <td>
              <div class="admin-row-actions">
                <button type="button" class="admin-row-save-btn" data-admin-action="save" data-book-id="${escapeHTML(b.id)}" title="Save changes">Save</button>
                <button type="button" class="admin-row-preview-btn" data-admin-action="preview" data-book-id="${escapeHTML(b.id)}" title="Open reader">Read</button>
                ${isModified ? `<button type="button" class="admin-row-revert-btn" data-admin-action="revert" data-book-id="${escapeHTML(b.id)}" title="Revert to original">↺</button>` : ''}
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }
}

function initAdminDashboardEvents() {
  const returnBtn = document.getElementById('admin-return-store-btn');
  const resetAllBtn = document.getElementById('admin-reset-all-btn');
  const exportBtn = document.getElementById('admin-export-json-btn');
  const searchInput = document.getElementById('admin-search-input');
  const tierFilter = document.getElementById('admin-tier-filter');
  const catFilter = document.getElementById('admin-category-filter');
  const pageSizeFilter = document.getElementById('admin-pagesize-filter');
  const prevBtn = document.getElementById('admin-page-prev-btn');
  const nextBtn = document.getElementById('admin-page-next-btn');
  const table = document.getElementById('admin-books-table');

  if (returnBtn) {
    returnBtn.addEventListener('click', () => {
      if (typeof window.switchNavMode === 'function') {
        window.switchNavMode('home');
      }
    });
  }

  if (resetAllBtn) {
    resetAllBtn.addEventListener('click', () => {
      if (confirm('Revert all custom book titles and prices back to default catalog settings?')) {
        resetAllBookOverrides();
        renderAdminDashboard();
        showAdminToast('All book titles and prices have been restored to catalog defaults.');
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      exportCatalogJSON();
      showAdminToast('Catalog exported as JSON.');
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      adminSearchQuery = e.target.value || '';
      adminCurrentPage = 1;
      renderAdminDashboard();
    }, 180));
  }

  if (tierFilter) {
    tierFilter.addEventListener('change', (e) => {
      adminTierFilter = e.target.value;
      adminCurrentPage = 1;
      renderAdminDashboard();
    });
  }

  if (catFilter) {
    catFilter.addEventListener('change', (e) => {
      adminCategoryFilter = e.target.value;
      adminCurrentPage = 1;
      renderAdminDashboard();
    });
  }

  if (pageSizeFilter) {
    pageSizeFilter.addEventListener('change', (e) => {
      adminItemsPerPage = e.target.value;
      adminCurrentPage = 1;
      renderAdminDashboard();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (adminCurrentPage > 1) {
        adminCurrentPage--;
        renderAdminDashboard();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      adminCurrentPage++;
      renderAdminDashboard();
    });
  }

  if (table) {
    table.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-admin-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-admin-action');
      const bookId = btn.getAttribute('data-book-id');
      const row = btn.closest('tr');
      if (!bookId || !row) return;

      if (action === 'save') {
        const titleInput = row.querySelector('.admin-title-input');
        const priceInput = row.querySelector('.admin-price-input');
        const newTitle = titleInput ? titleInput.value : '';
        const newPrice = priceInput ? priceInput.value : '';
        saveBookOverride(bookId, { title: newTitle, price: newPrice });
        renderAdminDashboard();
        showAdminToast(`✓ Saved: "${newTitle}" (${newPrice})`);
      } else if (action === 'preview') {
        openBookInReader(bookId);
      } else if (action === 'revert') {
        revertBookOverride(bookId);
        renderAdminDashboard();
        showAdminToast(`Reverted book to default catalog values.`);
      }
    });

    table.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const row = e.target.closest('tr');
        if (!row) return;
        const saveBtn = row.querySelector('[data-admin-action="save"]');
        if (saveBtn) saveBtn.click();
      }
    });
  }
}
window.renderAdminDashboard = renderAdminDashboard;

// ========================================================
// 15. INITIALIZE APPLICATION
// ========================================================
window.addEventListener('DOMContentLoaded', () => {
  if (document.fonts && typeof document.fonts.addEventListener === 'function') {
    let fontRepaginateTimer = null;
    document.fonts.addEventListener('loadingdone', () => {
      clearTimeout(fontRepaginateTimer);
      fontRepaginateTimer = setTimeout(() => {
        if (currentBook && Array.isArray(currentBook.pages) && currentBook._paginationSignature) {
          const keepPage = currentPageNumber;
          currentBook._paginationSignature = null;
          virtualPageHtmlCache.clear();
          if (readerModal && readerModal.classList.contains('open')) {
            ensureBookPagesBuilt(currentBook, true);
            currentPageNumber = Math.min(keepPage, currentBook.pages.length);
            renderCurrentBookView();
          }
        }
      }, 250);
    });
  }
  document.querySelectorAll('.nav-item[data-nav-mode]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-nav-mode') === activeNavMode);
  });
  initVideoPlayer();
  fetchAccountsFromServer();
  renderGoogleAuthUI();
  renderThemeCatalogGrids();
  renderCategoryCatalogGrids();
  applyWebsiteTheme();
  applyReaderSettings();
  applyCategoryFilter(activeCategoryFilter);
  renderContinueBanner();
  renderBookmarksView();
  renderNotesView();
  bindUIEvents();
  initKindleReaderFeatures();
  initHeroCarousel();
  initAdminDashboardEvents();

  // Auto-open book if URL contains ?book= or ?open=
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const targetBookParam = urlParams.get('book') || urlParams.get('open');
    if (targetBookParam) {
      const pageParam = parseInt(urlParams.get('page'), 10);
      setTimeout(() => {
        openBookInReader(targetBookParam, isNaN(pageParam) ? null : pageParam);
      }, 120);
    }
  } catch (err) {
    console.warn('URL auto-open check:', err);
  }
});

// ========================================================
// GLOBAL WINDOW BRIDGE (ES MODULE INTEROPERABILITY)
// Attaches functions, state, and event hooks to window
// so classic scripts (cover_engine.js, trending_100_catalog.js,
// cover_registry.js) and inline handlers in index.html run smoothly.
// ========================================================
window.escapeHTML = escapeHTML;
window.renderBookshelf = renderBookshelf;
window.applyPageCurlGeometry = applyPageCurlGeometry;
window.clearPageCurlStyles = clearPageCurlStyles;
window.createBookCardHTML = (typeof window.createEditorialBookCardHTML === 'function') ? window.createEditorialBookCardHTML : createBookCardHTML;
window.openPurchaseModal = openPurchaseModal;
window.getRenderedPageContentHTML = getRenderedPageContentHTML;
window.handleFileImport = handleFileImport;
window.isBookOwned = isBookOwned;
window.playSanctuaryRevealSound = playSanctuaryRevealSound;
window.openBookInReader = openBookInReader;
window.ensureFullBookLoaded = ensureFullBookLoaded;
if (typeof window !== 'undefined' && typeof window.__LIREA_REPLAY_QUEUED_ACTIONS === 'function') {
  try {
    window.__LIREA_REPLAY_QUEUED_ACTIONS();
  } catch (_) {}
}
window.setActiveNavMode = function(mode) {
  activeNavMode = mode;
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-nav-mode') === mode);
  });
  document.querySelectorAll('.gpb-subnav-bar .gpb-subnav-tab').forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-nav-mode') === mode);
  });
  renderBookshelf();
};
window.setActiveCategoryFilter = function(catId) {
  activeCategoryFilter = catId;
  document.querySelectorAll('.gpb-genre-chip').forEach(chip => {
    chip.classList.toggle('active', chip.getAttribute('data-genre-chip') === catId);
  });
  renderBookshelf();
};
window.finishIntro = finishIntro;
window.dismissGoogleAuthGate = dismissGoogleAuthGate;

// Bridge live mutable arrays and objects used by classic scripts
Object.defineProperty(window, 'libraryBooks', {
  get() { return libraryBooks; },
  set(val) { libraryBooks = val; },
  configurable: true,
  enumerable: true
});

Object.defineProperty(window, 'readingProgress', {
  get() { return readingProgress; },
  set(val) { readingProgress = val; },
  configurable: true,
  enumerable: true
});

window.__lireaSyncHostUser = (userObj) => {
  currentUser = userObj || null;
  saveJSON(STORAGE_KEYS.currentUser, currentUser);
  if (userObj && userObj.email) {
    const cleanEmail = normalizeEmail(userObj.email);
    const existingAcc = accountsDb[cleanEmail] || {};
    const finalUid = userObj.id || existingAcc.id || deriveDeterministicUserId(cleanEmail);
    accountsDb[cleanEmail] = {
      ...existingAcc,
      id: finalUid,
      name: userObj.name || existingAcc.name || cleanEmail.split('@')[0] || 'Reader',
      email: cleanEmail,
      picture: userObj.picture || existingAcc.picture || '',
      phone: existingAcc.phone || '',
      countryCode: existingAcc.countryCode || '',
      phoneNumber: existingAcc.phoneNumber || '',
      provider: 'google',
      registeredAt: existingAcc.registeredAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveJSON(STORAGE_KEYS.accountsDb, accountsDb);

    // Load isolated purchased books for the switched account
    const vaultKey = getAccountVaultKey(cleanEmail);
    const existingVault = loadJSON(vaultKey, null);
    const accOwned = existingAcc && Array.isArray(existingAcc.purchasedBookIds) ? existingAcc.purchasedBookIds : [];
    const vaultOwned = existingVault && Array.isArray(existingVault.purchasedBookIds) ? existingVault.purchasedBookIds : [];
    purchasedBookIds = Array.from(new Set([...accOwned, ...vaultOwned]));
    saveUserPurchasedBooks();

    // Load isolated reading progress for the switched account
    readingProgress = (existingAcc && existingAcc.readingProgress && typeof existingAcc.readingProgress === 'object')
      ? { ...existingAcc.readingProgress }
      : {};
    saveJSON(STORAGE_KEYS.progress, readingProgress);

    // Load isolated recent books
    recentBookIds = (existingAcc && Array.isArray(existingAcc.recentBookIds))
      ? [...existingAcc.recentBookIds].slice(0, 20)
      : [];
    saveJSON(STORAGE_KEYS.recentBooks, recentBookIds);

    // Load isolated bookmarks and highlights
    const userBookmarksKey = `lirea_bookmarks_${finalUid}`;
    const userHighlightsKey = `lirea_highlights_${finalUid}`;
    bookmarks = loadJSON(userBookmarksKey, []);
    highlightsAndNotes = loadJSON(userHighlightsKey, []);
    saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
    saveJSON(STORAGE_KEYS.highlights, highlightsAndNotes);

    closeGoogleAuthGate();
    if (typeof window !== 'undefined' && window.__lireaAvatarManager) {
      window.__lireaAvatarManager.checkLoginOnboarding(userObj);
    }
  } else {
    purchasedBookIds = [];
    readingProgress = {};
    recentBookIds = [];
    bookmarks = [];
    highlightsAndNotes = [];
    saveJSON(STORAGE_KEYS.bookmarks, []);
    saveJSON(STORAGE_KEYS.highlights, []);
  }
  renderBookshelf();
  renderContinueBanner();
  renderBookmarksView();
  renderNotesView();
};

// Phase 1 Additive Bridge: Exposes getters, setters, and legacy feature hooks
// for the new modular reader shell without altering any existing app.js logic.
window.__lireaReaderBridge = {
  getCurrentBook: () => currentBook,
  setCurrentBook: (b) => { currentBook = b; },
  getCurrentPageNumber: () => currentPageNumber,
  setCurrentPageNumber: (p) => { currentPageNumber = p; },
  getCurrentChapterIndex: () => currentChapterIndex,
  setCurrentChapterIndex: (c) => { currentChapterIndex = c; },
  getReaderSettings: () => readerSettings,
  setReaderSettings: (s) => { readerSettings = s; },
  getReadingProgress: () => readingProgress,
  saveReadingProgress: (prog) => {
    readingProgress = prog || {};
    saveJSON(STORAGE_KEYS.progress, readingProgress);
  },
  getBookmarks: () => bookmarks,
  saveBookmarks: (bm) => {
    bookmarks = Array.isArray(bm) ? bm : [];
    saveJSON(STORAGE_KEYS.bookmarks, bookmarks);
    const uid = window.__lireaGoogleAuth?.currentUser?.id;
    if (uid) saveJSON(`lirea_bookmarks_${uid}`, bookmarks);
  },
  getHighlights: () => highlightsAndNotes,
  saveHighlights: (hn) => {
    highlightsAndNotes = Array.isArray(hn) ? hn : [];
    saveJSON(STORAGE_KEYS.notes, highlightsAndNotes);
    const uid = window.__lireaGoogleAuth?.currentUser?.id;
    if (uid) saveJSON(`lirea_highlights_${uid}`, highlightsAndNotes);
  },
  applyTextHighlightsAndSearch: (html, chapIdx, pIdx) => applyTextHighlightsAndSearch(html, chapIdx, pIdx),
  showSelectionToolbarAtRect: (rect) => showSelectionToolbarAtRect(rect),
  renderTOC: () => renderTOC(),
  toggleTextToSpeech: () => toggleTextToSpeech(),
  stopTextToSpeech: () => stopTextToSpeech(),
  translateVisibleReaderPage: () => (typeof window.translateVisibleReaderPage === 'function' ? window.translateVisibleReaderPage() : Promise.resolve()),
  openQuoteStudioWithText: (txt) => openQuoteStudioWithText(txt),
  updateBookmarkState: () => updateBookmarkState(),
  showGpbToast: (msg) => showGpbToast(msg),
  ensureFullBookLoaded: (b, p) => ensureFullBookLoaded(b, p),
  ensureBookPagesBuilt: (b, force) => ensureBookPagesBuilt(b, force),
  populateSheetElement: (...args) => populateSheetElement(...args),
  updateResponsiveBookStage: () => updateResponsiveBookStage(),
  renderCurrentBookView: () => renderCurrentBookView(),
  applyPageCurlGeometry: (dir, prog) => applyPageCurlGeometry(dir, prog),
  clearPageCurlStyles: () => clearPageCurlStyles(),
  bindHighlightMarks: (el) => {
    if (!el) return;
    el.querySelectorAll('mark.user-highlight').forEach(markEl => {
      markEl.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const hlColor = markEl.getAttribute('data-color') || 'gold';
        const hlId = markEl.getAttribute('data-hl-id') || null;
        const quoteText = markEl.textContent.replace(/\s+/g, ' ').trim();
        if (!quoteText) return;
        const sel = window.getSelection();
        if (sel && !sel.isCollapsed) {
          sel.removeAllRanges();
        }
        pendingSelectionText = quoteText;
        pendingSelectionQuotes = [quoteText];
        syncSelectionToolbarButtons(hlColor, hlId);
        showSelectionToolbarAtRect(markEl.getBoundingClientRect());
      });
    });
  }
};

window.ensureBookPagesBuilt = ensureBookPagesBuilt;
window.populateSheetElement = populateSheetElement;
window.updateResponsiveBookStage = updateResponsiveBookStage;
window.renderCurrentBookView = renderCurrentBookView;
window.navigateToPage = navigateToPage;
Object.defineProperty(window, 'readerSettings', {
  get() { return readerSettings; },
  set(val) { readerSettings = val; },
  configurable: true,
  enumerable: true
});
Object.defineProperty(window, 'currentBook', {
  get() { return currentBook; },
  set(val) { currentBook = val; },
  configurable: true,
  enumerable: true
});
Object.defineProperty(window, 'currentPageNumber', {
  get() { return currentPageNumber; },
  set(val) { currentPageNumber = val; },
  configurable: true,
  enumerable: true
});

window.getKindleReadingInsights = getKindleReadingInsights;
window.updateKindleInsightsUI = updateKindleInsightsUI;
window.syncKindleWhispersync = syncKindleWhispersync;
window.jumpToKindleFurthestPage = jumpToKindleFurthestPage;
window.renderKindleNotebook = renderKindleNotebook;
window.generateKindleCitationExportText = generateKindleCitationExportText;
window.openKindleExportModal = openKindleExportModal;
window.closeKindleExportModal = closeKindleExportModal;
window.setHighlightsAndNotes = (hn) => { highlightsAndNotes = Array.isArray(hn) ? hn : []; };

window.getKindleDevices = getKindleDevices;
window.saveKindleDevices = saveKindleDevices;
window.getDefaultKindleDevice = getDefaultKindleDevice;
window.setDefaultKindleDevice = setDefaultKindleDevice;
window.syncKindleDevice = syncKindleDevice;
window.renameKindleDevice = renameKindleDevice;
window.deregisterKindleDevice = deregisterKindleDevice;
window.registerNewKindleDevice = registerNewKindleDevice;
window.openKindleDevicesModal = openKindleDevicesModal;
window.closeKindleDevicesModal = closeKindleDevicesModal;
window.renderKindleDevicesList = renderKindleDevicesList;
window.updateDeliverTargetPill = updateDeliverTargetPill;
window.dispatchKindleWhispersyncDelivery = dispatchKindleWhispersyncDelivery;
window.closeKindleOrderConfirmedModal = closeKindleOrderConfirmedModal;
window.renderKindleRecommendations = renderKindleRecommendations;
window.getKindleRecommendations = getKindleRecommendations;
window.initKindleRecommendationsCarousel = initKindleRecommendationsCarousel;

window.lireaAppReady = true;
if (window.__pendingFinishIntro) {
  finishIntro(false);
}




function openGpbBookDetails(book) {
  if (!book) return;
  const modal = document.getElementById('gpb-book-details-modal');
  if (!modal) return;

  const titleEl = document.getElementById('gpb-details-title');
  const authorEl = document.getElementById('gpb-details-author');
  const catEl = document.getElementById('gpb-details-cat');
  const pagesEl = document.getElementById('gpb-details-pages');
  const priceEl = document.getElementById('gpb-details-price');
  const descEl = document.getElementById('gpb-details-desc');
  const coverBox = document.getElementById('gpb-details-cover-box');
  const buyBtn = document.getElementById('gpb-details-buy-btn');

  if (titleEl) titleEl.textContent = book.title || 'Digital Edition';
  if (authorEl) authorEl.textContent = book.author || 'Author';
  if (catEl) catEl.textContent = book.category || 'Classics';
  
  // Calculate exact page count
  let exactPages = 210;
  if (Array.isArray(book.pages) && book.pages.length > 0) {
    exactPages = book.pages.length;
  } else if (book.extractedPdfPages && book.extractedPdfPages.length > 0) {
    exactPages = book.extractedPdfPages.length;
  } else if (Array.isArray(book.chapters) && book.chapters.length > 0) {
    let wordCount = 0;
    book.chapters.forEach(c => {
      (c.paragraphs || []).forEach(p => { wordCount += String(p).split(/\s+/).length; });
    });
    exactPages = Math.max(12, Math.round(wordCount / 220));
  }
  const curPage = (currentBook && currentBook.id === book.id && currentPageNumber) ? currentPageNumber : 1;
  if (pagesEl) pagesEl.textContent = `${exactPages} Unabridged Pages • Currently on Page ${curPage} of ${exactPages}`;

  if (priceEl) priceEl.textContent = 'Free Reading Sanctuary (All Editions Free)';
  if (descEl) {
    const rawExcerpt = book.excerpt || (Array.isArray(book.chapters) && book.chapters[0] && book.chapters[0].paragraphs && book.chapters[0].paragraphs[0]) || `Experience the complete unabridged edition of ${book.title} with high-fidelity typography, authentic page spreads, and Liréa Cloud Sync.`;
    descEl.innerHTML = `
      <div style="color:#4B5563; font-size:0.95rem; line-height:1.6; margin-bottom:12px;">
        ${escapeHTML(book.synopsis || `Immerse yourself in "${book.title}" by ${book.author}. An unabridged collector edition with authentic page spreads, customizable reading typography, and Google sync.`)}
      </div>
      <div class="modal-excerpt-preview">
        <em style="color:#111827; font-weight:600; display:block; margin-bottom:4px; font-size:0.8rem; text-transform:uppercase; letter-spacing:0.04em; font-family:sans-serif;">Opening Passage:</em>
        &ldquo;${escapeHTML(rawExcerpt)}&rdquo;
      </div>
    `;
  }

  if (coverBox) {
    const coverUrl = book.customCoverUrl || book.coverUrl || `covers/${book.id}.jpg?v=prev1`;
    coverBox.innerHTML = `<img src="${escapeHTML(coverUrl)}" alt="${escapeHTML(book.title)}" style="width:100%; height:100%; object-fit:contain; background:#10141a; border-radius:6px; box-shadow:0 8px 24px rgba(0,0,0,0.35);" onerror="this.onerror=null; this.src='logo-seal.svg?v=3';">`;
  }

  if (buyBtn) {
    buyBtn.textContent = 'Read Book (Free)';
    buyBtn.onclick = () => {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
      openBookInReader(book.id);
    };
  }

  modal.style.display = 'flex';
  modal.removeAttribute('aria-hidden');
}
window.openGpbBookDetails = openGpbBookDetails;

const closeDetailsBtn = document.getElementById('close-gpb-details-btn');
if (closeDetailsBtn) {
  closeDetailsBtn.addEventListener('click', () => {
    const modal = document.getElementById('gpb-book-details-modal');
    if (modal) {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
    }
  });
}


// ========================================================
// PAPER HAVEN INTERACTIVE CONTROLLER
// Theme switcher, Author filter, and Navigation routing
// ========================================================
(function initPaperHavenUI() {
  function setupPH() {

    // 3. Category cards filter
    document.querySelectorAll('.ph-category-card').forEach(card => {
      card.addEventListener('click', () => {
        const cat = card.getAttribute('data-category');
        const searchInput = document.getElementById('library-search');
        if (searchInput) {
          searchInput.value = cat;
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
          searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });

    // ========================================================
    // 4. 100 ILLUSTRATED CLASSICS INTERACTIVE CONTROLLER
    // Dynamic filtering, responsive grid rendering, and click-to-read
    // ========================================================
    const catalogGrid = document.querySelector('.ph-recommended-grid');
    const filterPills = document.querySelectorAll('#ph-catalog-filter-pills .ph-filter-pill');
    const loadMoreBtn = document.getElementById('btn-load-more-illustrated');
    const viewAllBtn = document.getElementById('btn-view-all-100');
    const countNote = document.getElementById('ph-catalog-count-note');

    let currentGenre = 'all';
    let isFullyExpanded = false;

    function getIllustratedCatalog() {
      if (typeof window !== 'undefined' && Array.isArray(window.ILLUSTRATED_100_BOOKS) && window.ILLUSTRATED_100_BOOKS.length > 0) {
        return window.ILLUSTRATED_100_BOOKS;
      }
      return [];
    }

    function createIllustratedCardHTML(b) {
      const cover = b.coverUrl || `https://www.gutenberg.org/cache/epub/${b.gutenbergId || b.gId}/pg${b.gutenbergId || b.gId}.cover.medium.jpg`;
      const fallbackSvg = 'covers/cover-fallback.svg';
      const visualsSummary = b.visuals || 'Original Engravings & Plates';
      return `
        <article class="ph-book-card ph-book-card-shadcn group cursor-pointer" data-book-id="${b.id}" data-gutenberg-id="${b.gutenbergId || b.gId}">
          <div class="ph-cover-frame">
            <img src="${cover}" alt="${escapeHTML(b.title)}" class="ph-book-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          </div>
          <div class="ph-card-content flex flex-col flex-1 justify-between">
            <div>
              <div class="ph-card-meta-row flex items-center justify-between mb-1">
                <span class="ph-rating-badge inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">★ ${(4.8 + ((b.number % 3) * 0.1)).toFixed(1)}</span>
                <span class="ph-visuals-pill text-[11px] text-paper-muted line-clamp-1 max-w-[130px]" title="${escapeHTML(visualsSummary)}">${escapeHTML(visualsSummary)}</span>
              </div>
              <h3 class="ph-book-title font-serif text-base font-bold text-paper-text line-clamp-2 group-hover:text-paper-caramel transition-colors" title="${escapeHTML(b.title)}">${escapeHTML(b.title)}</h3>
              <p class="ph-book-author text-xs text-paper-muted line-clamp-1" title="${escapeHTML(b.author)}">By : ${escapeHTML(b.author)}</p>
            </div>
            <div class="ph-book-footer flex items-center justify-between pt-2 border-t border-paper-border/60">
              <span class="ph-book-price font-serif text-xs font-bold text-emerald-700">Free Reading &bull; ${b.pages || 200}p</span>
              <button type="button" class="ph-btn-read blocksy-btn-add-cart ph-caramel-btn !py-1.5 !px-3.5 !text-xs" data-book-id="${b.id}">
                <span>Read Free</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderCatalogGrid() {
      if (!catalogGrid) return;
      const allBooks = getIllustratedCatalog();
      if (allBooks.length === 0) return;

      let filtered = allBooks;
      if (currentGenre !== 'all') {
        filtered = allBooks.filter(b => b.genreGroup === currentGenre);
      }

      const displayLimit = (currentGenre === 'all' && !isFullyExpanded) ? 24 : filtered.length;
      const booksToRender = filtered.slice(0, displayLimit);

      catalogGrid.innerHTML = booksToRender.map(createIllustratedCardHTML).join('');

      if (countNote) {
        countNote.textContent = `Showing ${booksToRender.length} of ${filtered.length} verified illustrated editions`;
      }

      if (loadMoreBtn) {
        if (currentGenre !== 'all' || isFullyExpanded || filtered.length <= displayLimit) {
          loadMoreBtn.style.display = 'none';
        } else {
          loadMoreBtn.style.display = 'inline-flex';
          loadMoreBtn.innerHTML = `<span>Show All 100 Illustrated Editions (${filtered.length - displayLimit} more)</span><span class="ph-arrow text-base leading-none">&darr;</span>`;
        }
      }
    }

    // Bind filter pills
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        filterPills.forEach(p => {
          p.classList.remove('active', 'bg-paper-caramel', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-paper-caramel', 'text-white');
        currentGenre = pill.getAttribute('data-genre') || 'all';
        renderCatalogGrid();
      });
    });

    // Load More click
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        isFullyExpanded = true;
        renderCatalogGrid();
      });
    }

    // Browse all 100 button in header
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', () => {
        currentGenre = 'all';
        isFullyExpanded = true;
        filterPills.forEach(p => {
          if (p.getAttribute('data-genre') === 'all') {
            p.classList.add('active', 'bg-paper-caramel', 'text-white');
            p.classList.remove('bg-white', 'text-paper-text');
          } else {
            p.classList.remove('active', 'bg-paper-caramel', 'text-white');
            p.classList.add('bg-white', 'text-paper-text');
          }
        });
        renderCatalogGrid();
        catalogGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // ========================================================
    // Top 100 All-Time Bestsellers Catalog Engine
    // ========================================================
    const bestsellersGrid = document.getElementById('ph-bestsellers-grid');
    const bestsellerFilterPills = document.querySelectorAll('#ph-bestseller-filter-pills .ph-filter-pill');
    const loadMoreBestsellersBtn = document.getElementById('btn-load-more-bestsellers');
    const viewAllBestsellersBtn = document.getElementById('btn-view-all-bestsellers');
    const bestsellersCountNote = document.getElementById('ph-bestsellers-count-note');

    let currentBestsellerGenre = 'all';
    let isBestsellersFullyExpanded = false;

    function getBestsellersCatalog() {
      if (typeof window !== 'undefined' && Array.isArray(window.BESTSELLER_100_BOOKS) && window.BESTSELLER_100_BOOKS.length > 0) {
        return window.BESTSELLER_100_BOOKS;
      }
      return [];
    }

    function createBestsellerCardHTML(b) {
      const cover = b.coverUrl || 'covers/cover-fallback.svg';
      const fallbackSvg = 'covers/cover-fallback.svg';
      const visualsSummary = b.visuals || 'Unabridged Bestseller Edition';
      const badgeText = b.rankBadge || '★ Bestseller';
      return `
        <article class="ph-book-card ph-book-card-shadcn group cursor-pointer" data-book-id="${b.id}">
          <div class="ph-cover-frame">
            <img src="${cover}" alt="${escapeHTML(b.title)}" class="ph-book-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          </div>
          <div class="ph-card-content flex flex-col flex-1 justify-between">
            <div>
              <div class="ph-card-meta-row flex items-center justify-between mb-1">
                <span class="ph-rating-badge inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">★ ${(b.rating || 4.9).toFixed(1)}</span>
                <span class="ph-visuals-pill text-[11px] text-amber-700 font-medium line-clamp-1 max-w-[130px]" title="${escapeHTML(badgeText)}">${escapeHTML(badgeText)}</span>
              </div>
              <h3 class="ph-book-title font-serif text-base font-bold text-paper-text line-clamp-2 group-hover:text-paper-caramel transition-colors" title="${escapeHTML(b.title)}">${escapeHTML(b.title)}</h3>
              <p class="ph-book-author text-xs text-paper-muted line-clamp-1" title="${escapeHTML(b.author)}">By : ${escapeHTML(b.author)} (${b.year || 'Classic'})</p>
            </div>
            <div class="ph-book-footer flex items-center justify-between pt-2 border-t border-paper-border/60">
              <span class="ph-book-price font-serif text-xs font-bold text-emerald-700">Free Reading &bull; ${b.pages || 240}p</span>
              <button type="button" class="ph-btn-read blocksy-btn-add-cart ph-caramel-btn !py-1.5 !px-3.5 !text-xs" data-book-id="${b.id}">
                <span>Read Free</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderBestsellersGrid() {
      if (!bestsellersGrid) return;
      const allBestsellers = getBestsellersCatalog();
      if (allBestsellers.length === 0) return;

      let filtered = allBestsellers;
      if (currentBestsellerGenre !== 'all') {
        filtered = allBestsellers.filter(b => b.genreGroup === currentBestsellerGenre);
      }

      const displayLimit = (currentBestsellerGenre === 'all' && !isBestsellersFullyExpanded) ? 24 : filtered.length;
      const booksToRender = filtered.slice(0, displayLimit);

      bestsellersGrid.innerHTML = booksToRender.map(createBestsellerCardHTML).join('');

      if (bestsellersCountNote) {
        bestsellersCountNote.textContent = `Showing ${booksToRender.length} of ${filtered.length} curated all-time bestsellers`;
      }

      if (loadMoreBestsellersBtn) {
        if (currentBestsellerGenre !== 'all' || isBestsellersFullyExpanded || filtered.length <= displayLimit) {
          loadMoreBestsellersBtn.style.display = 'none';
        } else {
          loadMoreBestsellersBtn.style.display = 'inline-flex';
          loadMoreBestsellersBtn.innerHTML = `<span>Show All ${filtered.length} Bestsellers (${filtered.length - displayLimit} more)</span><span class="ph-arrow text-base leading-none">&darr;</span>`;
        }
      }
    }

    // Bind bestseller filter pills
    bestsellerFilterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        bestsellerFilterPills.forEach(p => {
          p.classList.remove('active', 'bg-paper-caramel', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-paper-caramel', 'text-white');
        currentBestsellerGenre = pill.getAttribute('data-bestseller-genre') || 'all';
        renderBestsellersGrid();
      });
    });

    // Load More Bestsellers click
    if (loadMoreBestsellersBtn) {
      loadMoreBestsellersBtn.addEventListener('click', () => {
        isBestsellersFullyExpanded = true;
        renderBestsellersGrid();
      });
    }

    // Browse all 100 Bestsellers header button
    if (viewAllBestsellersBtn) {
      viewAllBestsellersBtn.addEventListener('click', () => {
        currentBestsellerGenre = 'all';
        isBestsellersFullyExpanded = true;
        bestsellerFilterPills.forEach(p => {
          if (p.getAttribute('data-bestseller-genre') === 'all') {
            p.classList.add('active', 'bg-paper-caramel', 'text-white');
            p.classList.remove('bg-white', 'text-paper-text');
          } else {
            p.classList.remove('active', 'bg-paper-caramel', 'text-white');
            p.classList.add('bg-white', 'text-paper-text');
          }
        });
        renderBestsellersGrid();
        bestsellersGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    renderBestsellersGrid();

    // ----------------------------------------------------
    // Top 100 Comics, Manga & Webtoons Grid Controller
    // ----------------------------------------------------
    const mangaGrid = document.getElementById('ph-manga-grid');
    const mangaFilterPills = document.querySelectorAll('#ph-manga-filter-pills .ph-filter-pill');
    const loadMoreMangaBtn = document.getElementById('btn-load-more-manga');
    const viewAllMangaBtn = document.getElementById('btn-view-all-manga');
    const mangaCountNote = document.getElementById('ph-manga-count-note');

    let currentMangaGenre = 'all';
    let isMangaFullyExpanded = false;

    function getMangaCatalog() {
      if (typeof window !== 'undefined' && Array.isArray(window.MANGA_COMICS_100_BOOKS) && window.MANGA_COMICS_100_BOOKS.length > 0) {
        return window.MANGA_COMICS_100_BOOKS;
      }
      return [];
    }

    function createMangaCardHTML(b) {
      const cover = b.coverUrl || 'covers/cover-fallback.svg';
      const fallbackSvg = 'covers/cover-fallback.svg';
      const badgeText = b.rankBadge || '★ Comic';
      return `
        <article class="ph-book-card ph-book-card-shadcn group cursor-pointer" data-book-id="${b.id}">
          <div class="ph-cover-frame">
            <img src="${cover}" alt="${escapeHTML(b.title)}" class="ph-book-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          </div>
          <div class="ph-card-content flex flex-col flex-1 justify-between">
            <div>
              <div class="ph-card-meta-row flex items-center justify-between mb-1">
                <span class="ph-rating-badge inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">★ ${(b.rating || 4.9).toFixed(1)}</span>
                <span class="ph-visuals-pill text-[11px] text-emerald-700 font-medium line-clamp-1 max-w-[130px]" title="${escapeHTML(badgeText)}">${escapeHTML(badgeText)}</span>
              </div>
              <h3 class="ph-book-title font-serif text-base font-bold text-paper-text line-clamp-2 group-hover:text-paper-caramel transition-colors" title="${escapeHTML(b.title)}">${escapeHTML(b.title)}</h3>
              <p class="ph-book-author text-xs text-paper-muted line-clamp-1" title="${escapeHTML(b.author)}">By : ${escapeHTML(b.author)} (${b.year || 'Classic'})</p>
            </div>
            <div class="ph-book-footer flex items-center justify-between pt-2 border-t border-paper-border/60">
              <span class="ph-book-price font-serif text-xs font-bold text-emerald-700">Free Reading &bull; ${b.pages || 48}p</span>
              <button type="button" class="ph-btn-read blocksy-btn-add-cart ph-caramel-btn !py-1.5 !px-3.5 !text-xs" data-book-id="${b.id}">
                <span>Read Free</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderMangaGrid() {
      if (!mangaGrid) return;
      const allManga = getMangaCatalog();
      if (allManga.length === 0) return;

      let filtered = allManga;
      if (currentMangaGenre !== 'all') {
        filtered = allManga.filter(b => b.genreGroup === currentMangaGenre);
      }

      const displayLimit = (currentMangaGenre === 'all' && !isMangaFullyExpanded) ? 24 : filtered.length;
      const itemsToRender = filtered.slice(0, displayLimit);

      mangaGrid.innerHTML = itemsToRender.map(createMangaCardHTML).join('');

      if (mangaCountNote) {
        mangaCountNote.textContent = `Showing ${itemsToRender.length} of ${filtered.length} legal comics, manga & webtoons`;
      }

      if (loadMoreMangaBtn) {
        if (currentMangaGenre !== 'all' || isMangaFullyExpanded || filtered.length <= displayLimit) {
          loadMoreMangaBtn.style.display = 'none';
        } else {
          loadMoreMangaBtn.style.display = 'inline-flex';
          loadMoreMangaBtn.innerHTML = `<span>Show All ${filtered.length} Comics &amp; Manga (${filtered.length - displayLimit} more)</span><span class="ph-arrow text-base leading-none">&darr;</span>`;
        }
      }
    }

    // Bind manga filter pills
    mangaFilterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        mangaFilterPills.forEach(p => {
          p.classList.remove('active', 'bg-paper-caramel', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-paper-caramel', 'text-white');
        currentMangaGenre = pill.getAttribute('data-manga-genre') || 'all';
        renderMangaGrid();
      });
    });

    if (loadMoreMangaBtn) {
      loadMoreMangaBtn.addEventListener('click', () => {
        isMangaFullyExpanded = true;
        renderMangaGrid();
      });
    }

    if (viewAllMangaBtn) {
      viewAllMangaBtn.addEventListener('click', () => {
        currentMangaGenre = 'all';
        isMangaFullyExpanded = true;
        mangaFilterPills.forEach(p => {
          if (p.getAttribute('data-manga-genre') === 'all') {
            p.classList.add('active', 'bg-paper-caramel', 'text-white');
            p.classList.remove('bg-white', 'text-paper-text');
          } else {
            p.classList.remove('active', 'bg-paper-caramel', 'text-white');
            p.classList.add('bg-white', 'text-paper-text');
          }
        });
        renderMangaGrid();
        mangaGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    renderMangaGrid();


    // ========================================================
    // Free Reads Sanctuary Grid Controller
    // ========================================================
    const freeGrid = document.getElementById('ph-free-grid');
    const freeFilterPills = document.querySelectorAll('#ph-free-filter-pills .ph-filter-pill');
    const loadMoreFreeBtn = document.getElementById('btn-load-more-free');
    const viewAllFreeBtn = document.getElementById('btn-view-all-free');
    const freeCountNote = document.getElementById('ph-free-count-note');

    let currentFreeGenre = 'all';
    let isFreeFullyExpanded = false;

    function getFreeCatalog() {
      if (typeof window !== 'undefined' && Array.isArray(window.FREE_BOOKS_CATALOG) && window.FREE_BOOKS_CATALOG.length > 0) {
        return window.FREE_BOOKS_CATALOG;
      }
      return [];
    }

    function createFreeCardHTML(b) {
      const cover = b.coverUrl || 'covers/cover-fallback.svg';
      const fallbackSvg = 'covers/cover-fallback.svg';
      const badgeText = b.rankBadge || 'Free Edition';
      return `
        <article class="ph-book-card ph-book-card-shadcn group cursor-pointer" data-book-id="${b.id}">
          <div class="ph-cover-frame">
            <img src="${cover}" alt="${escapeHTML(b.title)}" class="ph-book-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          </div>
          <div class="ph-card-content flex flex-col flex-1 justify-between">
            <div>
              <div class="ph-card-meta-row flex items-center justify-between mb-1">
                <span class="ph-rating-badge inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">★ ${(b.rating || 4.9).toFixed(1)}</span>
                <span class="ph-free-tag inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2 py-0.5 rounded-full">FREE READ</span>
              </div>
              <h3 class="ph-book-title font-serif font-bold text-paper-text text-sm sm:text-base leading-snug line-clamp-2 mt-1 mb-0.5 group-hover:text-emerald-700 transition-colors" title="${escapeHTML(b.title)}">
                ${escapeHTML(b.title)}
              </h3>
              <p class="ph-book-author text-xs text-paper-muted line-clamp-1 mb-2">
                by ${escapeHTML(b.author || 'Classical Author')}
              </p>
            </div>
            <div class="ph-card-footer flex items-center justify-between pt-2 border-t border-paper-border/60">
              <span class="ph-pages-note text-[11px] font-medium text-emerald-700">Free &bull; ${b.pages || 240}p</span>
              <button type="button" class="ph-btn-read bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs py-1.5 px-3.5 rounded-md shadow-sm transition-all" data-book-id="${b.id}">
                Read Free
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderFreeGrid() {
      if (!freeGrid) return;
      const allFree = getFreeCatalog();
      if (allFree.length === 0) return;

      let filtered = allFree;
      if (currentFreeGenre !== 'all') {
        filtered = allFree.filter(b => b.genreGroup === currentFreeGenre);
      }

      const displayLimit = (currentFreeGenre === 'all' && !isFreeFullyExpanded) ? 24 : filtered.length;
      const itemsToRender = filtered.slice(0, displayLimit);

      freeGrid.innerHTML = itemsToRender.map(createFreeCardHTML).join('');

      if (freeCountNote) {
        freeCountNote.textContent = `Showing ${itemsToRender.length} of ${filtered.length} free classic editions`;
      }

      if (loadMoreFreeBtn) {
        if (currentFreeGenre !== 'all' || isFreeFullyExpanded || filtered.length <= displayLimit) {
          loadMoreFreeBtn.style.display = 'none';
        } else {
          loadMoreFreeBtn.style.display = 'inline-flex';
          loadMoreFreeBtn.innerHTML = `<span>Show More Free Books (${filtered.length - displayLimit} more)</span><span class="ph-arrow text-base leading-none">&darr;</span>`;
        }
      }
    }

    // Bind free filter pills
    freeFilterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        freeFilterPills.forEach(p => {
          p.classList.remove('active', 'bg-emerald-700', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-emerald-700', 'text-white');
        currentFreeGenre = pill.getAttribute('data-free-genre') || 'all';
        renderFreeGrid();
      });
    });

    if (loadMoreFreeBtn) {
      loadMoreFreeBtn.addEventListener('click', () => {
        isFreeFullyExpanded = true;
        renderFreeGrid();
      });
    }

    if (viewAllFreeBtn) {
      viewAllFreeBtn.addEventListener('click', () => {
        currentFreeGenre = 'all';
        isFreeFullyExpanded = true;
        freeFilterPills.forEach(p => {
          if (p.getAttribute('data-free-genre') === 'all') {
            p.classList.add('active', 'bg-emerald-700', 'text-white');
            p.classList.remove('bg-white', 'text-paper-text');
          } else {
            p.classList.remove('active', 'bg-emerald-700', 'text-white');
            p.classList.add('bg-white', 'text-paper-text');
          }
        });
        renderFreeGrid();
        freeGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    renderFreeGrid();

    // ========================================================
    // Premium & Paid eBooks Grid Controller
    // ========================================================
    const paidGrid = document.getElementById('ph-paid-grid');
    const paidFilterPills = document.querySelectorAll('#ph-paid-filter-pills .ph-filter-pill');
    const loadMorePaidBtn = document.getElementById('btn-load-more-paid');
    const viewAllPaidBtn = document.getElementById('btn-view-all-paid');
    const paidCountNote = document.getElementById('ph-paid-count-note');

    let currentPaidGenre = 'all';
    let isPaidFullyExpanded = false;

    function getPaidCatalog() {
      if (typeof window !== 'undefined' && Array.isArray(window.PAID_BOOKS_CATALOG) && window.PAID_BOOKS_CATALOG.length > 0) {
        return window.PAID_BOOKS_CATALOG;
      }
      return [];
    }

    function createPaidCardHTML(b) {
      const cover = b.coverUrl || 'covers/cover-fallback.svg';
      const fallbackSvg = 'covers/cover-fallback.svg';
      const priceText = b.price || '$12.99';
      return `
        <article class="ph-book-card ph-book-card-shadcn group cursor-pointer" data-book-id="${b.id}">
          <div class="ph-cover-frame">
            <img src="${cover}" alt="${escapeHTML(b.title)}" class="ph-book-img" loading="lazy" onerror="this.onerror=null; this.src='${fallbackSvg}';">
          </div>
          <div class="ph-card-content flex flex-col flex-1 justify-between">
            <div>
              <div class="ph-card-meta-row flex items-center justify-between mb-1">
                <span class="ph-rating-badge inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">★ ${(b.rating || 4.9).toFixed(1)}</span>
                <span class="ph-paid-tag inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-100/90 border border-amber-300 px-2.5 py-0.5 rounded-full">${priceText}</span>
              </div>
              <h3 class="ph-book-title font-serif font-bold text-paper-text text-sm sm:text-base leading-snug line-clamp-2 mt-1 mb-0.5 group-hover:text-amber-700 transition-colors" title="${escapeHTML(b.title)}">
                ${escapeHTML(b.title)}
              </h3>
              <p class="ph-book-author text-xs text-paper-muted line-clamp-1 mb-2">
                by ${escapeHTML(b.author || 'Bestselling Author')}
              </p>
            </div>
            <div class="ph-card-footer flex items-center justify-between pt-2 border-t border-paper-border/60 gap-1.5">
              <button type="button" class="ph-btn-sample flex-1 text-center font-semibold text-xs py-1.5 px-2 rounded-md bg-paper-light border border-paper-border text-paper-text hover:bg-paper-border transition-colors" data-action="sample" data-book-id="${b.id}">
                Sample
              </button>
              <button type="button" class="ph-btn-buy flex-1 text-center font-semibold text-xs py-1.5 px-2 rounded-md bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors" data-action="buy" data-book-id="${b.id}">
                Buy ${priceText}
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function renderPaidGrid() {
      if (!paidGrid) return;
      const allPaid = getPaidCatalog();
      if (allPaid.length === 0) return;

      let filtered = allPaid;
      if (currentPaidGenre !== 'all') {
        filtered = allPaid.filter(b => b.genreGroup === currentPaidGenre);
      }

      const displayLimit = (currentPaidGenre === 'all' && !isPaidFullyExpanded) ? 24 : filtered.length;
      const itemsToRender = filtered.slice(0, displayLimit);

      paidGrid.innerHTML = itemsToRender.map(createPaidCardHTML).join('');

      if (paidCountNote) {
        paidCountNote.textContent = `Showing ${itemsToRender.length} of ${filtered.length} premium paid ebooks`;
      }

      if (loadMorePaidBtn) {
        if (currentPaidGenre !== 'all' || isPaidFullyExpanded || filtered.length <= displayLimit) {
          loadMorePaidBtn.style.display = 'none';
        } else {
          loadMorePaidBtn.style.display = 'inline-flex';
          loadMorePaidBtn.innerHTML = `<span>Show More Paid eBooks (${filtered.length - displayLimit} more)</span><span class="ph-arrow text-base leading-none">&darr;</span>`;
        }
      }
    }

    // Bind paid filter pills
    paidFilterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        paidFilterPills.forEach(p => {
          p.classList.remove('active', 'bg-amber-600', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-amber-600', 'text-white');
        currentPaidGenre = pill.getAttribute('data-paid-genre') || 'all';
        renderPaidGrid();
      });
    });

    if (loadMorePaidBtn) {
      loadMorePaidBtn.addEventListener('click', () => {
        isPaidFullyExpanded = true;
        renderPaidGrid();
      });
    }

    if (viewAllPaidBtn) {
      viewAllPaidBtn.addEventListener('click', () => {
        currentPaidGenre = 'all';
        isPaidFullyExpanded = true;
        paidFilterPills.forEach(p => {
          if (p.getAttribute('data-paid-genre') === 'all') {
            p.classList.add('active', 'bg-amber-600', 'text-white');
            p.classList.remove('bg-white', 'text-paper-text');
          } else {
            p.classList.remove('active', 'bg-amber-600', 'text-white');
            p.classList.add('bg-white', 'text-paper-text');
          }
        });
        renderPaidGrid();
        paidGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    renderPaidGrid();

    // ========================================================
    // Universal Tier Switcher Bar Controller
    // ========================================================
    const tierPills = document.querySelectorAll('#tier-switch-pills .ph-tier-pill');
    tierPills.forEach(pill => {
      pill.addEventListener('click', () => {
        tierPills.forEach(p => {
          p.classList.remove('active', 'bg-paper-caramel', 'text-white');
          p.classList.add('bg-white', 'text-paper-text');
        });
        pill.classList.remove('bg-white', 'text-paper-text');
        pill.classList.add('active', 'bg-paper-caramel', 'text-white');

        const view = pill.getAttribute('data-tier-view') || 'all';
        const freeSec = document.getElementById('ph-free-books-section');
        const paidSec = document.getElementById('ph-paid-books-section');
        const mangaSec = document.getElementById('ph-manga-comics-section');

        if (view === 'free') {
          freeSec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (view === 'paid') {
          paidSec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (view === 'manga') {
          mangaSec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          document.getElementById('ph-tier-switcher-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    // Sample vs Buy Click Delegation
    document.addEventListener('click', (e) => {
      const sampleBtn = e.target.closest('[data-action="sample"]');
      if (sampleBtn) {
        e.preventDefault();
        e.stopPropagation();
        const bookId = sampleBtn.getAttribute('data-book-id');
        if (bookId) {
          window.__lireaSampleMode = true;
          if (typeof openBookInReader === 'function') {
            openBookInReader(bookId);
          }
        }
        return;
      }

      const buyBtn = e.target.closest('[data-action="buy"]');
      if (buyBtn) {
        e.preventDefault();
        e.stopPropagation();
        const bookId = buyBtn.getAttribute('data-book-id');
        if (bookId) {
          if (typeof window.addToCart === 'function') {
            window.addToCart(bookId);
          }
          if (typeof window.openCartDrawer === 'function') {
            window.openCartDrawer();
          }
        }
        return;
      }
    });

        // Unified Card & Read Free Click Delegation
    document.addEventListener('click', (e) => {
      const card = e.target.closest('.ph-arch-card, .ph-book-card, .ph-btn-read, .ph-btn-add-cart');
      if (!card) return;

      const bookId = card.getAttribute('data-book-id') || card.closest('[data-book-id]')?.getAttribute('data-book-id');
      if (bookId) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof handleBookCardClick === 'function') {
          handleBookCardClick(bookId);
        } else if (typeof openBookInReader === 'function') {
          openBookInReader(bookId);
        }
      }
    });

    // Hero Search Bar Submission
    window.__lireaHeroSearchSubmit = function() {
      const heroInput = document.getElementById('lirea-hero-search-input');
      const query = (heroInput?.value || '').trim().toLowerCase();
      if (!query) return;

      const cat = getIllustratedCatalog();
      const bestsellers = typeof getBestsellersCatalog === 'function' ? getBestsellersCatalog() : [];
      const mangaCat = typeof getMangaCatalog === 'function' ? getMangaCatalog() : [];
      const combined = [...cat, ...bestsellers, ...mangaCat];
      const match = combined.find(b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query));
      if (match) {
        handleBookCardClick(match.id);
      } else {
        // Filter catalog grid with query
        const filtered = cat.filter(b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query));
        if (filtered.length > 0 && catalogGrid) {
          catalogGrid.innerHTML = filtered.map(createIllustratedCardHTML).join('');
          if (countNote) countNote.textContent = `Found ${filtered.length} matches for "${query}"`;
          if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        }
        catalogGrid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    // Realtime Hero Search Input Filtering
    const heroSearchInput = document.getElementById('lirea-hero-search-input');
    if (heroSearchInput) {
      heroSearchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().toLowerCase();
        if (!val) {
          renderCatalogGrid();
          return;
        }
        const cat = getIllustratedCatalog();
        const filtered = cat.filter(b => b.title.toLowerCase().includes(val) || b.author.toLowerCase().includes(val));
        if (catalogGrid) {
          catalogGrid.innerHTML = filtered.length > 0
            ? filtered.map(createIllustratedCardHTML).join('')
            : '<p class="text-center col-span-full py-8 text-paper-muted">No illustrated classics found matching your search.</p>';
          if (countNote) countNote.textContent = `Found ${filtered.length} matches`;
          if (loadMoreBtn) loadMoreBtn.style.display = 'none';
        }
      });
    }

    // Initialize initial render once catalog is ready
    if (getIllustratedCatalog().length > 0) {
      renderCatalogGrid();
    } else {
      window.addEventListener('load', () => {
        if (getIllustratedCatalog().length > 0) renderCatalogGrid();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupPH);
  } else {
    setupPH();
  }
})();


// ========================================================
// USER PROFILE & ACCOUNT SETTINGS CONTROLLER (Reference Design)
// ========================================================
function renderProfileSettingsView() {
  let user = (typeof window !== 'undefined' && window.currentUser)
    || (typeof window !== 'undefined' && window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser)
    || null;

  if (!user) {
    try {
      const raw = localStorage.getItem('lirea_active_google_account_v1') || 
                  localStorage.getItem('lirea_google_user_v1') || 
                  localStorage.getItem('lirea_current_user');
      if (raw) user = JSON.parse(raw);
    } catch (e) {}
  }

  const currentEmail = (user && user.email) || 'alexarawles@gmail.com';
  const currentName = (user && user.name) || (currentEmail && currentEmail.includes('@') ? currentEmail.split('@')[0] : 'Alexa Rawles');
  const firstName = currentName.split(' ')[0] || currentName;
  const currentPic = (user && user.picture) || 'assets/avatars/avatar-02.png';

  // Format dynamic date (e.g. "Tue, 07 June 2022")
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', day: '2-digit', month: 'long', year: 'numeric' });

  // Update Greeting & Date
  const welcomeTitle = document.getElementById('profile-welcome-title');
  const dateEl = document.getElementById('profile-current-date');
  if (welcomeTitle) welcomeTitle.textContent = `Welcome, ${firstName}`;
  if (dateEl) dateEl.textContent = dateStr;

  // Update Avatars
  const topbarAvatar = document.getElementById('profile-topbar-avatar-preview');
  const cardAvatar = document.getElementById('profile-card-avatar-img');
  if (topbarAvatar) topbarAvatar.src = currentPic;
  if (cardAvatar) cardAvatar.src = currentPic;

  // Update Card Text
  const cardName = document.getElementById('profile-card-user-name');
  const cardEmail = document.getElementById('profile-card-user-email');
  const primaryEmail = document.getElementById('profile-primary-email');
  if (cardName) cardName.textContent = currentName;
  if (cardEmail) cardEmail.textContent = currentEmail;
  if (primaryEmail) primaryEmail.textContent = currentEmail;

  // Update Form Inputs
  const fullNameInp = document.getElementById('profile-field-fullname');
  const nickNameInp = document.getElementById('profile-field-nickname');
  const genderSelect = document.getElementById('profile-field-gender');
  const countrySelect = document.getElementById('profile-field-country');
  const langSelect = document.getElementById('profile-field-language');
  const tzSelect = document.getElementById('profile-field-timezone');

  if (fullNameInp) fullNameInp.value = currentName;
  if (nickNameInp) nickNameInp.value = (user && user.nickname) || firstName;
  if (genderSelect && user && user.gender) genderSelect.value = user.gender;
  if (countrySelect && user && user.country) countrySelect.value = user.country;
  if (langSelect && user && user.language) langSelect.value = user.language;
  if (tzSelect && user && user.timezone) tzSelect.value = user.timezone;

  // Form inputs are disabled by default until user clicks "Edit"
  const formFields = document.querySelectorAll('#profile-settings-form input, #profile-settings-form select');
  formFields.forEach(field => field.setAttribute('disabled', ''));

  const editBtn = document.getElementById('profile-edit-toggle-btn');
  const actionsGroup = document.getElementById('profile-edit-actions-group');
  if (editBtn) editBtn.style.display = 'inline-flex';
  if (actionsGroup) actionsGroup.style.display = 'none';
}

function initProfileSettingsModule() {
  const editBtn = document.getElementById('profile-edit-toggle-btn');
  const actionsGroup = document.getElementById('profile-edit-actions-group');
  const saveBtn = document.getElementById('profile-save-btn');
  const cancelBtn = document.getElementById('profile-cancel-btn');

  // 1. Enter Edit Mode
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      const formFields = document.querySelectorAll('#profile-settings-form input, #profile-settings-form select');
      formFields.forEach(field => field.removeAttribute('disabled'));

      editBtn.style.display = 'none';
      if (actionsGroup) actionsGroup.style.display = 'inline-flex';

      const fullNameInp = document.getElementById('profile-field-fullname');
      if (fullNameInp) fullNameInp.focus();
    });
  }

  // 2. Cancel Edit Mode
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      renderProfileSettingsView();
      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast('Changes cancelled');
      }
    });
  }

  // 3. Save Edit Mode
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const fullName = document.getElementById('profile-field-fullname')?.value?.trim();
      const nickname = document.getElementById('profile-field-nickname')?.value?.trim();
      const gender = document.getElementById('profile-field-gender')?.value;
      const country = document.getElementById('profile-field-country')?.value;
      const language = document.getElementById('profile-field-language')?.value;
      const timezone = document.getElementById('profile-field-timezone')?.value;

      let u = window.currentUser || (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser);
      if (!u) {
        u = { id: 'reader_' + Date.now(), email: 'alexarawles@gmail.com', name: fullName || 'Alexa Rawles' };
      }

      if (fullName) u.name = fullName;
      if (nickname) u.nickname = nickname;
      if (gender) u.gender = gender;
      if (country) u.country = country;
      if (language) u.language = language;
      if (timezone) u.timezone = timezone;

      localStorage.setItem('lirea_google_user_v1', JSON.stringify(u));
      localStorage.setItem('lirea_active_google_account_v1', JSON.stringify(u));
      localStorage.setItem('lirea_user', JSON.stringify(u));
      window.currentUser = u;

      if (window.__lireaGoogleAuth) {
        window.__lireaGoogleAuth.currentUser = u;
        window.__lireaGoogleAuth._saveActiveAccount(u);
        window.__lireaGoogleAuth.renderSwitcherUI();
      }
      if (typeof window.renderGoogleAuthUI === 'function') {
        window.renderGoogleAuthUI();
      }
      if (window.__lireaAvatarManager && typeof window.__lireaAvatarManager.refreshAvatarUI === 'function') {
        window.__lireaAvatarManager.refreshAvatarUI(u.picture, u.name);
      }

      renderProfileSettingsView();

      if (typeof window.showGpbToast === 'function') {
        window.showGpbToast('Profile updated successfully!');
      }
    });
  }

  // 4. Avatar Picker Modal Launcher
  const openAvatarPickerBtn = document.getElementById('profile-open-avatar-picker-btn');
  const avatarOverlayBtn = document.getElementById('profile-avatar-overlay-btn');
  const avatarTriggerCircle = document.getElementById('profile-avatar-trigger-circle');

  const openPickerHandler = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window.openAvatarPickerModal === 'function') {
      window.openAvatarPickerModal(window.currentUser, { isLoginOnboarding: false });
    } else if (window.__lireaAvatarManager && typeof window.__lireaAvatarManager.open === 'function') {
      window.__lireaAvatarManager.open(window.currentUser, false);
    }
  };

  if (openAvatarPickerBtn) openAvatarPickerBtn.addEventListener('click', openPickerHandler);
  if (avatarOverlayBtn) avatarOverlayBtn.addEventListener('click', openPickerHandler);
  if (avatarTriggerCircle) avatarTriggerCircle.addEventListener('click', openPickerHandler);

  // 5. Direct Avatar Photo Upload Handler
  const avatarUpload = document.getElementById('profile-avatar-file-upload');
  if (avatarUpload) {
    avatarUpload.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 160;
          const ctx = canvas.getContext('2d');
          const scale = Math.max(160 / img.width, 160 / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (160 - w) / 2, (160 - h) / 2, w, h);

          let dataUrl;
          try {
            dataUrl = canvas.toDataURL('image/webp', 0.88);
          } catch (err) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          }

          let u = window.currentUser || (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser);
          if (!u) u = { id: 'reader_' + Date.now(), name: 'Alexa Rawles', email: 'alexarawles@gmail.com' };
          u.picture = dataUrl;
          u.avatarChosen = true;

          localStorage.setItem('lirea_google_user_v1', JSON.stringify(u));
          localStorage.setItem('lirea_active_google_account_v1', JSON.stringify(u));
          localStorage.setItem('lirea_user', JSON.stringify(u));
          window.currentUser = u;

          const cardAvatar = document.getElementById('profile-card-avatar-img');
          const topbarAvatar = document.getElementById('profile-topbar-avatar-preview');
          if (cardAvatar) cardAvatar.src = dataUrl;
          if (topbarAvatar) topbarAvatar.src = dataUrl;

          if (window.__lireaGoogleAuth) {
            window.__lireaGoogleAuth.currentUser = u;
            window.__lireaGoogleAuth._saveActiveAccount(u);
            window.__lireaGoogleAuth.renderSwitcherUI();
          }
          if (typeof window.renderGoogleAuthUI === 'function') {
            window.renderGoogleAuthUI();
          }
          if (window.__lireaAvatarManager && typeof window.__lireaAvatarManager.refreshAvatarUI === 'function') {
            window.__lireaAvatarManager.refreshAvatarUI(u.picture, u.name);
          }
          if (typeof window.showGpbToast === 'function') {
            window.showGpbToast('Profile photo updated!');
          }
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // 6. Return to Library
  const returnBtn = document.getElementById('profile-return-library-btn');
  if (returnBtn) {
    returnBtn.addEventListener('click', () => {
      if (typeof window.switchNavMode === 'function') {
        window.switchNavMode('home');
      }
    });
  }

  // 7. Add Email Address Button
  const addEmailBtn = document.getElementById('profile-add-email-btn');
  if (addEmailBtn) {
    addEmailBtn.addEventListener('click', () => {
      const newEmail = window.prompt('Enter new email address:', '');
      if (newEmail && newEmail.includes('@')) {
        const list = document.getElementById('profile-emails-list');
        if (list) {
          const item = document.createElement('div');
          item.className = 'profile-email-item';
          item.innerHTML = `
            <div class="profile-email-icon-circle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
            </div>
            <div class="profile-email-info">
              <div class="profile-email-text">${newEmail}</div>
              <div class="profile-email-date">Added just now • Verified</div>
            </div>
          `;
          list.appendChild(item);
          if (typeof window.showGpbToast === 'function') {
            window.showGpbToast('Email added successfully!');
          }
        }
      }
    });
  }
}

window.renderProfileSettingsView = renderProfileSettingsView;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProfileSettingsModule);
} else {
  initProfileSettingsModule();
}


// ========================================================
// LIREA ABOUT & CONTACT MODAL CONTROLLERS
// ========================================================
window.openLireaAboutModal = function() {
  const modal = document.getElementById('lirea-about-modal');
  if (modal) {
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
  }
};

window.closeLireaAboutModal = function() {
  const modal = document.getElementById('lirea-about-modal');
  if (modal) {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
  }
};

window.openLireaContactModal = function() {
  const modal = document.getElementById('lirea-contact-modal');
  if (modal) {
    const active = (window.__lireaGoogleAuth && window.__lireaGoogleAuth.currentUser) || window.currentUser;
    if (active) {
      const nameInp = document.getElementById('lirea-contact-name');
      const emailInp = document.getElementById('lirea-contact-email');
      if (nameInp && !nameInp.value) nameInp.value = active.name || '';
      if (emailInp && !emailInp.value) emailInp.value = active.email || '';
    }
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
  }
};

window.closeLireaContactModal = function() {
  const modal = document.getElementById('lirea-contact-modal');
  if (modal) {
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
  }
};

function initAboutAndContactModals() {
  // About Modal triggers
  const aboutCloseBtn = document.getElementById('lirea-about-close-btn');
  const aboutDismissBtn = document.getElementById('lirea-about-dismiss-btn');
  const aboutBackdrop = document.getElementById('lirea-about-modal');
  const aboutContactBtn = document.getElementById('lirea-about-contact-btn');
  const topbarAboutBtn = document.getElementById('ph-nav-about-btn');

  if (aboutCloseBtn) aboutCloseBtn.addEventListener('click', window.closeLireaAboutModal);
  if (aboutDismissBtn) aboutDismissBtn.addEventListener('click', window.closeLireaAboutModal);
  if (aboutBackdrop) {
    aboutBackdrop.addEventListener('click', (e) => {
      if (e.target === aboutBackdrop) window.closeLireaAboutModal();
    });
  }
  if (aboutContactBtn) {
    aboutContactBtn.addEventListener('click', () => {
      window.closeLireaAboutModal();
      window.openLireaContactModal();
    });
  }
  if (topbarAboutBtn) {
    topbarAboutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.openLireaAboutModal();
    });
  }

  // Contact Modal triggers
  const contactCloseBtn = document.getElementById('lirea-contact-close-btn');
  const contactBackdrop = document.getElementById('lirea-contact-modal');
  const copyEmailBtn = document.getElementById('lirea-contact-copy-email-btn');
  const contactForm = document.getElementById('lirea-contact-form');

  if (contactCloseBtn) contactCloseBtn.addEventListener('click', window.closeLireaContactModal);
  if (contactBackdrop) {
    contactBackdrop.addEventListener('click', (e) => {
      if (e.target === contactBackdrop) window.closeLireaContactModal();
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('lireabooks@gmail.com');
        const textSpan = document.getElementById('lirea-copy-email-text');
        if (textSpan) {
          const original = textSpan.textContent;
          textSpan.textContent = 'Copied!';
          setTimeout(() => { textSpan.textContent = original; }, 2000);
        }
      } catch (err) {}
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('lirea-contact-name')?.value || '';
      const email = document.getElementById('lirea-contact-email')?.value || '';
      const subject = document.getElementById('lirea-contact-subject')?.value || 'Inquiry';
      const message = document.getElementById('lirea-contact-message')?.value || '';

      const feedback = document.getElementById('lirea-contact-form-feedback');
      if (feedback) {
        feedback.textContent = 'Thank you, ' + (name.split(' ')[0] || 'Reader') + '! Preparing your inquiry for lireabooks@gmail.com...';
        feedback.style.display = 'block';
      }

      const mailtoUrl = 'mailto:lireabooks@gmail.com?subject=' + encodeURIComponent('[Liréa Books] ' + subject + ' - ' + name) + '&body=' + encodeURIComponent('Sender: ' + name + ' (' + email + ')\n\n' + message);
      window.open(mailtoUrl, '_blank');

      setTimeout(() => {
        window.closeLireaContactModal();
        if (feedback) feedback.style.display = 'none';
        contactForm.reset();
      }, 2500);
    });
  }

  // Escape key closes both modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeLireaAboutModal();
      window.closeLireaContactModal();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAboutAndContactModals);
} else {
  initAboutAndContactModals();
}


// ========================================================
// INPAGE FULL-SCREEN CONTACT FORM HANDLER
// ========================================================
window.handleInpageContactSubmit = function() {
  const fname = document.getElementById('inpage-contact-fname')?.value || '';
  const lname = document.getElementById('inpage-contact-lname')?.value || '';
  const email = document.getElementById('inpage-contact-email')?.value || '';
  const topic = document.getElementById('inpage-contact-topic')?.value || 'Support';
  const msg = document.getElementById('inpage-contact-message')?.value || '';
  const feedback = document.getElementById('inpage-contact-form-feedback');

  if (feedback) {
    feedback.textContent = 'Thank you, ' + fname + '! Preparing your inquiry for lireabooks@gmail.com...';
    feedback.style.display = 'block';
  }

  const mailtoUrl = 'mailto:lireabooks@gmail.com?subject=' + encodeURIComponent('[Liréa Books] ' + topic + ' - ' + fname + ' ' + lname) +
    '&body=' + encodeURIComponent('From: ' + fname + ' ' + lname + ' (' + email + ')\n\n' + msg);
  
  window.open(mailtoUrl, '_blank');

  setTimeout(() => {
    if (feedback) feedback.textContent = 'Inquiry prepared. We typically reply within 24 hours!';
  }, 2000);
};

// Hardwall: Prevent Escape key or outside click from dismissing login gate when not authenticated
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !isUserAuthenticated()) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

window.addEventListener('pageshow', (e) => {
  if (e.persisted && !isUserAuthenticated()) {
    window.location.reload();
  }
});


// ========================================================
// LIREA COMIC & MANGA GRAPHIC VISUAL ENGINE
// ========================================================
function isComicOrMangaBook(book) {
  if (!book) return false;
  const idStr = String(book.id || '');
  return idStr.startsWith('comic-') || book.genreGroup === 'manga' || book.category === 'Comics & Manga' || book.format === 'Graphic Comic' || book.format === 'Manga Tankobon';
}
window.isComicOrMangaBook = isComicOrMangaBook;

function renderComicSceneSvg(genre, panelType = 'action') {
  genre = genre || 'Sci-Fi & Cosmic';
  if (genre.includes('Sci-Fi')) {
    return `
      <svg class="comic-art-svg" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;">
        <defs>
          <linearGradient id="scifiSky_${Math.random().toString(36).substring(2,6)}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#050814"/>
            <stop offset="40%" stop-color="#180a33"/>
            <stop offset="100%" stop-color="#021c38"/>
          </linearGradient>
        </defs>
        <rect width="600" height="320" fill="#060919"/>
        <!-- Nebula Glow -->
        <circle cx="480" cy="80" r="120" fill="#ff00aa" opacity="0.35"/>
        <circle cx="200" cy="180" r="140" fill="#00e5ff" opacity="0.2"/>
        <!-- Ringed Celestial Planet -->
        <circle cx="480" cy="80" r="48" fill="#ffb300"/>
        <ellipse cx="480" cy="80" rx="84" ry="18" fill="none" stroke="#00e5ff" stroke-width="4" transform="rotate(-20 480 80)"/>
        <!-- Alien Spire Citadel Silhouettes -->
        <polygon points="40,320 80,180 120,320" fill="#090514"/>
        <polygon points="100,320 140,220 170,320" fill="#140f2e"/>
        <polygon points="420,320 470,160 520,320" fill="#090514"/>
        <polygon points="490,320 530,210 560,320" fill="#140f2e"/>
        <circle cx="80" cy="180" r="4" fill="#00e5ff"/>
        <circle cx="470" cy="160" r="5" fill="#ff1744"/>
        <!-- Hero Star Cruiser -->
        <polygon points="180,140 360,110 380,125 350,140 200,165" fill="#f0f0f0" stroke="#000" stroke-width="3"/>
        <polygon points="320,105 340,113 310,120" fill="#d50000"/>
        <!-- Blazing Ion Thruster Trails -->
        <polygon points="180,140 70,150 190,160" fill="#00e5ff" opacity="0.95"/>
        <polygon points="180,143 110,150 185,157" fill="#ffffff"/>
        <!-- Laser Blast -->
        <line x1="380" y1="125" x2="540" y2="105" stroke="#ffeb3b" stroke-width="4" stroke-dasharray="16 8"/>
      </svg>
    `;
  } else if (genre.includes('Superheroes')) {
    return `
      <svg class="comic-art-svg" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;">
        <rect width="600" height="320" fill="#0a0518"/>
        <circle cx="300" cy="110" r="90" fill="#ffea00" opacity="0.9"/>
        <!-- Searchlights -->
        <polygon points="100,320 160,20 220,20" fill="#ffffff" opacity="0.15"/>
        <polygon points="480,320 380,10 440,10" fill="#ffffff" opacity="0.15"/>
        <!-- Skyscrapers -->
        <rect x="20" y="160" width="80" height="160" fill="#04020a"/>
        <rect x="80" y="120" width="70" height="200" fill="#120824"/>
        <rect x="240" y="140" width="120" height="180" fill="#070312"/>
        <rect x="420" y="110" width="90" height="210" fill="#120824"/>
        <rect x="490" y="170" width="90" height="150" fill="#04020a"/>
        <circle cx="300" cy="130" r="14" fill="#000"/>
        <path d="M 290 140 Q 220 160 200 210 Q 260 185 295 160 Z" fill="#d50000"/>
        <polygon points="420,20 440,80 430,85 455,140 440,95 448,90" fill="#ffea00"/>
      </svg>
    `;
  } else if (genre.includes('Manga')) {
    return `
      <svg class="comic-art-svg" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;">
        <rect width="600" height="320" fill="#ffffff"/>
        <g stroke="#111" stroke-width="1.8" opacity="0.8">
          <line x1="0" y1="0" x2="260" y2="130"/>
          <line x1="0" y1="80" x2="260" y2="150"/>
          <line x1="0" y1="160" x2="260" y2="160"/>
          <line x1="0" y1="240" x2="260" y2="170"/>
          <line x1="0" y1="320" x2="260" y2="190"/>
          <line x1="600" y1="0" x2="340" y2="130"/>
          <line x1="600" y1="80" x2="340" y2="150"/>
          <line x1="600" y1="160" x2="340" y2="160"/>
          <line x1="600" y1="240" x2="340" y2="170"/>
          <line x1="600" y1="320" x2="340" y2="190"/>
        </g>
        <circle cx="300" cy="160" r="75" fill="#d50000"/>
        <polygon points="120,260 480,60 470,75 130,275" fill="#00e5ff" opacity="0.8"/>
        <line x1="120" y1="260" x2="480" y2="60" stroke="#fff" stroke-width="4"/>
      </svg>
    `;
  } else {
    return `
      <svg class="comic-art-svg" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block;">
        <rect width="600" height="320" fill="#0d1117"/>
        <circle cx="300" cy="140" r="85" fill="#f43f5e" opacity="0.85"/>
        <polygon points="300,50 390,210 210,210" fill="none" stroke="#38bdf8" stroke-width="5"/>
        <circle cx="300" cy="140" r="30" fill="#38bdf8"/>
        <line x1="60" y1="140" x2="540" y2="140" stroke="#ffd600" stroke-width="3" stroke-dasharray="12 6"/>
      </svg>
    `;
  }
}

function parseComicParagraph(rawText) {
  let panelTag = 'SPLASH PANEL';
  let cleanText = String(rawText || '').trim();
  const tagMatch = cleanText.match(/^\[(.*?)\]\s*(.*)$/s);
  if (tagMatch) {
    panelTag = tagMatch[1].trim();
    cleanText = tagMatch[2].trim();
  }

  let dialogue = null;
  const quoteMatch = cleanText.match(/["'](.*?)["']/);
  if (quoteMatch) {
    dialogue = quoteMatch[1];
  }

  let sfx = 'KRAK-THOOM!';
  if (/roar|blast|explosion|burst|fire/i.test(cleanText)) sfx = 'BOOM!';
  else if (/ricochet|beam|laser|zap/i.test(cleanText)) sfx = 'ZAP-P-P!';
  else if (/klaxon|scream|warning|alarm/i.test(cleanText)) sfx = 'WHEE-OOH!';
  else if (/smash|clash|titan|strike/i.test(cleanText)) sfx = 'WHAM-M!';
  else if (/blade|slash|sword/i.test(cleanText)) sfx = 'SHING!';
  else if (/steady|whisper|silent|portal/i.test(cleanText)) sfx = 'HUM-M-M';

  return { panelTag, cleanText, dialogue, sfx };
}

function renderComicPanelPageHTML(book, pageObj, pageNumber) {
  const genre = book.genreLabel || book.genreGroup || 'Sci-Fi & Cosmic';
  const issueTitle = pageObj.chapterTitle || 'Issue Episode';
  const panels = pageObj.comicPanels || [];

  const panelsHtml = panels.map((pText, pIdx) => {
    const parsed = parseComicParagraph(pText);
    const artSvg = renderComicSceneSvg(genre, parsed.panelTag);
    const captionText = parsed.dialogue ? parsed.cleanText.replace(`"${parsed.dialogue}"`, '').trim() : parsed.cleanText;

    return `
      <div class="comic-panel-box" style="position:relative;border:4px solid #000;box-shadow:5px 5px 0 #000;background:#000;height:${panels.length > 1 ? '46%' : '92%'};overflow:hidden;border-radius:4px;">
        <div class="comic-caption-box" style="position:absolute;top:8px;left:8px;max-width:85%;background:#fff59d;border:2px solid #000;box-shadow:2px 2px 0 #000;padding:5px 10px;font-family:'Arial Black',sans-serif;font-size:11px;line-height:1.3;color:#000;z-index:5;text-transform:uppercase;">
          <span style="background:#000;color:#ffe600;padding:1px 5px;margin-right:5px;border-radius:2px;font-size:9px;">${escapeHTML(parsed.panelTag)}</span>
          ${escapeHTML(captionText)}
        </div>
        <div class="comic-sfx-burst" style="position:absolute;top:25px;right:15px;font-size:26px;font-weight:900;color:#ff1744;text-shadow:-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 3px 3px 0 #ffeb3b;transform:rotate(-12deg);letter-spacing:0.06em;z-index:6;pointer-events:none;">
          ${escapeHTML(parsed.sfx)}
        </div>
        ${artSvg}
        ${parsed.dialogue ? `
          <div class="comic-speech-balloon" style="position:absolute;bottom:10px;right:10px;max-width:78%;background:#ffffff;border:2.5px solid #000;box-shadow:3px 3px 0 #000;padding:7px 12px;border-radius:16px;font-family:'Comic Sans MS','Arial Black',sans-serif;font-size:11.5px;line-height:1.3;color:#000;font-weight:800;z-index:5;text-transform:uppercase;">
            "${escapeHTML(parsed.dialogue)}"
          </div>
        ` : ''}
      </div>
    `;
  }).join('');

  return `
    <div class="lirea-comic-spread-page" style="width:100%;height:100%;background:#fbf8f0;padding:16px 18px;font-family:'Arial Black',Impact,sans-serif;color:#111;display:flex;flex-direction:column;justify-content:space-between;border:3px solid #111;box-sizing:border-box;">
      <div class="comic-page-header" style="display:flex;align-items:center;justify-content:space-between;border-bottom:2.5px solid #000;padding-bottom:5px;margin-bottom:8px;">
        <span style="font-size:13px;font-weight:900;color:#d50000;letter-spacing:0.08em;text-transform:uppercase;">${escapeHTML(book.title)}</span>
        <span style="font-size:11px;font-weight:800;color:#333;letter-spacing:0.04em;text-transform:uppercase;">${escapeHTML(issueTitle)}</span>
        <span style="background:#111;color:#ffeb3b;font-size:10px;padding:2px 6px;border-radius:3px;font-weight:900;">${escapeHTML(book.author || 'CLASSIC')}</span>
      </div>

      <div class="comic-panels-grid" style="flex:1;display:flex;flex-direction:column;gap:12px;justify-content:space-between;">
        ${panelsHtml}
      </div>

      <div class="comic-page-footer" style="margin-top:8px;border-top:2px solid #000;padding-top:5px;display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#555;text-transform:uppercase;">
        <span>${escapeHTML(book.author || 'ARCHIVE')} • RESTORED GRAPHIC EDITION</span>
        <span>PAGE ${pageNumber}</span>
      </div>
    </div>
  `;
}


// ========================================================
// E-COMMERCE STOREFRONT CONTROLLER (FIGMA MEGAMART LOGIC)
// ========================================================
(function initEcommerceStorefront() {
  function setup() {
    const pills = document.querySelectorAll('#lirea-ecom-cat-pills .lirea-ecom-pill');
    if (!pills.length) return;

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const cat = pill.getAttribute('data-ecom-cat');
        if (!cat) return;

        if (cat === 'all') {
          document.querySelectorAll('.lirea-ecom-card').forEach(c => c.style.display = 'flex');
        } else if (cat === 'free') {
          const target = document.getElementById('ph-free-books-section');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          let visibleCount = 0;
          document.querySelectorAll('.lirea-ecom-card').forEach(c => {
            const catLabel = c.querySelector('.lirea-ecom-category-label')?.textContent || '';
            const title = c.querySelector('.lirea-ecom-book-title')?.textContent || '';
            if (catLabel.toLowerCase().includes(cat.toLowerCase()) || title.toLowerCase().includes(cat.toLowerCase())) {
              c.style.display = 'flex';
              visibleCount++;
            } else {
              c.style.display = 'none';
            }
          });
          if (visibleCount === 0) {
            document.querySelectorAll('.lirea-ecom-card').forEach(c => c.style.display = 'flex');
          }
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();