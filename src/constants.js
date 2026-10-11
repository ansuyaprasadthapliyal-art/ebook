/**
 * Application Constants for Liréa Books
 * Storage keys, video configurations, theme palettes, and UI catalogs.
 */

export const STORAGE_KEYS = {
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
  websiteTheme: 'lirea_website_theme_v1'
};

export const LANDSCAPE_POOL = [
  'videos/laptop/scene-1-lotus.mp4?v=2',      // 1. Red Lotus Blooms Into Logo
  'videos/laptop/scene-2-gold-dust.mp4?v=2',  // 2. Gold Dust Forming Red Wax
  'videos/laptop/scene-3-silk.mp4?v=2',       // 3. Silk Forms Red Wax Seal
  'videos/laptop/scene-4-light.mp4?v=2',      // 4. Light Splitting Into Wax Seal
  'videos/laptop/scene-5-wax-reveal.mp4?v=2'  // 5. Wax Seal Brand Reveal
];

export const VIDEO_CONFIG = {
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

export const AUDIO_UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'];

export const THEME_EFFECTS_CATALOG = [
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

export const READER_THEME_PALETTES = {
  eyecare:     { paper: '#d9e7da', ink: '#112516', secondary: '#2b4c34', muted: '#496950', accent: '#1b6d3e' },
  sage:        { paper: '#d9e7da', ink: '#112516', secondary: '#2b4c34', muted: '#496950', accent: '#1b6d3e' },
  wooden:      { paper: '#f0dec8', ink: '#2d1709', secondary: '#56331b', muted: '#785338', accent: '#a63a17' },
  wood:        { paper: '#f0dec8', ink: '#2d1709', secondary: '#56331b', muted: '#785338', accent: '#a63a17' },
  sepia:       { paper: '#ebddbe', ink: '#291c0e', secondary: '#4d3822', muted: '#73573a', accent: '#8c2d19' },
  creme:       { paper: '#ebddbe', ink: '#291c0e', secondary: '#4d3822', muted: '#73573a', accent: '#8c2d19' },
  light:       { paper: '#ffffff', ink: '#16171a', secondary: '#424652', muted: '#646a78', accent: '#b3261e' },
  day:         { paper: '#ffffff', ink: '#16171a', secondary: '#424652', muted: '#646a78', accent: '#b3261e' },
  dark:        { paper: '#0f1217', ink: '#e3e7f0', secondary: '#b5bed0', muted: '#828c9e', accent: '#6ea8fe' },
  night:       { paper: '#0f1217', ink: '#e3e7f0', secondary: '#b5bed0', muted: '#828c9e', accent: '#6ea8fe' },
  rosewood:    { paper: '#f5dbe1', ink: '#35101a', secondary: '#5e2535', muted: '#7d4452', accent: '#a82442' },
  rose:        { paper: '#f5dbe1', ink: '#35101a', secondary: '#5e2535', muted: '#7d4452', accent: '#a82442' },
  bamboo:      { paper: '#e8dcbc', ink: '#221c10', secondary: '#483d28', muted: '#6e6145', accent: '#6b7029' },
  parchment:   { paper: '#e4cba0', ink: '#2b1708', secondary: '#52341b', muted: '#755233', accent: '#8c3116' },
  leather:     { paper: '#e2c5a2', ink: '#2d1608', secondary: '#54331b', muted: '#754e33', accent: '#993d18' },
  linen:       { paper: '#eae2d0', ink: '#1c1f1e', secondary: '#404543', muted: '#666e69', accent: '#9c3328' },
  lin:         { paper: '#eae2d0', ink: '#1c1f1e', secondary: '#404543', muted: '#666e69', accent: '#9c3328' },
  eink:        { paper: '#edf0ea', ink: '#050505', secondary: '#262926', muted: '#545754', accent: '#111111' },
  matcha:      { paper: '#d8e7c3', ink: '#18270f', secondary: '#334d26', muted: '#4e6b3f', accent: '#3e7025' },
  candlelight: { paper: '#fae2a3', ink: '#331a04', secondary: '#5c3312', muted: '#7d4d23', accent: '#b5540b' },
  amber:       { paper: '#fae2a3', ink: '#331a04', secondary: '#5c3312', muted: '#7d4d23', accent: '#b5540b' },
  nordic:      { paper: '#d3e3f2', ink: '#0b1f33', secondary: '#214366', muted: '#3d6082', accent: '#1967d2' },
  velvet:      { paper: '#1c0e17', ink: '#f9e2ed', secondary: '#d6acc2', muted: '#ab7f96', accent: '#e55383' },
  marble:      { paper: '#eceef5', ink: '#141821', secondary: '#333d4f', muted: '#576478', accent: '#4a5568' },
  sandstone:   { paper: '#ebd1ae', ink: '#331908', secondary: '#59351d', muted: '#7a5135', accent: '#b8471b' },
  lavender:    { paper: '#e1d4f7', ink: '#20103d', secondary: '#42296e', muted: '#624b82', accent: '#7230b8' },
  forest:      { paper: '#cde5d4', ink: '#0c2615', secondary: '#224d30', muted: '#3d694b', accent: '#1e7e43' },
  mint:        { paper: '#cde5d4', ink: '#0c2615', secondary: '#224d30', muted: '#3d694b', accent: '#1e7e43' },
  espresso:    { paper: '#eed7c0', ink: '#2b160b', secondary: '#4f3120', muted: '#73503d', accent: '#783818' },
  copper:      { paper: '#f3d4c0', ink: '#331406', secondary: '#572917', muted: '#7d4934', accent: '#b84118' },
  blueprint:   { paper: '#0a2442', ink: '#e0f0fe', secondary: '#add2f7', muted: '#79a6d2', accent: '#64b5f6' },
  starlight:   { paper: '#0b1028', ink: '#e0e7fc', secondary: '#b0c1f5', muted: '#7d8ec7', accent: '#829fff' },
  cyber:       { paper: '#0d1117', ink: '#00f0ff', secondary: '#8ef5fc', muted: '#4e8c9c', accent: '#00e5ff' },
  pearl:       { paper: '#e1e9f2', ink: '#111c2b', secondary: '#2f435c', muted: '#51657d', accent: '#1a73e8' },
  ivory:       { paper: '#fcf2d9', ink: '#251c10', secondary: '#4a3c28', muted: '#6e5c46', accent: '#8a4f1d' },
  butter:      { paper: '#faefc4', ink: '#281d08', secondary: '#4d3c1c', muted: '#735d33', accent: '#9e6b12' },
  pistachio:   { paper: '#d6e6c8', ink: '#13230e', secondary: '#2f4724', muted: '#49633e', accent: '#3b7a22' },
  chamomile:   { paper: '#f8ecc5', ink: '#261d09', secondary: '#4a3b1d', muted: '#705b35', accent: '#8c6214' },
  cloud:       { paper: '#dbe8f5', ink: '#0e1e30', secondary: '#244161', muted: '#446080', accent: '#1b65c2' },
  peach:       { paper: '#fae0cf', ink: '#2f1408', secondary: '#522b1c', muted: '#784835', accent: '#b84d28' }
};
