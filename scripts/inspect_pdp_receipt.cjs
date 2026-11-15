const fs = require('fs');

function inspectFile(file, terms) {
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  console.log(`\n=== Matches in ${file} ===`);
  lines.forEach((line, idx) => {
    terms.forEach(term => {
      if (line.toLowerCase().includes(term.toLowerCase())) {
        console.log(`${idx + 1}: ${line.trim().slice(0, 140)}`);
      }
    });
  });
}

inspectFile('book.html', ['receipt', 'thermal', 'preview', 'button', 'overflow']);
