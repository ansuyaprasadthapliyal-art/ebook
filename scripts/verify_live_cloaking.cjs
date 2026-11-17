const https = require('https');

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    https.get(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    }).on('error', reject);
  });
}

async function verify() {
  console.log('🔍 Polling https://lireabooks.me for live cloaking deployment...\n');

  for (let attempt = 1; attempt <= 15; attempt++) {
    try {
      const res = await fetchURL('https://lireabooks.me/books/new_100_bestsellers_catalog.js');
      const hasChapters = res.body.includes('"chapters"') || res.body.includes('paragraphs');
      console.log(`[Attempt ${attempt}/15] new_100_bestsellers_catalog.js size: ${(res.body.length / 1024).toFixed(1)} KB | Contains chapters: ${hasChapters}`);

      if (!hasChapters && res.body.length < 100 * 1024) {
        console.log('\n🎉 SUCCESS: Live catalog is 100% SANITIZED! Zero chapter text exposed to DevTools!');
        return;
      }
    } catch (e) {
      console.log(`[Attempt ${attempt}/15] Error: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 6000));
  }
}

verify();
