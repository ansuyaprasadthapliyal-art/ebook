const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
const target = '<script src="https://checkout.razorpay.com/v1/checkout.js" defer></script>';
if (html.includes(target)) {
  html = html.replace(target, '<!-- Razorpay Checkout is loaded on-demand via loadRazorpayScript() when user clicks checkout -->');
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Removed blocking Razorpay script from index.html successfully!');
} else {
  console.log('Razorpay script tag not found in index.html');
}
