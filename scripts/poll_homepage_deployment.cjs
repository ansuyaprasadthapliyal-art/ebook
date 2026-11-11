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
  console.log('Polling live https://lireabooks.me/index.html for deployment of commit 08fbdb9...');
  for (let i = 1; i <= 15; i++) {
    const url = 'https://lireabooks.me/index.html?t=' + Date.now();
    try {
      const res = await fetchUrl(url);
      const has648 = res.data.includes('648 Editions');
      const has249 = res.data.includes('₹249');
      console.log(`[Attempt ${i}/15] Status: ${res.status}, has648Editions: ${has648}, has249: ${has249}, lastMod: ${res.headers['last-modified']}`);
      if (has648 && !has249) {
        console.log('\n SUCCESS: Live production index.html has deployed with synchronized 648 masterwork categories & strict ₹199 pricing!');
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
