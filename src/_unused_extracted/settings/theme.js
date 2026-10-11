/**
 * Website and Reader Themes Engine for Liréa Books
 * Manages website application themes, paper stock palettes, and daylight/nightlight ambiance.
 */
import { THEME_EFFECTS_CATALOG, READER_THEME_PALETTES, STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { saveJSON } from '../storage/local.js';

export function applyWebsiteTheme(newTheme = null) {
  if (newTheme) {
    state.websiteTheme = newTheme;
    try {
      localStorage.setItem(STORAGE_KEYS.websiteTheme, newTheme);
    } catch (e) {}
  }
  const validTheme = THEME_EFFECTS_CATALOG.some(t => t.id === state.websiteTheme)
    ? state.websiteTheme
    : 'eyecare';
  state.websiteTheme = validTheme;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-app-theme', validTheme);
    const theme = THEME_EFFECTS_CATALOG.find(t => t.id === validTheme) || THEME_EFFECTS_CATALOG[0];
    const activeSwatch = document.getElementById('active-theme-swatch');
    const activeName = document.getElementById('active-theme-name');
    if (activeSwatch) activeSwatch.style.background = theme.swatch;
    if (activeName) activeName.textContent = theme.name;
  }
}

export function getPaletteForTheme(themeId) {
  return READER_THEME_PALETTES[themeId] || READER_THEME_PALETTES.eyecare;
}
