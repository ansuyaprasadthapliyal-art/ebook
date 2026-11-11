const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

function getJson(url) {
  return new Promise((resolve) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 LireaCatalog/1.0' }, timeout: 10000 }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }, timeout: 12000 }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let loc = res.headers.location;
        if (!loc.startsWith('http')) loc = new URL(url).origin + loc;
        return download(loc, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) return reject(new Error('Status ' + res.statusCode));
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        if (fs.existsSync(dest) && fs.statSync(dest).size > 1500) resolve(true);
        else {
          try { fs.unlinkSync(dest); } catch (e) {}
          reject(new Error('Too small'));
        }
      });
    }).on('error', reject);
  });
}

async function searchOpenLibrary(title, author) {
  try {
    const cleanTitle = title.split(/[:\-(·&]/)[0].trim();
    let q = 'https://openlibrary.org/search.json?title=' + encodeURIComponent(cleanTitle);
    if (author && !author.includes('Master Classic')) {
      const cleanAuthor = author.split(/[,&/]/)[0].trim();
      q += '&author=' + encodeURIComponent(cleanAuthor);
    }
    q += '&limit=4';
    const res = await getJson(q);
    if (res && res.docs) {
      for (const d of res.docs) {
        if (d.cover_i) {
          return 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-L.jpg';
        }
      }
    }
  } catch (e) {}
  return null;
}

async function searchArchiveOrg(query) {
  try {
    const q = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(query) + '+AND+mediatype:(texts)&fl[]=identifier,title&rows=3&output=json';
    const res = await getJson(q);
    if (res && res.response && res.response.docs && res.response.docs.length > 0) {
      for (const doc of res.response.docs) {
        return 'https://archive.org/services/img/' + doc.identifier;
      }
    }
    // Fallback broader search
    const q2 = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(query) + '&fl[]=identifier,title&rows=3&output=json';
    const res2 = await getJson(q2);
    if (res2 && res2.response && res2.response.docs && res2.response.docs.length > 0) {
      for (const doc of res2.response.docs) {
        return 'https://archive.org/services/img/' + doc.identifier;
      }
    }
  } catch (e) {}
  return null;
}

async function run() {
  const catalogPath = path.resolve('public/lirea_master_catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const phase5 = catalog.slice(400, 500);

  console.log('Processing Phase 5 (Books 401 - 500)...');
  let downloadedCount = 0;
  let alreadyPresentCount = 0;
  let failed = [];

  for (let i = 0; i < phase5.length; i++) {
    const b = phase5[i];
    const targetFile = 'bestseller-' + b.number + '.jpg';
    const dest1 = path.resolve('public/covers', targetFile);
    const dest2 = path.resolve('covers', targetFile);

    // If existing local cover
    if (fs.existsSync(dest1) && fs.statSync(dest1).size > 1500) {
      if (!fs.existsSync(dest2)) fs.copyFileSync(dest1, dest2);
      b.cover = '/covers/' + targetFile;
      alreadyPresentCount++;
      continue;
    }

    let success = false;

    // Try Open Library first (great for classics)
    try {
      const olUrl = await searchOpenLibrary(b.title, b.author);
      if (olUrl) {
        await download(olUrl, dest1);
        fs.copyFileSync(dest1, dest2);
        b.cover = '/covers/' + targetFile;
        success = true;
        downloadedCount++;
        console.log(`[${b.number}] OpenLibrary: ${b.title}`);
      }
    } catch (e) {}

    // If not found, try Internet Archive (great for comics and historical editions)
    if (!success) {
      try {
        const query = b.category.includes('Comics') ? b.title + ' comic' : b.title;
        const iaUrl = await searchArchiveOrg(query);
        if (iaUrl) {
          await download(iaUrl, dest1);
          fs.copyFileSync(dest1, dest2);
          b.cover = '/covers/' + targetFile;
          success = true;
          downloadedCount++;
          console.log(`[${b.number}] InternetArchive: ${b.title}`);
        }
      } catch (e) {}
    }

    if (!success) {
      failed.push(b);
      console.log(`[${b.number}] FAILED: ${b.title}`);
    }

    await new Promise(r => setTimeout(r, 120));
  }

  // Update catalog
  for (const b of phase5) {
    const file = 'bestseller-' + b.number + '.jpg';
    if (fs.existsSync(path.resolve('public/covers', file))) {
      b.cover = '/covers/' + file;
    }
  }
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf8');

  console.log(`\nPhase 5 Results:`);
  console.log(`Downloaded: ${downloadedCount}`);
  console.log(`Already Present: ${alreadyPresentCount}`);
  console.log(`Pending / Failed: ${failed.length}`);
}

run();
