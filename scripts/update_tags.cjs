const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
const target = 'href="/style.css"';
const replacement = 'href="/style.css?v=mwhfyta8"';

if (html.includes(target)) {
  html = html.replace(target, replacement);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('✓ Successfully updated style.css link with cache-busting version in index.html');
} else {
  console.log('Target not found:', target);
}
