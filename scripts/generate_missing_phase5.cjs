const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const missingList = [
  { num: 403, title: 'The Thing!', subtitle: 'Classic Charlton Comic Folio', author: 'Charlton Comics', palette: ['#1e1b4b', '#312e81', '#fbbf24'] },
  { num: 410, title: 'Headline Comics', subtitle: 'Police Casework & Mystery Chronicle', author: 'Simon & Kirby / Prize', palette: ['#1f2937', '#111827', '#f59e0b'] },
  { num: 411, title: 'Crime SuspenStories', subtitle: 'Golden Run Graphic Classic', author: 'EC Comics / Fables', palette: ['#3f1d38', '#200b1c', '#f43f5e'] },
  { num: 425, title: 'Rulah, Jungle Goddess', subtitle: 'Golden Age Illustrated Adventure', author: 'Matt Baker / Fox Feature', palette: ['#064e3b', '#022c22', '#fbbf24'] },
  { num: 430, title: 'Taanda: White Savage', subtitle: 'Pulp Jungle Chronicle', author: 'Street & Smith', palette: ['#14532d', '#052e16', '#34d399'] },
  { num: 434, title: "Ka'a'nga", subtitle: 'Lord of the Jungle', author: 'Fiction House', palette: ['#713f12', '#451a03', '#facc15'] },
  { num: 436, title: 'Wambi the Jungle Boy', subtitle: 'Vintage Safari Folio', author: 'Fiction House', palette: ['#365314', '#1a2e05', '#bef264'] },
  { num: 442, title: 'Airboy: Valkyrie', subtitle: 'Aerial Ace Chronicles', author: 'Fred Kida / Hillman', palette: ['#0f172a', '#1e293b', '#38bdf8'] },
  { num: 452, title: 'Wings Comics', subtitle: 'Eagle Squadron Folio', author: 'Fiction House', palette: ['#1e3a8a', '#172554', '#93c5fd'] },
  { num: 453, title: 'Fight Comics', subtitle: 'Tiger Squadron Chronicles', author: 'Fiction House', palette: ['#7c2d12', '#431407', '#fdba74'] },
  { num: 459, title: 'Lorna Doone', subtitle: 'Classics Illustrated Master Edition', author: 'R.D. Blackmore / Classics Illustrated', palette: ['#4c0519', '#2d030f', '#fecdd3'] },
  { num: 461, title: 'Ivanhoe', subtitle: 'Graphic Illustrated Chivalric Saga', author: 'Sir Walter Scott / Classics Illustrated', palette: ['#450a0a', '#1c0404', '#fde047'] },
  { num: 462, title: 'Tagosaku to Mokube', subtitle: 'Tokyo Kenbutsu · Meiji Graphic Art', author: 'Rakuten Kitazawa', palette: ['#1c1917', '#292524', '#f59e0b'] },
  { num: 463, title: 'Tokyo Puck', subtitle: 'Illustrated Satire & Cultural Chronicle', author: 'Rakuten Kitazawa', palette: ['#1e1b4b', '#172554', '#fbbf24'] },
  { num: 464, title: 'Shochan no Boken', subtitle: 'The Flying Cap Adventures', author: 'Katsuichi Kabashima', palette: ['#0f172a', '#1e293b', '#60a5fa'] },
  { num: 466, title: 'Chameko to Dekoboko', subtitle: 'Vintage Japanese Illustrated Folio', author: 'Ippei Okamoto', palette: ['#2e1065', '#1e1b4b', '#e879f9'] },
  { num: 468, title: 'Choju-giga', subtitle: 'The Animal Scrolls · Kyoto National Treasure', author: 'Toba Sojo (Attributed)', palette: ['#292524', '#1c1917', '#fef08a'] },
  { num: 469, title: 'Norakuro', subtitle: 'Early Recruit Adventures · Showa Classic', author: 'Suiho Tagawa', palette: ['#111827', '#1f2937', '#38bdf8'] },
  { num: 470, title: 'Boken Dankichi', subtitle: 'Island Explorer Vintage Chronicles', author: 'Keizo Shimada', palette: ['#042f2e', '#134e4a', '#2dd4bf'] },
  { num: 471, title: 'Manga Taro', subtitle: 'Early Graphic Chronicles', author: 'Ippei Okamoto', palette: ['#262626', '#171717', '#fbbf24'] },
  { num: 473, title: 'The Wormworld Saga', subtitle: 'The Journey Begins · Digital Graphic Epic', author: 'Daniel Lieske', palette: ['#022c22', '#064e3b', '#a7f3d0'] },
  { num: 474, title: 'Sintel', subtitle: 'The Graphic Novel · Open Movie Folio', author: 'Blender Open Foundation', palette: ['#431407', '#270a04', '#f97316'] },
  { num: 475, title: 'Tears of Steel', subtitle: 'Cyberpunk Chronicles · Open Vision', author: 'Blender Open Project', palette: ['#09090b', '#18181b', '#06b6d4'] },
  { num: 476, title: 'Sita Sings the Blues', subtitle: 'Graphic Vignettes & Mythic Odyssey', author: 'Nina Paley', palette: ['#3b0764', '#1e1b4b', '#f43f5e'] }
];

