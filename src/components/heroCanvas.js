/**
 * Liréa Books — High-DPI Hero HTML5 Canvas Engine
 * Renders the character + tablet artwork with:
 * 1. Seamless feather/masking of right-side baked text & search bar using matching canvas tone (#F2F4F7 / #eaedf2)
 * 2. 60fps idle floating/breathing animation
 * 3. Golden shimmer wave sweeping across the highlighted tablet passage
 */

export function initHeroCanvas() {
  const canvas = document.getElementById('lirea-hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = new Image();
  img.src = 'assets/hero-character-chapter-one.jpg';

  let animationFrameId = null;
  let isImageLoaded = false;
  let dpr = window.devicePixelRatio || 1;

  // Source image dimensions
  const SRC_W = 1024;
  const SRC_H = 604;

  // Highlighted passage coordinates in source image
  const HL_X = 359;
  const HL_Y = 435;
  const HL_W = 203;
  const HL_H = 29;

  // Offscreen canvas for pre-cleared character + tablet
  let offscreenCanvas = null;
  let offscreenCtx = null;

  function prepareOffscreen() {
    offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = SRC_W;
    offscreenCanvas.height = SRC_H;
    offscreenCtx = offscreenCanvas.getContext('2d');

    // 1. Draw source image
    offscreenCtx.drawImage(img, 0, 0, SRC_W, SRC_H);

    // 2. Sample local background tone from top-right corner
    const bgPixel = offscreenCtx.getImageData(800, 80, 1, 1).data;
    const bgR = bgPixel[0] || 234;
    const bgG = bgPixel[1] || 237;
    const bgB = bgPixel[2] || 242;
    const solidBg = `rgb(${bgR}, ${bgG}, ${bgB})`;

    // 3. Mask out the baked-in text above tablet & right hand
    // Area A: Above y=408, from x=470 to end
    const gradTop = offscreenCtx.createLinearGradient(450, 0, 500, 0);
    gradTop.addColorStop(0, `rgba(${bgR}, ${bgG}, ${bgB}, 0)`);
    gradTop.addColorStop(0.6, `rgba(${bgR}, ${bgG}, ${bgB}, 0.85)`);
    gradTop.addColorStop(1, solidBg);
    offscreenCtx.fillStyle = gradTop;
    offscreenCtx.fillRect(450, 0, 50, 410);

    offscreenCtx.fillStyle = solidBg;
    offscreenCtx.fillRect(500, 0, SRC_W - 500, 410);

    // Area B: To the right of the hand holding the tablet (x > 635, y=408 to end)
    const gradSide = offscreenCtx.createLinearGradient(625, 0, 645, 0);
    gradSide.addColorStop(0, `rgba(${bgR}, ${bgG}, ${bgB}, 0)`);
    gradSide.addColorStop(0.7, `rgba(${bgR}, ${bgG}, ${bgB}, 0.9)`);
    gradSide.addColorStop(1, solidBg);
    offscreenCtx.fillStyle = gradSide;
    offscreenCtx.fillRect(625, 380, 25, SRC_H - 380);

    offscreenCtx.fillStyle = solidBg;
    offscreenCtx.fillRect(645, 380, SRC_W - 645, SRC_H - 380);
  }

  function resizeCanvas() {
    dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;

    if (w === 0 || h === 0) return;

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
  }

  img.onload = () => {
    isImageLoaded = true;
    prepareOffscreen();
    resizeCanvas();
    startAnimation();
  };

  window.addEventListener('resize', () => {
    if (isImageLoaded) {
      resizeCanvas();
    }
  });

  function drawRoundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  function render(timestamp) {
    if (!isImageLoaded || !offscreenCanvas) {
      animationFrameId = requestAnimationFrame(render);
      return;
    }

    const cW = canvas.width;
    const cH = canvas.height;

    // Clear main canvas
    ctx.clearRect(0, 0, cW, cH);

    // Calculate scale to fit left column naturally
    // We anchor to bottom-left:
    const scale = Math.min(cW / SRC_W, cH / SRC_H);
    const drawW = SRC_W * scale;
    const drawH = SRC_H * scale;
    const drawX = 0;
    const drawY = cH - drawH; // bottom-aligned

    // 60fps Idle Floating & Breathing Motion
    const time = timestamp || performance.now();
    const floatY = Math.sin(time * 0.0016) * (4.5 * dpr);
    const floatRot = Math.sin(time * 0.0011) * 0.0035; // gentle tilt (~0.2deg)

    ctx.save();

    // Pivot around bottom-center of the character
    const pivotX = drawX + drawW * 0.42;
    const pivotY = drawY + drawH * 0.95;

    ctx.translate(pivotX, pivotY + floatY);
    ctx.rotate(floatRot);
    ctx.translate(-pivotX, -pivotY);

    // Draw masked character + tablet from offscreen canvas
    ctx.drawImage(offscreenCanvas, 0, 0, SRC_W, SRC_H, drawX, drawY, drawW, drawH);

    // ========================================================
    // GOLDEN SHIMMER SWEEP OVER HIGHLIGHTED PASSAGE
    // "For the first time in years, he felt the quiet hope of a new morning..."
    // ========================================================
    const sweepCycle = 3200; // repeat every 3.2s
    const activeDuration = 1350; // sweep takes 1.35s
    const cycleTime = time % sweepCycle;

    if (cycleTime < activeDuration) {
      const progress = cycleTime / activeDuration;

      // Map highlight coordinates to canvas space
      const hlX = drawX + HL_X * scale;
      const hlY = drawY + HL_Y * scale;
      const hlW = HL_W * scale;
      const hlH = HL_H * scale;

      ctx.save();
      // Clip strictly to the highlight strip
      drawRoundedRect(ctx, hlX, hlY, hlW, hlH, 4 * scale);
      ctx.clip();

      // Shimmer sweep beam
      const beamCenter = hlX - 30 * scale + progress * (hlW + 60 * scale);
      const beamWidth = 45 * scale;

      const shimmerGrad = ctx.createLinearGradient(
        beamCenter - beamWidth,
        hlY,
        beamCenter + beamWidth,
        hlY + hlH
      );
      shimmerGrad.addColorStop(0, 'rgba(255, 235, 140, 0)');
      shimmerGrad.addColorStop(0.25, 'rgba(255, 230, 110, 0.35)');
      shimmerGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
      shimmerGrad.addColorStop(0.75, 'rgba(255, 215, 50, 0.45)');
      shimmerGrad.addColorStop(1, 'rgba(255, 235, 140, 0)');

      ctx.fillStyle = shimmerGrad;
      ctx.globalCompositeOperation = 'screen';
      ctx.fillRect(hlX, hlY, hlW, hlH);

      // Subtle edge sparkle
      ctx.strokeStyle = 'rgba(255, 245, 190, 0.4)';
      ctx.lineWidth = 1 * scale;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();

    animationFrameId = requestAnimationFrame(render);
  }

  function startAnimation() {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    animationFrameId = requestAnimationFrame(render);
  }
}
