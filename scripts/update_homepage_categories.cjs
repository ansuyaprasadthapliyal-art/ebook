const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Fix Deal Book 1 orig price ₹249 -> ₹199
html = html.replace('₹249', '₹199');
html = html.replace('Save ₹150 (60%)', 'Save ₹100 (50%)');

// 2. Update Categories row to point to /categories.html?category=... and show updated 648 masterwork counts
const oldCategoriesRowStart = html.indexOf('<div class="lirea-ecom-categories-row">');
const marker = '</div>';
// Find the end of this div
let searchFrom = oldCategoriesRowStart + 40;
let depth = 1;
let oldCategoriesRowEnd = -1;

while (depth > 0 && searchFrom < html.length) {
  const nextOpen = html.indexOf('<div', searchFrom);
  const nextClose = html.indexOf('</div>', searchFrom);
  
  if (nextClose === -1) break;
  
  if (nextOpen !== -1 && nextOpen < nextClose) {
    depth++;
    searchFrom = nextOpen + 4;
  } else {
    depth--;
    if (depth === 0) {
      oldCategoriesRowEnd = nextClose + 6;
      break;
    }
    searchFrom = nextClose + 6;
  }
}

if (oldCategoriesRowStart !== -1 && oldCategoriesRowEnd !== -1) {
  const newRow = `<div class="lirea-ecom-categories-row">

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=all';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #e0f2fe, #bae6fd);">
                  <span>✨</span>
                </div>
                <span class="lirea-ecom-cat-title">All Masterworks</span>
                <span class="lirea-ecom-cat-count">648 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=philosophy';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #fef3c7, #fde68a);">
                  <span>🏛️</span>
                </div>
                <span class="lirea-ecom-cat-title">Philosophy</span>
                <span class="lirea-ecom-cat-count">75 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=classics';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #fed7aa, #fdba74);">
                  <span>📜</span>
                </div>
                <span class="lirea-ecom-cat-title">Classics & Epics</span>
                <span class="lirea-ecom-cat-count">78 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=gothic';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #ffe4e6, #fecdd3);">
                  <span>🕯️</span>
                </div>
                <span class="lirea-ecom-cat-title">Gothic & Horror</span>
                <span class="lirea-ecom-cat-count">36 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=scifi';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #cffafe, #a5f3fc);">
                  <span>🚀</span>
                </div>
                <span class="lirea-ecom-cat-title">Sci-Fi</span>
                <span class="lirea-ecom-cat-count">42 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=strategy';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #dcfce7, #bbf7d0);">
                  <span>⚔️</span>
                </div>
                <span class="lirea-ecom-cat-title">Strategy & War</span>
                <span class="lirea-ecom-cat-count">38 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=illustrated';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #f3e8ff, #e9d5ff);">
                  <span>🎨</span>
                </div>
                <span class="lirea-ecom-cat-title">Fine Art</span>
                <span class="lirea-ecom-cat-count">30 Editions</span>
              </div>

              <div class="lirea-ecom-cat-card" onclick="window.location.href='/categories.html?category=illustrated';">
                <div class="lirea-ecom-cat-circle" style="background: linear-gradient(135deg, #fef08a, #fde047);">
                  <span>⚡</span>
                </div>
                <span class="lirea-ecom-cat-title">Comics & Graphic</span>
                <span class="lirea-ecom-cat-count">98 Editions</span>
              </div>

            </div>`;

  html = html.substring(0, oldCategoriesRowStart) + newRow + html.substring(oldCategoriesRowEnd);
  console.log('Categories row updated successfully!');
} else {
  console.error('Could not find categories row bounds:', oldCategoriesRowStart, oldCategoriesRowEnd);
}

// 3. In Top Free Books, replace Free Book 1 with Meditations by Marcus Aurelius (free classic)
html = html.replace(
  '<!-- Free Book 1: The Attention Advantage -->',
  '<!-- Free Book 1: Meditations -->'
);
html = html.replace(
  'data-book-id="the-attention-advantage" onclick="window.location.href=\'/book.html?id=the-attention-advantage\';"',
  'data-book-id="meditations" onclick="window.location.href=\'/book.html?id=meditations\';"'
);
html = html.replace(
  'src="covers/book-focus-architecture.jpg?v=prev2" alt="The Attention Advantage"',
  'src="covers/book-paid-15.jpg" alt="Meditations"'
);
html = html.replace(
  '<h3 class="lirea-ecom-book-title" title="The Attention Advantage">The Attention Advantage</h3>\r\n                  <p class="lirea-ecom-book-author">Shivam Thapliyal</p>',
  '<h3 class="lirea-ecom-book-title" title="Meditations">Meditations</h3>\r\n                  <p class="lirea-ecom-book-author">Marcus Aurelius</p>'
);
html = html.replace(
  '<h3 class="lirea-ecom-book-title" title="The Attention Advantage">The Attention Advantage</h3>\n                  <p class="lirea-ecom-book-author">Shivam Thapliyal</p>',
  '<h3 class="lirea-ecom-book-title" title="Meditations">Meditations</h3>\n                  <p class="lirea-ecom-book-author">Marcus Aurelius</p>'
);
html = html.replace(
  'openBookInReader(\'book-focus-architecture\');',
  'openBookInReader(\'meditations\');'
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html written successfully!');
