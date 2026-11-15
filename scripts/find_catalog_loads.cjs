const fs = require('fs');

const app = fs.readFileSync('app.js', 'utf8');
const lines = app.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('catalog') && (l.includes('import') || l.includes('fetch') || l.includes('require'))) {
    console.log(`Line ${idx + 1}: ${l.trim()}`);
  }
});
