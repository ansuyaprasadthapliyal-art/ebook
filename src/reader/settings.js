/**
 * Reader settings & display options manager for Liréa Reader.
 * Consolidates themes to 6 core WCAG AA compliant palettes and supports optional 3D curl physics.
 */

import { CORE_THEMES, normalizeReaderTheme } from './types.js';

export function getEffectiveAnimationMode(preferredAnimationOrSettings, isTwoPage) {
  // If user prefers reduced motion, always return 'none'
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'none';
  }

  let mode = typeof preferredAnimationOrSettings === 'object'
    ? (preferredAnimationOrSettings?.animationMode || 'slide')
    : (preferredAnimationOrSettings || 'slide');

  if (typeof preferredAnimationOrSettings === 'object' && preferredAnimationOrSettings?.physics === 'off') {
    return 'none';
  }

  // 3D Page curl is strictly desktop/tablet spread only (off by default on phones)
  if ((mode === 'curl' || (typeof preferredAnimationOrSettings === 'object' && preferredAnimationOrSettings?.physics === 'on' && mode === 'curl')) && isTwoPage) {
    return 'curl';
  }

  if (!isTwoPage && mode === 'curl') {
    return 'slide';
  }

  // Default is fast slide/fade
  return mode;
}

export function resolveReaderThemePalette(rawTheme) {
  const key = String(rawTheme || 'sepia').toLowerCase().trim();
  if (CORE_THEMES[key]) return { key, ...CORE_THEMES[key] };
  const legacyPalettes = (typeof window !== 'undefined' && window.__lireaReaderPalettes) || null;
  if (legacyPalettes && legacyPalettes[key]) {
    const p = legacyPalettes[key];
    return {
      key,
      bg: p.paper,
      text: p.ink,
      secondary: p.secondary || p.ink,
      muted: p.muted,
      link: p.accent,
      border: 'rgba(128, 128, 128, 0.22)'
    };
  }
  const normKey = normalizeReaderTheme(key);
  const c = CORE_THEMES[normKey] || CORE_THEMES.sepia;
  return { key: normKey, ...c, secondary: c.text };
}

export function applyReaderSettingsToDOM(settings, modalEl) {
  if (!modalEl) modalEl = document.getElementById('reader-modal');
  if (!modalEl) return;

  const rawTheme = settings.theme || settings.paperStock || 'sepia';
  const theme = resolveReaderThemePalette(rawTheme);

  const applyVars = (el) => {
    if (!el) return;
    el.setAttribute('data-theme', rawTheme);
    el.setAttribute('data-paper-stock', rawTheme);
    el.style.setProperty('--reader-bg', theme.bg);
    el.style.setProperty('--reader-text', theme.text);
    el.style.setProperty('--reader-muted', theme.muted);
    el.style.setProperty('--reader-link', theme.link);
    el.style.setProperty('--reader-border', theme.border);
    el.style.setProperty('--book-paper', theme.bg);
    el.style.setProperty('--book-paper-verso', theme.bg);
    el.style.setProperty('--book-ink', theme.text);
    el.style.setProperty('--book-ink-secondary', theme.secondary || theme.text);
    el.style.setProperty('--book-ink-muted', theme.muted);
    el.style.setProperty('--paper-bg', theme.bg);
    el.style.setProperty('--paper-ink', theme.text);
    el.style.setProperty('--paper-accent', theme.link);
  };

  applyVars(modalEl);
  applyVars(document.getElementById('reader-book-spread'));
  const leftSheet = document.getElementById('reader-page-left');
  const rightSheet = document.getElementById('reader-page-right');
  if (leftSheet) {
    applyVars(leftSheet);
    leftSheet.style.backgroundColor = theme.bg;
    leftSheet.style.color = theme.text;
  }
  if (rightSheet) {
    applyVars(rightSheet);
    rightSheet.style.backgroundColor = theme.bg;
    rightSheet.style.color = theme.text;
  }

  const fontMap = {
    bookerly: "'Bookerly', Georgia, 'Times New Roman', serif",
    ember: "'Amazon Ember', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
    baskerville: "'Baskerville', 'Libre Baskerville', Georgia, serif",
    palatino: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif",
    serif: "'Bookerly', 'Lora', Georgia, var(--font-serif)",
    original: "'Bookerly', 'Lora', Georgia, var(--font-serif)",
    literata: "'Literata', Georgia, serif",
    merriweather: "'Merriweather', Georgia, serif",
    display: 'var(--font-display)',
    sans: "'Amazon Ember', 'Roboto', var(--font-sans)",
    mono: "'Courier Prime', 'Space Grotesk', monospace"
  };
  const fontSize = Number(settings.fontSize || settings.size) || 18;
  const lineHeight = Number(settings.lineHeight || settings.line) || 1.6;
  const fontFamily = settings.fontFamily || fontMap[settings.font] || fontMap.bookerly;
  const textAlign = settings.textAlign || 'justify';
  const viewMode = settings.viewMode || 'flowing';

  modalEl.setAttribute('data-view-mode', viewMode);
  const spreadEl = document.getElementById('reader-book-spread');
  if (spreadEl) spreadEl.setAttribute('data-view-mode', viewMode);

  modalEl.style.setProperty('--reader-font-size', `${fontSize}px`);
  modalEl.style.setProperty('--reader-line-height', String(lineHeight));
  modalEl.style.setProperty('--reader-font', fontFamily);
  modalEl.style.setProperty('--reader-align', textAlign);

  // Brightness (60% - 115%)
  const brightnessVal = Math.max(60, Math.min(115, Number(settings.brightness) || 100));
  const brightnessRatio = (brightnessVal / 100).toFixed(2);
  modalEl.style.setProperty('--reader-brightness', brightnessRatio);
  if (spreadEl) spreadEl.style.setProperty('--reader-brightness', brightnessRatio);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.style.setProperty('--reader-brightness', brightnessRatio);
  }

  // Zoom Scale (80% - 150%)
  const zoomScale = Math.max(0.8, Math.min(1.5, Number(settings.zoomScale) || 1));
  modalEl.style.setProperty('--book-zoom-scale', String(zoomScale));
  if (spreadEl) spreadEl.style.setProperty('--book-zoom-scale', String(zoomScale));
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.style.setProperty('--book-zoom-scale', String(zoomScale));
  }

  // Explicit Night Light ('off' | 'auto' | 'on')
  const nlMode = ['off', 'auto', 'on'].includes(settings.nightLight) ? settings.nightLight : 'off';
  const now = new Date();
  const curHr = now.getHours();
  const curMin = now.getMinutes();
  const isEvening = (curHr > 18 || (curHr === 18 && curMin >= 30) || curHr < 6);
  const effectiveNightLight = nlMode === 'on' ? true : (nlMode === 'auto' ? isEvening : false);
  modalEl.classList.toggle('night-light-on', effectiveNightLight);
  modalEl.setAttribute('data-night-light', effectiveNightLight ? 'on' : 'off');
  modalEl.setAttribute('data-night-light-mode', nlMode);

  // Apply margins
  const marginMode = settings.marginMode || 'comfortable';
  const marginPadding = marginMode === 'compact' ? '14px 20px' : (marginMode === 'wide' ? '28px 48px' : '20px 28px');
  modalEl.style.setProperty('--reader-page-padding', marginPadding);
}

