/**
 * Multi-Device Opening Video Controller & Intro Transitions
 * Supports 16:9 widescreen, 9:16 mobile, audio unlock, and seamless skip.
 */
import { VIDEO_CONFIG, AUDIO_UNLOCK_EVENTS } from '../constants.js';
import { state } from '../state.js';
import { syncBrowserViewportSize } from './viewport.js';
import { playSanctuaryRevealSound } from './soundscapes.js';
import { maybeShowGoogleAuthAfterIntro } from '../auth/google.js';

export function getDeviceCategory() {
  const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '';
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const w = vv ? vv.width : (typeof window !== 'undefined' ? window.innerWidth : 1024);
  const h = vv ? vv.height : (typeof window !== 'undefined' ? window.innerHeight : 768);
  const shortSide = Math.min(w, h);
  const aspect = w / Math.max(h, 1);

  const isTabletUA = /iPad|Android(?!.*Mobile)|Tablet|PlayBook|Silk/i.test(ua) ||
    (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && shortSide >= 600);
  const isUnfoldedFoldable = (shortSide >= 560 && aspect >= 0.76) || w >= 680;

  if (isTabletUA || isUnfoldedFoldable) {
    return 'laptop';
  }
  if (w < 680 || shortSide <= 540) {
    return 'mobile';
  }
  return 'laptop';
}

export function selectOpeningVideo(category) {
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
  } catch (e) {}

  return selectedVideo;
}

export function removeAudioUnlockListeners() {
  if (!state.unlockAudioHandler || typeof window === 'undefined') return;
  AUDIO_UNLOCK_EVENTS.forEach(evt => {
    window.removeEventListener(evt, state.unlockAudioHandler, true);
  });
  state.unlockAudioHandler = null;
}

export function attachAudioUnlockOnFirstInteraction() {
  removeAudioUnlockListeners();
  const introVideo = document.getElementById('intro-video');
  const unmuteBadge = document.getElementById('intro-unmute-badge');
  if (unmuteBadge && introVideo && introVideo.muted) {
    unmuteBadge.style.display = 'flex';
  }
  state.unlockAudioHandler = (e) => {
    const skipBtn = document.getElementById('intro-skip-corner-btn');
    if (e && e.target && skipBtn && (e.target === skipBtn || skipBtn.contains(e.target))) {
      return;
    }
    removeAudioUnlockListeners();
    if (!introVideo || !state.isIntroActive) {
      return;
    }
    introVideo.defaultMuted = false;
    introVideo.muted = false;
    introVideo.volume = 1.0;
    if (unmuteBadge) {
      unmuteBadge.classList.add('active-sound');
      unmuteBadge.innerHTML = '<span class="unmute-icon">🔊</span><span class="unmute-text">Sound Active</span>';
      setTimeout(() => {
        unmuteBadge.style.opacity = '0';
        setTimeout(() => { unmuteBadge.style.display = 'none'; }, 400);
      }, 1500);
    }
    const p = introVideo.play();
    if (p !== undefined) {
      p.catch(() => {
        introVideo.muted = true;
      });
    }
  };

  AUDIO_UNLOCK_EVENTS.forEach(evt => {
    window.addEventListener(evt, state.unlockAudioHandler, { capture: true, passive: true, once: true });
  });
}

export function loadAndPlayVideo(videoUrl) {
  const introVideo = document.getElementById('intro-video');
  if (!introVideo || !videoUrl) {
    finishIntro(true);
    return;
  }

  introVideo.pause();
  introVideo.src = videoUrl;
  introVideo.playsInline = true;
  introVideo.defaultMuted = false;
  introVideo.muted = false;
  introVideo.volume = 1.0;
  introVideo.removeAttribute('muted');
  introVideo.load();

  const playPromise = introVideo.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => removeAudioUnlockListeners())
      .catch(() => {
        introVideo.muted = true;
        attachAudioUnlockOnFirstInteraction();
        const mutedPromise = introVideo.play();
        if (mutedPromise !== undefined) {
          mutedPromise.catch(() => {
            finishIntro(true);
          });
        }
      });
  }
}

export function finishIntro(instant = false) {
  if (!state.isIntroActive) return;
  state.isIntroActive = false;
  removeAudioUnlockListeners();

  const introContainer = document.getElementById('intro-container');
  const introVideo = document.getElementById('intro-video');
  const mainSite = document.getElementById('main-site');

  if (instant) {
    if (introContainer) introContainer.style.display = 'none';
    if (mainSite) mainSite.classList.add('active');
    maybeShowGoogleAuthAfterIntro();
    return;
  }

  if (introContainer) introContainer.classList.add('fade-out');
  if (mainSite) mainSite.classList.add('active');
  playSanctuaryRevealSound();
  maybeShowGoogleAuthAfterIntro();

  setTimeout(() => {
    if (introContainer) introContainer.style.display = 'none';
    if (introVideo) introVideo.pause();
  }, 600);
}

// Ensure window.finishIntro is globally accessible for inline handlers and deferred scripts
if (typeof window !== 'undefined') {
  window.finishIntro = finishIntro;
  if (window.__pendingFinishIntro) {
    finishIntro(false);
  }
}

export function initVideoPlayer() {
  syncBrowserViewportSize();

  const introVideo = document.getElementById('intro-video');
  if (!introVideo) {
    finishIntro(true);
    return;
  }

  state.activeDeviceCategory = getDeviceCategory();

  // If the inline bootstrapper already started the video, keep playing
  if (window.__lireaIntroBootstrapped && introVideo.getAttribute('src')) {
    if (introVideo.ended) {
      finishIntro(false);
      return;
    }
    if (introVideo.muted) {
      attachAudioUnlockOnFirstInteraction();
    }
  } else {
    const selectedVideo = selectOpeningVideo(state.activeDeviceCategory);
    if (!selectedVideo) {
      finishIntro(true);
      return;
    }
    loadAndPlayVideo(selectedVideo);
  }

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

  // Safety fallback watchdog (25s)
  setTimeout(() => {
    if (state.isIntroActive && (!introVideo.currentTime || introVideo.paused)) {
      finishIntro(false);
    }
  }, 25000);
}
