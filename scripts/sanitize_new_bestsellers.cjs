const fs = require('fs');

const path = 'books/new_100_bestsellers_catalog.js';
const raw = fs.readFileSync(path, 'utf8');

// Match window.NEW_100_BESTSELLERS_CATALOG = [ ... ];
const prefix = '/**\n * Liréa Books - NEW_100_BESTSELLERS_CATALOG (Metadata Catalog)\n */\nwindow.NEW_100_BESTSELLERS_CATALOG = ';
const jsonMatch = raw.match(/window\.NEW_100_BESTSELLERS_CATALOG\s*=\s*(\[[\s\S]*\]);?\s*$/);

if (!jsonMatch) {
  console.error('Could not parse window.NEW_100_BESTSELLERS_CATALOG');
  process.exit(1);
}

try {
  const books = JSON.parse(jsonMatch[1]);
  console.log(`Original books count: ${books.length}`);
  
  const sanitized = books.map(b => {
    const copy = { ...b };
    delete copy.chapters; // Remove full chapter content to protect intellectual property
    return copy;
  });

  const output = prefix + JSON.stringify(sanitized, null, 2) + ';\n';
  fs.writeFileSync(path, output, 'utf8');
  console.log(`✅ Successfully sanitized ${path}! File size reduced from ${(raw.length / 1024).toFixed(1)} KB to ${(output.length / 1024).toFixed(1)} KB`);
} catch (e) {
  console.error('JSON parse error:', e.message);
}
