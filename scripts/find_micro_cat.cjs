const fs = require('fs');

['index.html', 'app.js', 'book.html', 'src/billing/razorpay-checkout.js'].forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  const lines = content.split('\n');
  lines.forEach((l, idx) => {
    if (l.includes('__LIREA_MICRO_CATALOG')) {
      console.log(`${f}:${idx + 1}: ${l.trim()}`);
    }
  });
});
