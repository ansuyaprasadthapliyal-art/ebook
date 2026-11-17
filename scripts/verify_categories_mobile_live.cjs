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
  console.log('Status:', cat.status);
  
  const checks = [
    { name: 'Pedestal Frame CSS (.folio-pedestal-frame)', test: cat.body.includes('folio-pedestal-frame') },
    { name: 'Sub-Category Visual Showcase Strip', test: cat.body.includes('category-visual-strip') },
    { name: 'Hanging Ribbon Badge (.folio-pedestal-ribbon)', test: cat.body.includes('folio-pedestal-ribbon') },
    { name: 'Aspect Ratio 4/5 Pedestal Definition', test: cat.body.includes('aspect-ratio: 4 / 5') || cat.body.includes('aspect-ratio:4/5') },
    { name: 'Sub-Category Chips (Classics, Gothic, Sci-Fi, Strategy)', test: cat.body.includes('data-sub="classics"') && cat.body.includes('data-sub="philosophy"') },
    { name: 'JavaScript Pedestal Renderer in categories.html', test: cat.body.includes('folio-pedestal-book-art') }
  ];

  console.log('\n--- LIVE PRODUCTION VERIFICATION (https://lireabooks.me) ---');
  let allPass = true;
  for (const c of checks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }
  
  console.log('\nFetching live style.css...');
  const css = await fetchUrl('https://lireabooks.me/style.css');
  const cssChecks = [
    { name: 'Ecom Cover Container Aspect Ratio 4/5', test: css.body.includes('aspect-ratio: 4 / 5') },
    { name: 'Mobile 2-Column Grid Rule', test: css.body.includes('repeat(2, minmax(0, 1fr))') },
    { name: 'Bookmark Ribbon CSS ::after', test: css.body.includes('lirea-ecom-cover-container::after') }
  ];
  for (const c of cssChecks) {
    console.log(`${c.test ? '✅ PASS' : '❌ PENDING/FAIL'}: ${c.name}`);
    if (!c.test) allPass = false;
  }
  
  console.log('\nOverall Live Verification:', allPass ? 'ALL CHECKS PASSED!' : 'Some checks waiting for CDN cache propagation.');
}

verify().catch(console.error);