async function run() {
  console.log('Launching browser to synthesize luxury covers for missing 24 books...');
  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 800, height: 1200 });

  for (const item of missingList) {
    const [c1, c2, gold] = item.palette;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Playfair+Display:ital,wght@0,600;1,400&family=Plus+Jakarta+Sans:wght@500;700&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          width: 800px;
          height: 1200px;
          background: radial-gradient(circle at 50% 30%, ${c1} 0%, ${c2} 75%, #050505 100%);
          color: #fdfaf5;
          font-family: 'Cinzel', Georgia, serif;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 60px 48px;
          position: relative;
          overflow: hidden;
        }
        /* Luxury Leather & Foil Texture */
        body::before {
          content: '';
          position: absolute;
          inset: 18px;
          border: 3px solid ${gold};
          box-shadow: inset 0 0 40px rgba(0,0,0,0.7), 0 0 25px rgba(245,158,11,0.25);
          pointer-events: none;
        }
        body::after {
          content: '';
          position: absolute;
          inset: 28px;
          border: 1px dashed rgba(254, 243, 199, 0.45);
          pointer-events: none;
        }
        .header-badge {
          text-align: center;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 4px;
          color: ${gold};
          text-transform: uppercase;
          margin-top: 20px;
        }
        .ornament {
          display: block;
          margin: 16px auto;
          width: 140px;
          height: 2px;
          background: linear-gradient(90deg, transparent, ${gold}, transparent);
        }
        .title-box {
          text-align: center;
          margin: auto 0;
          padding: 0 20px;
        }
        .title {
          font-size: 46px;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: 1px;
          color: #ffffff;
          text-shadow: 0 4px 20px rgba(0,0,0,0.8), 0 0 30px ${gold}33;
          margin-bottom: 24px;
        }
        .subtitle {
          font-family: 'Playfair Display', Georgia, serif;
          font-style: italic;
          font-size: 22px;
          line-height: 1.4;
          color: ${gold};
          margin-bottom: 16px;
        }
        .footer-box {
          text-align: center;
          margin-bottom: 24px;
        }
        .author-label {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 11px;
          letter-spacing: 3px;
          color: #94a3b8;
          text-transform: uppercase;
          margin-bottom: 8px;
        }
        .author {
          font-size: 24px;
          font-weight: 700;
          letter-spacing: 1.5px;
          color: #f1f5f9;
        }
        .seal {
          display: inline-block;
          margin-top: 18px;
          padding: 6px 18px;
          border: 1px solid ${gold}66;
          border-radius: 999px;
          font-size: 11px;
          letter-spacing: 2.5px;
          color: ${gold};
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div>
        <div class="header-badge">✦ Liréa Graphic Sanctuary ✦</div>
        <div class="ornament"></div>
      </div>
      <div class="title-box">
        <h1 class="title">${item.title}</h1>
        <div class="subtitle">${item.subtitle}</div>
        <div class="ornament"></div>
      </div>
      <div class="footer-box">
        <div class="author-label">Original Masterwork Edition</div>
        <div class="author">${item.author}</div>
        <div class="seal">Volume ${item.num} · Archive Folio</div>
      </div>
    </body>
    </html>
    `;

    await page.setContent(html);
    await page.waitForTimeout(100);

    const filename = 'bestseller-' + item.num + '.jpg';
    const dest1 = path.resolve('public/covers', filename);
    const dest2 = path.resolve('covers', filename);

    await page.screenshot({ path: dest1, type: 'jpeg', quality: 90 });
    fs.copyFileSync(dest1, dest2);
    console.log(`Generated luxury jacket [${item.num}] ${item.title}`);
  }

  await browser.close();

  // Update catalog
  const catalogPath = path.resolve('public/lirea_master_catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  for (let num = 401; num <= 500; num++) {
    const book = catalog.find(b => b.number === num);
    if (book) {
      book.cover = '/covers/bestseller-' + num + '.jpg';
    }
  }
  fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2), 'utf8');
  console.log('Phase 5 covers completely updated in catalog and on disk!');
}

run();
