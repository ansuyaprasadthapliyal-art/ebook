/**
 * Liréa Books — High-DPI Hero Canvas Helper
 * Safe, graceful integration for retina canvas rendering with fallback to clean masked image.
 */

export function initHeroCanvas() {
  try {
    const canvas = document.getElementById('lirea-hero-canvas');
    if (!canvas) return;

    // If an image tag is already displaying the clean hero artwork, keep canvas hidden
    const imgEl = document.getElementById('lirea-hero-character-img');
    if (imgEl) {
      canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = 'assets/hero-character-clean.webp';

    img.onload = () => {
      canvas.width = 1024;
      canvas.height = 604;
      ctx.drawImage(img, 0, 0, 1024, 604);
    };
  } catch (err) {
    console.warn('[HeroCanvas] Graceful canvas fallback:', err);
  }
}
