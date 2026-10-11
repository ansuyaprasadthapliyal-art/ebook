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

export function applyReaderSettingsToDOM(settings, modalEl) {
  if (!modalEl) modalEl = document.getElementById('reader-modal');
  if (!modalEl) return;

  const themeKey = normalizeReaderTheme(settings.theme || settings.paperStock || 'sepia');
  const theme = CORE_THEMES[themeKey] || CORE_THEMES.sepia;

  modalEl.style.setProperty('--reader-bg', theme.bg);
  modalEl.style.setProperty('--reader-text', theme.text);
  modalEl.style.setProperty('--reader-muted', theme.muted);
  modalEl.style.setProperty('--reader-link', theme.link);
  modalEl.style.setProperty('--reader-border', theme.border);
  modalEl.dataset.paperStock = themeKey;

  const fontSize = settings.fontSize || 18;
  const lineHeight = settings.lineHeight || 1.6;
  const fontFamily = settings.fontFamily || "'Literata', Georgia, serif";
  const textAlign = settings.textAlign || 'justify';

  modalEl.style.setProperty('--reader-font-size', `${fontSize}px`);
  modalEl.style.setProperty('--reader-line-height', String(lineHeight));
  modalEl.style.setProperty('--reader-font', fontFamily);
  modalEl.style.setProperty('--reader-align', textAlign);

  // Apply margins
  const marginMode = settings.marginMode || 'comfortable';
  const marginPadding = marginMode === 'compact' ? '14px 20px' : (marginMode === 'wide' ? '28px 48px' : '20px 28px');
  modalEl.style.setProperty('--reader-page-padding', marginPadding);
}
