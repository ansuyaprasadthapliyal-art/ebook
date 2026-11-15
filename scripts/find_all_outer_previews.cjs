const fs = require('fs');

function inspectCards(f) {
  if (!fs.existsSync(f)) return;
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  console.log(`\n=== Card Buttons in ${f} ===`);
  lines.forEach((l, idx) => {
    if (l.includes('book-card-sample-btn') || l.includes('lirea-ecom-btn-preview') || l.includes('btn-read-sample') || l.includes('data-action="sample"')) {
      console.log(`${idx + 1}: ${l.trim().slice(0, 140)}`);
    }
  });
}

inspectCards('app.js');
inspectCards('index.html');
