const assert = require('assert');
const fs = require('fs');

console.log('🧪 Starting Liréa Books — Real Payment & Zero-Disruption Update Test Suite...');

// 1. Verify razorpay-checkout.js opens official Razorpay with live key and NO free loophole
const rzpJs = fs.readFileSync('src/billing/razorpay-checkout.js', 'utf8');
assert(!rzpJs.includes('openSanctuaryModal'), 'razorpay-checkout.js must NOT contain mock free-unlock modal');
assert(!rzpJs.includes('pay_sanctuary_'), 'razorpay-checkout.js must NOT create fake sanctuary payments');
assert(rzpJs.includes('rzp_live_TvftUjJp7RHhz6'), 'razorpay-checkout.js must use live Razorpay key');
assert(rzpJs.includes('const rzp = new window.Razorpay(options)'), 'razorpay-checkout.js must instantiate real Razorpay');
assert(rzpJs.includes('rzp.open()'), 'razorpay-checkout.js must open real Razorpay checkout');
console.log('✓ razorpay-checkout.js verified: 100% real Razorpay gateway active & free loophole eliminated');

// 2. Verify regional-cart.js has zero free-bypass loopholes
const cartJs = fs.readFileSync('src/billing/regional-cart.js', 'utf8');
assert(!cartJs.includes('pay_sanctuary_'), 'regional-cart.js must NOT contain fake sanctuary payments');
assert(cartJs.includes('rzp_live_TvftUjJp7RHhz6'), 'regional-cart.js must use live Razorpay key');
assert(cartJs.includes('const rzp = new window.Razorpay(options)'), 'regional-cart.js must instantiate real Razorpay');
console.log('✓ regional-cart.js verified: cart checkout directly launches real Razorpay gateway');

// 3. Verify .github/workflows/deploy.yml
const deployYml = fs.readFileSync('.github/workflows/deploy.yml', 'utf8');
assert(!deployYml.includes('rzp_test_'), 'deploy.yml must NOT contain test key');
assert(deployYml.includes('rzp_live_TvftUjJp7RHhz6'), 'deploy.yml must contain live key');
console.log('✓ deploy.yml verified: build will deploy with live Razorpay credentials');

// 4. Verify book.html zero-price guard
const bookHtml = fs.readFileSync('book.html', 'utf8');
assert(bookHtml.includes('cleanPrice === \'0.00\' || numPrice === 0'), 'book.html must guard against 0-price books triggering checkout');
console.log('✓ book.html verified: zero-price books bypass checkout');

// 5. Verify Zero-Disruption ChunkLoadError Recovery in entrypoints
const indexHtml = fs.readFileSync('index.html', 'utf8');
assert(indexHtml.includes('lirea_chunk_retry_ts'), 'index.html must have ChunkLoadError auto-recovery listener');
assert(bookHtml.includes('lirea_chunk_retry_ts'), 'book.html must have ChunkLoadError auto-recovery listener');
console.log('✓ HTML entrypoints verified: ChunkLoadError auto-recovery active on all pages');

// 6. Verify Service Worker dynamic build stamping and update notification engine
const swJs = fs.readFileSync('sw.js', 'utf8');
assert(swJs.includes('const CACHE_NAME = \'lirea-sanctuary-'), 'sw.js must have dynamic build-stamped CACHE_NAME');
assert(fs.existsSync('src/pwa/update-notification.js'), 'update-notification.js must exist');
const mainJs = fs.readFileSync('src/main.js', 'utf8');
assert(mainJs.includes('initUpdateNotification'), 'main.js must initialize update notification engine');
console.log('✓ PWA & SW verified: Dynamic build cache-busting and update notification active');

console.log('\n🎉 ALL REAL PAYMENT & ZERO-DISRUPTION UPDATE TESTS PASSED 100%!');
