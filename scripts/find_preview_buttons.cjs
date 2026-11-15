const fs = require('fs');

function checkPreview(f) {
  if (!fs.existsSync(f)) return;
  const content = fs.readFileSync(f, 'utf8');
  console.log(`\n=== Preview buttons / cards in ${f} ===`);
  const matches = content.match(/<[^>]+(?:preview|sample|quick-look|look-inside)[^>]*>[\s\S]*?<\/[^>]+>/gi) || [];
  console.log('Matches count:', matches.length);
  matches.slice(0, 10).forEach(m => console.log(' ->', m.replace(/\s+/g, ' ').slice(0, 100)));
}

checkFile('index.html');
checkFile('book.html');
