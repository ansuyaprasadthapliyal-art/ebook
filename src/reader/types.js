/**
 * Core constants, theme palettes, and schema definitions for Liréa Reader.
 */

export const READER_WPM = 230;

export const STORAGE_KEYS_V2 = {
  readingPosition: 'lirea_reading_position_v2'
};

/**
 * 6 Core Reader Themes with WCAG AA verified color palettes.
 * Website themes remain untouched; these apply exclusively to the reader modal.
 */
export const CORE_THEMES = {
  white: {
    id: 'white',
    name: 'White',
    bg: '#FFFFFF',
    text: '#1A1A1A',
    muted: '#595959',
    link: '#0D5CAD',
    border: '#E2E8F0',
    selectionBg: 'rgba(59, 130, 246, 0.28)',
    selectionText: '#1A1A1A',
    buttonBg: '#9C2B34',
    buttonText: '#FFFFFF',
    isDark: false,
    highlights: {
      gold: { bg: 'rgba(254, 240, 138, 0.58)', text: '#1A1A1A' },
      yellow: { bg: 'rgba(254, 240, 138, 0.58)', text: '#1A1A1A' },
      rose: { bg: 'rgba(254, 205, 211, 0.58)', text: '#1A1A1A' },
      coral: { bg: 'rgba(254, 205, 211, 0.58)', text: '#1A1A1A' },
      sage: { bg: 'rgba(187, 247, 208, 0.58)', text: '#1A1A1A' },
      mint: { bg: 'rgba(187, 247, 208, 0.58)', text: '#1A1A1A' },
      cyan: { bg: 'rgba(186, 230, 253, 0.58)', text: '#1A1A1A' },
      blue: { bg: 'rgba(186, 230, 253, 0.58)', text: '#1A1A1A' }
    }
  },
  sepia: {
    id: 'sepia',
    name: 'Sepia',
    bg: '#F8F1E3',
    text: '#382A1D',
    muted: '#6E5D4F',
    link: '#8B4513',
    border: '#E8DCC8',
    selectionBg: 'rgba(180, 130, 70, 0.28)',
    selectionText: '#382A1D',
    buttonBg: '#8A252D',
    buttonText: '#FFFFFF',
    isDark: false,
    highlights: {
      gold: { bg: 'rgba(254, 240, 138, 0.58)', text: '#382A1D' },
      yellow: { bg: 'rgba(254, 240, 138, 0.58)', text: '#382A1D' },
      rose: { bg: 'rgba(254, 205, 211, 0.58)', text: '#382A1D' },
      coral: { bg: 'rgba(254, 205, 211, 0.58)', text: '#382A1D' },
      sage: { bg: 'rgba(187, 247, 208, 0.58)', text: '#382A1D' },
      mint: { bg: 'rgba(187, 247, 208, 0.58)', text: '#382A1D' },
      cyan: { bg: 'rgba(186, 230, 253, 0.58)', text: '#382A1D' },
      blue: { bg: 'rgba(186, 230, 253, 0.58)', text: '#382A1D' }
    }
  },
  grey: {
    id: 'grey',
    name: 'Grey',
    bg: '#E6E6E6',
    text: '#202020',
    muted: '#5C5C5C',
    link: '#1A5A96',
    border: '#CCCCCC',
    selectionBg: 'rgba(70, 100, 140, 0.28)',
    selectionText: '#202020',
    buttonBg: '#85242C',
    buttonText: '#FFFFFF',
    isDark: false,
    highlights: {
      gold: { bg: 'rgba(254, 240, 138, 0.58)', text: '#202020' },
      yellow: { bg: 'rgba(254, 240, 138, 0.58)', text: '#202020' },
      rose: { bg: 'rgba(254, 205, 211, 0.58)', text: '#202020' },
      coral: { bg: 'rgba(254, 205, 211, 0.58)', text: '#202020' },
      sage: { bg: 'rgba(187, 247, 208, 0.58)', text: '#202020' },
      mint: { bg: 'rgba(187, 247, 208, 0.58)', text: '#202020' },
      cyan: { bg: 'rgba(186, 230, 253, 0.58)', text: '#202020' },
      blue: { bg: 'rgba(186, 230, 253, 0.58)', text: '#202020' }
    }
  },
  dark: {
    id: 'dark',
    name: 'Dark',
    bg: '#1F2428',
    text: '#E1E4E8',
    muted: '#9DA5B4',
    link: '#79B8FF',
    border: '#2F363D',
    selectionBg: 'rgba(56, 139, 253, 0.38)',
    selectionText: '#FFFFFF',
    buttonBg: '#D1434F',
    buttonText: '#FFFFFF',
    isDark: true,
    highlights: {
      gold: { bg: 'rgba(250, 204, 21, 0.25)', text: '#FEF08A' },
      yellow: { bg: 'rgba(250, 204, 21, 0.25)', text: '#FEF08A' },
      rose: { bg: 'rgba(244, 63, 94, 0.25)', text: '#FECDD3' },
      coral: { bg: 'rgba(244, 63, 94, 0.25)', text: '#FECDD3' },
      sage: { bg: 'rgba(34, 197, 94, 0.25)', text: '#BBF7D0' },
      mint: { bg: 'rgba(34, 197, 94, 0.25)', text: '#BBF7D0' },
      cyan: { bg: 'rgba(14, 165, 233, 0.25)', text: '#BAE6FD' },
      blue: { bg: 'rgba(14, 165, 233, 0.25)', text: '#BAE6FD' }
    }
  },
  black: {
    id: 'black',
    name: 'Black',
    bg: '#000000',
    text: '#D4D4D4',
    muted: '#8C8C8C',
    link: '#6CB6FF',
    border: '#222222',
    selectionBg: 'rgba(56, 139, 253, 0.45)',
    selectionText: '#FFFFFF',
    buttonBg: '#D1434F',
    buttonText: '#FFFFFF',
    isDark: true,
    highlights: {
      gold: { bg: 'rgba(250, 204, 21, 0.25)', text: '#FEF08A' },
      yellow: { bg: 'rgba(250, 204, 21, 0.25)', text: '#FEF08A' },
      rose: { bg: 'rgba(244, 63, 94, 0.25)', text: '#FECDD3' },
      coral: { bg: 'rgba(244, 63, 94, 0.25)', text: '#FECDD3' },
      sage: { bg: 'rgba(34, 197, 94, 0.25)', text: '#BBF7D0' },
      mint: { bg: 'rgba(34, 197, 94, 0.25)', text: '#BBF7D0' },
      cyan: { bg: 'rgba(14, 165, 233, 0.25)', text: '#BAE6FD' },
      blue: { bg: 'rgba(14, 165, 233, 0.25)', text: '#BAE6FD' }
    }
  },
  green: {
    id: 'green',
    name: 'Green',
    bg: '#E2ECE1',
    text: '#1A331C',
    muted: '#4D6B4E',
    link: '#156526',
    border: '#CDDCCD',
    selectionBg: 'rgba(50, 150, 80, 0.28)',
    selectionText: '#1A331C',
    buttonBg: '#8A252D',
    buttonText: '#FFFFFF',
    isDark: false,
    highlights: {
      gold: { bg: 'rgba(254, 240, 138, 0.58)', text: '#1A331C' },
      yellow: { bg: 'rgba(254, 240, 138, 0.58)', text: '#1A331C' },
      rose: { bg: 'rgba(254, 205, 211, 0.58)', text: '#1A331C' },
      coral: { bg: 'rgba(254, 205, 211, 0.58)', text: '#1A331C' },
      sage: { bg: 'rgba(187, 247, 208, 0.58)', text: '#1A331C' },
      mint: { bg: 'rgba(187, 247, 208, 0.58)', text: '#1A331C' },
      cyan: { bg: 'rgba(186, 230, 253, 0.58)', text: '#1A331C' },
      blue: { bg: 'rgba(186, 230, 253, 0.58)', text: '#1A331C' }
    }
  }
};

