const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
const target = 'class="lirea-ecom-cover-img" loading="lazy"';
const replacement = 'class="lirea-ecom-cover-img" loading="lazy" decoding="async"';
if (html.includes(target)) {
  html = html.replaceAll(target, replacement);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Added decoding=async to all ecom covers in index.html!');
} else {
  console.log('Already updated or pattern not found');
}
