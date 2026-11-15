const fs = require('fs');

function checkFile(f) {
  if (!fs.existsSync(f)) return;
  const content = fs.readFileSync(f, 'utf8');
  console.log(`\n=== Preview/Card elements in ${f} ===`);
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if (/class="[^"]*(?:card-actions|preview-btn|deal-card|book-card|action-btn|btn-preview|book-card-actions)[^"]*"/i.test(l)) {
      console.log(`${idx + 1}: ${l.trim().slice(0, 120)}`);
    }
  });
}

checkFile('index.html');
checkFile('app.js');
