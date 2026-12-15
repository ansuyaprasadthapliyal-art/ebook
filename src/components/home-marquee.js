import catalog from '../admin/real_books_catalog.json';

function getRealJpgBooks() {
  const seen = new Set();
  return catalog.filter((book) => {
    if (book.id === 'bestseller-299' || book.id === 'book-free-10') return false;
    if (/benjamin franklin/i.test(book.title || '')) return false;
    const cover = book.coverUrl || book.cover || '';
    if (!cover.startsWith('/covers/')) return false;
    if (!/\.(jpg|jpeg|png|webp)$/i.test(cover)) return false;
    if (cover.includes('logo-seal')) return false;
    if (seen.has(cover)) return false;
    seen.add(cover);
    return true;
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildTrackMarkup(books, sizeClass, width, height, eagerCount) {
  const renderSet = (isClone) =>
    books
      .map(
        (b, idx) => `
      <a class="lirea-marquee-cover ${sizeClass}"
         href="/book.html?id=${encodeURIComponent(b.id)}"
         data-book-id="${escapeHtml(b.id)}"
         aria-label="${escapeHtml(b.title)}"
         ${isClone ? 'aria-hidden="true" tabindex="-1"' : ''}>
        <img src="${escapeHtml(b.coverUrl)}"
             alt="${isClone ? '' : escapeHtml(b.title)}"
             width="${width}" height="${height}"
             loading="${!isClone && idx < eagerCount ? 'eager' : 'lazy'}"
             decoding="async" />
      </a>`
      )
      .join('');

  return renderSet(false) + renderSet(true);
}

export function initHomeMarquee({
  sectionId = 'lirea-home-marquee-showcase',
  upperId = 'lirea-home-marquee-upper',
  lowerId = 'lirea-home-marquee-lower'
} = {}) {
  const section = document.getElementById(sectionId);
  if (!section || section.dataset.initialized === 'true') return;

  const upperTrack = document.getElementById(upperId);
  const lowerTrack = document.getElementById(lowerId);
  if (!upperTrack || !lowerTrack) return;

  const books = getRealJpgBooks();
  if (!books.length) return;

  const upperBooks = books.slice(0, 14);
  const lowerBooks = books.slice(14, 28);

  upperTrack.innerHTML = buildTrackMarkup(upperBooks, 'lirea-marquee-cover--upper', 150, 225, 8);
  lowerTrack.innerHTML = buildTrackMarkup(lowerBooks, 'lirea-marquee-cover--lower', 200, 300, 6);

  const byId = new Map(books.map((b) => [b.id, b]));
  section.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-book-id]');
    if (!link) return;
    const book = byId.get(link.dataset.bookId);
    if (book && typeof window.__lireaOpenSlideOverPDP === 'function') {
      e.preventDefault();
      window.__lireaOpenSlideOverPDP(book);
    }
  });

  section.dataset.initialized = 'true';
}
