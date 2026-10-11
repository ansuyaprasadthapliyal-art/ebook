/**
 * Central Mutable Application State for Liréa Books
 * Exported as a single mutable state object so modules can reassign/mutate properties directly.
 */

export const state = {
  // Intro and Viewport
  isIntroActive: true,
  activeDeviceCategory: null,
  unlockAudioHandler: null,

  // Library & Reading Data
  libraryBooks: [],
  readingProgress: {},
  recentBookIds: [
    'book-paid-1',
    'book-free-1',
    'book-paid-2',
    'book-free-5',
    'book-paid-7',
    'book-free-12',
    'book-paid-11',
    'book-free-25'
  ],
  bookmarks: [],
  highlightsAndNotes: [],

  // Settings & Theme
  readerSettings: {
    theme: 'eyecare',
    paperStock: 'day',
    viewMode: 'flowing',
    font: 'literata',
    size: 16,
    line: '1.65',
    textAlign: 'justify',
    nightLight: 'off',
    spreadMode: 'auto',
    width: '95%',
    lighting: 'daylight',
    brightness: 100
  },
  websiteTheme: 'eyecare',

  // Identity & Local Accounts
  deviceId: '',
  accountsDb: {},
  deviceSavedPasswords: {},
  currentUser: {
    name: 'Reader',
    email: 'reader@lirea.local',
    phone: '',
    avatar: 'L'
  },
  savedGoogleAccounts: [],
  purchasedBookIds: [],
  pendingPurchaseBookId: null,

  // Active Navigation & Reader Engine
  activeNavMode: 'free',
  activeCategoryFilter: 'all',
  searchQuery: '',
  currentBook: null,
  currentChapterIndex: 0,
  currentSpreadIndex: 0,
  pendingSelectionText: '',
  isSpeaking: false,

  // Reader Runtime Structures
  curlingEngine: null,
  activeBookPages: [],
  renderedSpreads: [],
  ttsUtterance: null,
  ttsVoices: []
};
