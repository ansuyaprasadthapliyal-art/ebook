const fs = require('fs');

function sanitizeFile(path, varName, isIIFE = true) {
  console.log(`Processing ${path}...`);
  const raw = fs.readFileSync(path, 'utf8');
  
  // Extract JSON array
  const startIdx = raw.indexOf('[');
  const endIdx = raw.lastIndexOf(']');
  if (startIdx === -1 || endIdx === -1) {
    console.error(`Could not locate array in ${path}`);
    return;
  }

  const jsonStr = raw.substring(startIdx, endIdx + 1);
  try {
    const books = JSON.parse(jsonStr);
    console.log(`Found ${books.length} books in ${path}`);
    const sanitized = books.map(b => {
      const copy = { ...b };
      delete copy.chapters;
      return copy;
    });

    let newContent = '';
    if (isIIFE) {
      newContent = `// Liréa Books Catalog - Metadata Engine\n(function() {\n  window.${varName} = ${JSON.stringify(sanitized, null, 2)};\n})();\n`;
    } else {
      newContent = `// Liréa Books Catalog - Metadata Engine\nwindow.${varName} = ${JSON.stringify(sanitized, null, 2)};\n`;
    }

    fs.writeFileSync(path, newContent, 'utf8');
    console.log(`✅ Successfully sanitized ${path}! Size reduced from ${(raw.length / (1024*1024)).toFixed(1)} MB to ${(newContent.length / 1024).toFixed(1)} KB`);
  } catch (e) {
    console.error(`Error parsing JSON in ${path}:`, e.message);
  }
}

sanitizeFile('books/bestsellers_100_catalog.js', 'BESTSELLER_100_BOOKS', true);
sanitizeFile('books/free_paid_catalog.js', 'FREE_PAID_CATALOG', true);
