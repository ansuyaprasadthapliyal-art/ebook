const fs = require('fs');

const files = fs.readdirSync('books').filter(f => f.endsWith('.js'));
files.forEach(f => {
  const content = fs.readFileSync('books/' + f, 'utf8');
  if (content.includes('chapters') && content.includes('paragraphs')) {
    console.log(`${f} contains chapters and paragraphs! Size: ${(content.length / 1024).toFixed(1)} KB`);
  }
});
