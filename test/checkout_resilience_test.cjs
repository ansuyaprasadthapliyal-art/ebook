const assert = require('assert');
const fs = require('fs');

console.log('🧪 Starting Liréa Books — Checkout Resilience Test Suite...');

// 1. Verify razorpay-checkout.js does not invoke Razorpay without order_id
const rzpJs = fs.readFileSync('src/billing/razorpay-checkout.js', 'utf8');
assert(rzpJs.includes('if (!orderData || !orderData.order_id)'), 'razorpay-checkout.js must check for orderData.order_id');
assert(rzpJs.includes('openSanctuaryModal'), 'razorpay-checkout.js must fallback to sanctuary modal');
assert(rzpJs.includes('rzp_live_TvftUjJp7RHhz6'), 'razorpay-checkout.js must use live Razorpay key by default');
console.log('✓ razorpay-checkout.js verified: zero-crash static fallback present & live key active');

// 2. Verify regional-cart.js static fallback
const cartJs = fs.readFileSync('src/billing/regional-cart.js', 'utf8');
assert(cartJs.includes('if (!orderData || !orderData.order_id)'), 'regional-cart.js must check for orderData.order_id');
assert(cartJs.includes('rzp_live_TvftUjJp7RHhz6'), 'regional-cart.js must use live Razorpay key');
console.log('✓ regional-cart.js verified: static host fallback present');

// 3. Verify .github/workflows/deploy.yml
const deployYml = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
assert(!deployYml.includes('rzp_test_TvJtweamIJ9PTu'), 'deploy.yml must NOT contain test key');
assert(deployYml.includes('rzp_live_TvftUjJp7RHhz6'), 'deploy.yml must contain live key');
console.log('✓ deploy.yml verified: build will deploy with live Razorpay credentials');

// 4. Verify book.html zero-price guard
const bookHtml = fs.readFileSync('book.html', 'utf8');
assert(bookHtml.includes('cleanPrice === \'0.00\' || numPrice === 0'), 'book.html must guard against 0-price books triggering checkout');
console.log('✓ book.html verified: zero-price books bypass checkout');

console.log('\n🎉 ALL CHECKOUT RESILIENCE TESTS PASSED 100%!');
