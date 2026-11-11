const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    const req = proto.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      timeout: 10000
    }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let redirectUrl = res.headers.location;
        if (!redirectUrl.startsWith('http')) {
          const u = new URL(url);
          redirectUrl = u.origin + redirectUrl;
        }
        return download(redirectUrl, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error('HTTP status ' + res.statusCode));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
          resolve(true);
        } else {
          try { fs.unlinkSync(dest); } catch (e) {}
          reject(new Error('File too small (<1KB)'));
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 LireaCatalog/1.0' },
      timeout: 8000
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function searchOpenLibrary(title, author) {
  try {
    const cleanTitle = title.split(/[:\-(]/)[0].trim();
    const cleanAuthor = author ? author.split(/[,&]/)[0].trim() : '';
    let q = 'https://openlibrary.org/search.json?title=' + encodeURIComponent(cleanTitle);
    if (cleanAuthor && cleanAuthor.length > 2 && !cleanAuthor.includes('Master Classic')) {
      q += '&author=' + encodeURIComponent(cleanAuthor);
    }
    q += '&limit=5';
    const res = await getJson(q);
    if (res && res.docs) {
      for (const d of res.docs) {
        if (d.cover_i) {
          return 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg';
        }
      }
    }
  } catch (e) {
    // ignore
  }
  return null;
}

async function run() {
  const catalogPath = path.resolve('public/lirea_master_catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const phase4 = catalog.slice(300, 400);

  console.log('Starting Phase 4 covers processing for 100 books (301-400)...');

  let successCount = 0;
  let skippedCount = 0;
  let failed = [];

  for (let i = 0; i < phase4.length; i++) {
    const b = phase4[i];
    const targetFile = `bestseller-${b.number}.jpg`;
    const dest1 = path.resolve('public/covers', targetFile);
    const dest2 = path.resolve('covers', targetFile);

    // Check if valid image already exists on disk
    if (fs.existsSync(dest1) && fs.statSync(dest1).size > 3000) {
      if (!fs.existsSync(dest2)) fs.copyFileSync(dest1, dest2);
      b.cover = `/covers/${targetFile}`;
      skippedCount++;
      continue;
    }

    let downloaded = false;

    // Strategy 1: Check Gutenberg URL if present
    if (b.cover && b.cover.includes('gutenberg.org')) {
      let gutenbergUrl = b.cover.replace(/^\//, '');
      try {
        await download(gutenbergUrl, dest1);
        fs.copyFileSync(dest1, dest2);
        b.cover = `/covers/${targetFile}`;
        downloaded = true;
        successCount++;
        console.log(`[${b.number}] Gutenberg downloaded: ${b.title}`);
      } catch (err) {
        console.log(`[${b.number}] Gutenberg download failed (${err.message}): ${b.title}`);
      }
    }

    // Strategy 2: Open Library Search if not downloaded yet
    if (!downloaded) {
      try {
        const olUrl = await searchOpenLibrary(b.title, b.author);
        if (olUrl) {
          await download(olUrl, dest1);
          fs.copyFileSync(dest1, dest2);
          b.cover = `/covers/${targetFile}`;
          downloaded = true;
          successCount++;
          console.log(`[${b.number}] OpenLibrary downloaded: ${b.title}`);
        }
      } catch (err) {
        console.log(`[${b.number}] OpenLibrary search failed: ${err.message}`);
      }
    }

    if (!downloaded) {
      failed.push(b);
    }

    // Brief polite pause
    await new Promise(r => setTimeout(r, 150));
  }

  // Update catalog
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf8');

  console.log(`\nPhase 4 Result:`);
  console.log(`Success: ${successCount}`);
  console.log(`Already Present: ${skippedCount}`);
  console.log(`Pending / Failed: ${failed.length}`);
  if (failed.length > 0) {
    console.log('Pending books:', failed.map(f => `${f.number}: ${f.title}`).join(', '));
  }
}

run();
