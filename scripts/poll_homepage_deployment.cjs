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

async function main() {
  console.log('Polling live https://lireabooks.me/index.html for deployment of commit d1b711c...');
  for (let i = 1; i <= 15; i++) {
    const url = 'https://lireabooks.me/index.html?t=' + Date.now();
    try {
      const res = await fetchUrl(url);
      const hasGhostRouter = res.data.includes('__LIREA_ROUTER');
      const hasNo20MB = !res.data.includes('bestsellers_100_catalog.js');
      console.log(`[Attempt ${i}/15] Status: ${res.status}, hasGhostRouter: ${hasGhostRouter}, removed20MB: ${hasNo20MB}, lastMod: ${res.headers['last-modified']}`);
      if (hasGhostRouter && hasNo20MB) {
        console.log('\n SUCCESS: Live production index.html has deployed with Game-Style Level-0 Speed & Ghost Router!');
        process.exit(0);
      }
    } catch (e) {
      console.log(`[Attempt ${i}/15] Fetch error: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 15000));
  }
  console.log('Timeout waiting for deployment.');
  process.exit(1);
}

main();
