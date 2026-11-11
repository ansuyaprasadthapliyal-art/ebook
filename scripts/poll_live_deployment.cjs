const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }));
    }).on('error', reject);
  });
}

async function checkDeployment() {
  const url = 'https://lireabooks.me/categories.html?t=' + Date.now();
  console.log(`Checking ${url}...`);
  try {
    const res = await fetchUrl(url);
    console.log(`HTTP Status: ${res.status}`);
    const hasSanctuary = res.data.includes('sanctuary-filter-pills') || res.data.includes('category-filter-bar');
    const hasMasterCatalog = res.data.includes('lirea_master_catalog.json');
    const has648 = res.data.includes('648') || res.data.includes('sanctuary');
    const commitHashMatch = res.data.match(/data-commit="([^"]+)"/);

    console.log(`Has sanctuary filter pills: ${hasSanctuary}`);
    console.log(`References master catalog: ${hasMasterCatalog}`);
    console.log(`Contains folio/sanctuary indicators: ${has648}`);
    if (res.headers['last-modified']) {
      console.log(`Last-Modified header: ${res.headers['last-modified']}`);
    }
    if (res.headers['etag']) {
      console.log(`ETag header: ${res.headers['etag']}`);
    }

    // Also check master catalog on live CDN
    const catUrl = 'https://lireabooks.me/lirea_master_catalog.json?t=' + Date.now();
    try {
      const catRes = await fetchUrl(catUrl);
      console.log(`Catalog Status: ${catRes.status}`);
      if (catRes.status === 200) {
        const cat = JSON.parse(catRes.data);
        console.log(`Catalog books count: ${cat.length}`);
        const aa = cat.find(b => b.id === 'book-focus-architecture');
        if (aa) {
          console.log(`Attention Advantage price: ${aa.price}`);
        }
      }
    } catch (e) {
      console.log('Catalog check error:', e.message);
    }
    
    return hasSanctuary;
  } catch (err) {
    console.error('Fetch error:', err.message);
    return false;
  }
}

async function main() {
  console.log('Waiting for GitHub Actions build & deploy to complete...');
  for (let i = 1; i <= 15; i++) {
    console.log(`\nAttempt ${i}/15...`);
    const deployed = await checkDeployment();
    if (deployed) {
      console.log('\n SUCCESS: Live production site has updated to the new categories build!');
      process.exit(0);
    }
    console.log('Waiting 20 seconds before checking again...');
    await new Promise(r => setTimeout(r, 20000));
  }
  console.log('Timeout waiting for deployment.');
  process.exit(1);
}

main();
