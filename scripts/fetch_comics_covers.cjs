const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

function getJson(url) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 LireaComics/1.0' }, timeout: 10000 }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { resolve(null); }
      });
    }).on('error', reject);
  });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const proto = url.startsWith('https') ? https : http;
    proto.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 10000 }, res => {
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
        if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) resolve(true);
        else reject(new Error('Too small'));
      });
    }).on('error', reject);
  });
}

async function run() {
  if (fs.existsSync('test_crane.jpg')) {
    fs.copyFileSync('test_crane.jpg', 'public/covers/bestseller-373.jpg');
    fs.copyFileSync('test_crane.jpg', 'covers/bestseller-373.jpg');
    console.log('Fixed 373 Line and Form');
  }

  const comics = [
    { num: 379, query: 'Planet Comics' },
    { num: 380, query: 'Space Detective' },
    { num: 381, query: 'Mystery in Space' },
    { num: 382, query: 'Captain Science' },
    { num: 383, query: 'Space Squadron' },
    { num: 384, query: 'Out of This World Charlton' },
    { num: 385, query: 'Strange Worlds Avon' },
    { num: 386, query: 'Space Adventures Charlton' },
    { num: 387, query: 'Lars of Mars' },
    { num: 388, query: 'Rocketman' },
    { num: 389, query: 'Spaceman Harvey' },
    { num: 390, query: 'Flying Saucers Dell' },
    { num: 391, query: 'Atomic War Ace' },
    { num: 392, query: 'The Beyond Ace Magazines' },
    { num: 394, query: 'Chamber of Chills' },
    { num: 395, query: 'Adventures into the Unknown' },
    { num: 396, query: 'Dark Mysteries' },
    { num: 397, query: 'Haunted Thrills' },
    { num: 398, query: 'Tomb of Terror' },
    { num: 399, query: 'Ghost Comics' },
    { num: 400, query: 'Web of Mystery' }
  ];

  for (const c of comics) {
    const filename = 'bestseller-' + c.num + '.jpg';
    const dest1 = path.resolve('public/covers', filename);
    const dest2 = path.resolve('covers', filename);

    const q = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(c.query) + '+AND+mediatype:(texts)&fl[]=identifier,title&rows=3&output=json';
    try {
      const res = await getJson(q);
      let found = false;
      if (res && res.response && res.response.docs && res.response.docs.length > 0) {
        for (const doc of res.response.docs) {
          const imgUrl = 'https://archive.org/services/img/' + doc.identifier;
          try {
            await download(imgUrl, dest1);
            fs.copyFileSync(dest1, dest2);
            console.log('[' + c.num + '] Downloaded ' + c.query + ' from ' + doc.identifier);
            found = true;
            break;
          } catch (e) {}
        }
      }
      if (!found) {
        const q2 = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(c.query) + '&fl[]=identifier,title&rows=3&output=json';
        const res2 = await getJson(q2);
        if (res2 && res2.response && res2.response.docs) {
          for (const doc of res2.response.docs) {
            const imgUrl = 'https://archive.org/services/img/' + doc.identifier;
            try {
              await download(imgUrl, dest1);
              fs.copyFileSync(dest1, dest2);
              console.log('[' + c.num + '] Fallback downloaded ' + c.query + ' from ' + doc.identifier);
              found = true;
              break;
            } catch (e) {}
          }
        }
      }
      if (!found) console.log('[' + c.num + '] No cover found for ' + c.query);
    } catch (err) {
      console.log('[' + c.num + '] Error querying ' + c.query + ': ' + err.message);
    }
  }

  // Ensure catalog covers paths are set to /covers/bestseller-{num}.jpg
  const catalogPath = path.resolve('public/lirea_master_catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  for (let num = 301; num <= 400; num++) {
    const book = catalog.find(b => b.number === num);
    if (book) {
      book.cover = '/covers/bestseller-' + num + '.jpg';
    }
  }
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf8');
  console.log('Updated catalog for Phase 4!');
}

run();
