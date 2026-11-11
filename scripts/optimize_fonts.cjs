const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('family=Literata');
if (idx !== -1) {
  const before = html.lastIndexOf('<link', idx);
  const after = html.indexOf('</noscript>', idx) + 11;
  const target = html.slice(before, after);
  const replacement = '<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Playfair+Display:ital,wght@0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">';
  html = html.replace(target, replacement);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Streamlined fonts in index.html successfully!');
} else {
  console.log('Literata font already removed from index.html');
}
