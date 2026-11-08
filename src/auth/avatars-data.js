export const PRESET_AVATARS = [
  {
    id: "avatar-01",
    title: "Golden Hijab Scholar",
    subtitle: "Wisdom, Grace & Classical Thought",
    src: "assets/avatars/avatar-01.png",
    path: "assets/avatars/avatar-01.png"
  },
  {
    id: "avatar-02",
    title: "The Modern Scholar",
    subtitle: "Tech, Digital Lore & Future Reads",
    src: "assets/avatars/avatar-02.png",
    path: "assets/avatars/avatar-02.png"
  },
  {
    id: "avatar-03",
    title: "Sakura Dreamer",
    subtitle: "Literary Classics & Master Editions",
    src: "assets/avatars/avatar-03.png",
    path: "assets/avatars/avatar-03.png"
  },
  {
    id: "avatar-04",
    title: "Urban Chronicler",
    subtitle: "Street Poetry & Culture Reads",
    src: "assets/avatars/avatar-04.png",
    path: "assets/avatars/avatar-04.png"
  },
  {
    id: "avatar-05",
    title: "Auburn Bookworm",
    subtitle: "Cozy Firesides & Warm Coffee",
    src: "assets/avatars/avatar-05.png",
    path: "assets/avatars/avatar-05.png"
  },
  {
    id: "avatar-06",
    title: "The Corsair Captain",
    subtitle: "High Seas Adventure & Odyssey",
    src: "assets/avatars/avatar-06.png",
    path: "assets/avatars/avatar-06.png"
  },
  {
    id: "avatar-07",
    title: "The Storyteller",
    subtitle: "Silver Wisdom & Timeless Tales",
    src: "assets/avatars/avatar-07.png",
    path: "assets/avatars/avatar-07.png"
  },
  {
    id: "avatar-08",
    title: "Cyberpunk Gamer",
    subtitle: "Sci-Fi, VR Worlds & Neon Thrillers",
    src: "assets/avatars/avatar-08.png",
    path: "assets/avatars/avatar-08.png"
  },
  {
    id: "avatar-09",
    title: "Starlight Philosopher",
    subtitle: "Astronomy & Deep Reflections",
    src: "assets/avatars/avatar-09.png",
    path: "assets/avatars/avatar-09.png"
  },
  {
    id: "avatar-10",
    title: "The Expeditioner",
    subtitle: "Wilderness Memoirs & Field Guides",
    src: "assets/avatars/avatar-10.png",
    path: "assets/avatars/avatar-10.png"
  },
  {
    id: "avatar-11",
    title: "The Parisian Artist",
    subtitle: "Art History, Poetry & Bohemian Lore",
    src: "assets/avatars/avatar-11.png",
    path: "assets/avatars/avatar-11.png"
  },
  {
    id: "avatar-12",
    title: "The Fedora Detective",
    subtitle: "Noir Mysteries & Unsolved Cases",
    src: "assets/avatars/avatar-12.png",
    path: "assets/avatars/avatar-12.png"
  },
  {
    id: "avatar-13",
    title: "The Master Architect",
    subtitle: "Futurism, Geometry & Design",
    src: "assets/avatars/avatar-13.png",
    path: "assets/avatars/avatar-13.png"
  },
  {
    id: "avatar-14",
    title: "The Neo-Soul Poet",
    subtitle: "Rhythm, Expression & Anthology",
    src: "assets/avatars/avatar-14.png",
    path: "assets/avatars/avatar-14.png"
  },
  {
    id: "avatar-15",
    title: "The Rebel Protagonist",
    subtitle: "Dystopian Epics & Shonen Spirit",
    src: "assets/avatars/avatar-15.png",
    path: "assets/avatars/avatar-15.png"
  },
  {
    id: "avatar-16",
    title: "Jasmine Classicist",
    subtitle: "Ancient Epics & Botanical Lore",
    src: "assets/avatars/avatar-16.png",
    path: "assets/avatars/avatar-16.png"
  },
  {
    id: "avatar-17",
    title: "Woodland Craftsman",
    subtitle: "Folklore, Guilds & Mountain Epics",
    src: "assets/avatars/avatar-17.png",
    path: "assets/avatars/avatar-17.png"
  },
  {
    id: "avatar-18",
    title: "The Cozy Cat Reader",
    subtitle: "Midnight Whispers & Soft Blankets",
    src: "assets/avatars/avatar-18.png",
    path: "assets/avatars/avatar-18.png"
  },
  {
    id: "avatar-19",
    title: "The Plains Wanderer",
    subtitle: "Ancestral Legends & Earth Wisdom",
    src: "assets/avatars/avatar-19.png",
    path: "assets/avatars/avatar-19.png"
  },
  {
    id: "avatar-20",
    title: "The Pop Vanguard",
    subtitle: "Contemporary Fiction & Bright Vibes",
    src: "assets/avatars/avatar-20.png",
    path: "assets/avatars/avatar-20.png"
  }
];

export const DEFAULT_AVATAR = "assets/avatars/avatar-02.png";


export const MONOGRAM_PALETTES = [
  { id: 'obsidian', name: 'Obsidian Night', bgStart: '#1e293b', bgEnd: '#0f172a', text: '#f8fafc' },
  { id: 'amber', name: 'Imperial Amber', bgStart: '#f59e0b', bgEnd: '#b45309', text: '#ffffff' },
  { id: 'sapphire', name: 'Royal Sapphire', bgStart: '#3b82f6', bgEnd: '#1d4ed8', text: '#ffffff' },
  { id: 'emerald', name: 'Forest Emerald', bgStart: '#10b981', bgEnd: '#047857', text: '#ffffff' },
  { id: 'violet', name: 'Mystic Violet', bgStart: '#8b5cf6', bgEnd: '#6d28d9', text: '#ffffff' },
  { id: 'crimson', name: 'Velvet Crimson', bgStart: '#ef4444', bgEnd: '#b91c1c', text: '#ffffff' },
  { id: 'sunset', name: 'Sunset Coral', bgStart: '#f97316', bgEnd: '#c2410c', text: '#ffffff' },
  { id: 'rose', name: 'Rose Quartz', bgStart: '#ec4899', bgEnd: '#be185d', text: '#ffffff' }
];

export function createMonogramDataUrl(initials, bgStart = '#1e293b', bgEnd = '#0f172a', textColor = '#ffffff') {
  const cleanInitials = String(initials || 'R').trim().toUpperCase().slice(0, 2) || 'R';
  const fontSize = cleanInitials.length > 1 ? 58 : 70;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">` +
    `<defs><linearGradient id="mg" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="${bgStart}"/>` +
    `<stop offset="100%" stop-color="${bgEnd}"/>` +
    `</linearGradient></defs>` +
    `<circle cx="80" cy="80" r="80" fill="url(#mg)"/>` +
    `<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${textColor}" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-weight="700" font-size="${fontSize}" letter-spacing="-1">${cleanInitials}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
