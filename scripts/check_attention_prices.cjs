const fs = require('fs');

const files = [
  'index.html',
  'categories.html',
  'browse.html',
  'book.html',
  'public/lirea_master_catalog.json',
  'src/billing/razorpay-checkout.js',
  'src/reader/cart.js',
  'app.js',
  'server.js'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    if (line.includes('book-focus-architecture') || line.includes('Attention Advantage') || /33k|33[,\.]000|₹\s*3/i.test(line)) {
      console.log(`${file}:${idx+1}: ${line.trim()}`);
    }
  });
}