/**
 * Migration table that maps any of the ~24 legacy reader themes to one of the 6 core themes.
 */
export const THEME_MIGRATION_MAP = {
  // Sepia spectrum
  ivoire: 'sepia',
  creme: 'sepia',
  sepia: 'sepia',
  dune: 'sepia',
  sand: 'sepia',
  parchment: 'sepia',

  // White spectrum
  day: 'white',
  white: 'white',
  pure: 'white',
  light: 'white',

  // Grey spectrum
  lin: 'grey',
  grey: 'grey',
  gray: 'grey',
  aurora: 'grey',
  mist: 'grey',
  silver: 'grey',

  // Dark spectrum
  night: 'dark',
  nuit: 'dark',
  dark: 'dark',
  slate: 'dark',
  navy: 'dark',
  forest: 'dark',

  // Black spectrum
  black: 'black',
  midnight: 'black',
  oled: 'black',
  obsidian: 'black',

  // Green spectrum
  sage: 'green',
  mint: 'green',
  matcha: 'green',
  green: 'green',
  nature: 'green'
};

export function normalizeReaderTheme(themeKey) {
  if (!themeKey) return 'sepia';
  const clean = String(themeKey).toLowerCase().trim();
  if (CORE_THEMES[clean]) return clean;
  return THEME_MIGRATION_MAP[clean] || 'sepia';
}
