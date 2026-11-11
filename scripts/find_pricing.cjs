const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      searchDir(full);
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.json') || entry.name.endsWith('.html')) {
      const content = fs.readFileSync(full, 'utf8');
      if (/33\s*k|33[,\.]?000|₹\s*33/i.test(content)) {
        console.log('MATCH 33k in:', full);
      }
      if (content.includes('book-focus-architecture') || content.includes('The Attention Advantage')) {
        const lines = content.split('\n');
        lines.forEach((l, i) => {
          if (/price|₹|\$|cost|amount|tier/i.test(l)) {
            console.log(`${full}:${i+1}: ${l.trim().substring(0, 100)}`);
          }
        });
      }
    }
  }
}

searchDir('.');
