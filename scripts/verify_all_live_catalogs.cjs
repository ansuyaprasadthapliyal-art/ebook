const https = require('https');

function checkFile(path) {
  return new Promise((resolve) => {
    https.get('https://lireabooks.me/' + path + '?v=' + Date.now(), res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => {
        const hasChapters = b.includes('chapters') && b.includes('paragraphs');
        console.log(`${path} -> Status: ${res.statusCode} | Size: ${(b.length / 1024).toFixed(1)} KB | Contains chapters: ${hasChapters}`);
        resolve();
      });
    });
  });
}

async function run() {
  console.log('Testing live catalog endpoints for chapter exposure:');
  await checkFile('books/new_100_bestsellers_catalog.js');
  await checkFile('books/bestsellers_100_catalog.js');
  await checkFile('books/free_paid_catalog.js');
}

run();
