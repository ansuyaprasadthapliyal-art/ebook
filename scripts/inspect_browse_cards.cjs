const fs = require('fs');
const c = fs.readFileSync('browse.html', 'utf8');
const lines = c.split('\n');
lines.forEach((l, i) => {
  if (l.includes('render') || l.includes('card') || l.includes('grid')) {
    if (l.includes('class=') || l.includes('function') || l.includes('createElement')) {
      console.log(`${i+1}: ${l.trim()}`);
    }
  }
});
