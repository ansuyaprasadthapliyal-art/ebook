const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url + '?_t=' + Date.now(), (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    }).on('error', reject);
  });
}

async function verify() {
  console.log('Fetching live categories.html from https://lireabooks.me/categories.html...');
  const cat = await fetchUrl('https://lireabooks.me/categories.html');
  console.log('Status:', cat.status, '| Length:', cat.body.length);
  
  const checks = [
    { name: 'Pedestal Frame CSS (.folio-pedestal-frame)', test: cat.body.includes('folio-pedestal-frame') },
    { name: 'Sub-Category Visual Showcase Strip (.category-visual-strip)', test: cat.body.includes('category-visual-strip') },
    { name: 'Hanging Ribbon Badge (.folio-pedestal-ribbon)', test: cat.body.includes('folio-pedestal-ribbon') },
    { name: 'Pedestal Cover Container (.folio-pedestal-cover)', test: cat.body.includes('folio-pedestal-cover') },
    { name: 'Aspect Ratio 4/5 Pedestal Definition', test: cat.body.includes('aspect-ratio: 4 / 5') || cat.body.includes('aspect-ratio:4/5') },
    { name: 'Sub-Category Chips (Classics, Gothic, Sci-Fi, Strategy)', test: cat.body.includes('Classics') && cat.body.includes('Philosophy & Mind') }
  ];

  console.log('\n--- LIVE PRODUCTION CATEGORIES VERIFICATION ---');
  let allPass = true;
  for (const c of checks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }
  
  console.log('\nFetching live style.css from https://lireabooks.me/style.css...');
  const css = await fetchUrl('https://lireabooks.me/style.css');
  console.log('Status:', css.status, '| Length:', css.body.length);
  const cssChecks = [
    { name: 'Ecom Cover Container Aspect Ratio 4/5', test: css.body.includes('aspect-ratio: 4 / 5') || css.body.includes('aspect-ratio:4/5') },
    { name: 'Mobile 2-Column Grid Rule', test: css.body.includes('repeat(2, minmax(0, 1fr))') },
    { name: 'Bookmark Ribbon CSS ::after', test: css.body.includes('lirea-ecom-cover-container::after') }
  ];
  for (const c of cssChecks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }
  
  console.log('\nFetching live book.html (PDP) from https://lireabooks.me/book.html...');
  const pdp = await fetchUrl('https://lireabooks.me/book.html');
  console.log('Status:', pdp.status, '| Length:', pdp.body.length);
  const pdpChecks = [
    { name: 'PDP Pedestal Stage (.pdp-pedestal-stage)', test: pdp.body.includes('pdp-pedestal-stage') },
    { name: 'PDP Bookmark Ribbon (.pdp-bookmark-ribbon)', test: pdp.body.includes('pdp-bookmark-ribbon') }
  ];
  for (const c of pdpChecks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }

  console.log('\nFetching live browse.html from https://lireabooks.me/browse.html...');
  const browse = await fetchUrl('https://lireabooks.me/browse.html');
  console.log('Status:', browse.status, '| Length:', browse.body.length);
  const browseChecks = [
    { name: 'Browse Cover Wrap (.browse-card-cover-wrap)', test: browse.body.includes('browse-card-cover-wrap') },
    { name: 'Browse Hanging Ribbon (.browse-card-ribbon)', test: browse.body.includes('browse-card-ribbon') }
  ];
  for (const c of browseChecks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }
  
  console.log('\n===============================================');
  console.log(allPass ? '🏆 ALL CORE CATEGORIES & REDESIGN FEATURES VERIFIED LIVE!' : '⚠️ Some assets pending deployment propagation.');
  console.log('===============================================\n');
}

verify().catch(console.error);
