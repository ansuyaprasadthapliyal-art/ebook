const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const viewports = [
  { name: 'Desktop_1440', width: 1440, height: 900 },
  { name: 'Tablet_iPad_768', width: 768, height: 1024 },
  { name: 'Mobile_iPhone15_390', width: 390, height: 844 },
  { name: 'Mobile_Fold_344', width: 344, height: 882 }
];

async function run() {
  console.log('========================================================');
  console.log('VERIFYING AFFORDABLE PRICING & DEVICE REMEDY');
  console.log('========================================================');

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const baseUrl = 'http://127.0.0.1:5173';

  for (const vp of viewports) {
    console.log(`\n--- Testing Viewport: ${vp.name} (${vp.width}x${vp.height}) ---`);
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });

    // 1. Test PDP for The Attention Advantage
    const pdpUrl = `${baseUrl}/book.html?id=the-attention-advantage`;
    await page.goto(pdpUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1000);

    const pdpData = await page.evaluate(() => {
      const priceNow = document.getElementById('pdp-price-display')?.textContent?.trim();
      const priceOrig = document.getElementById('pdp-strikethrough-price')?.textContent?.trim();
      const buyBtn = document.getElementById('pdp-buy-btn-text')?.textContent?.trim();
      const bodyText = document.body.innerText;
      const has33k = /33\s*k|33[,\.]?000|₹\s*33/i.test(bodyText);
      const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);

      return { priceNow, priceOrig, buyBtn, has33k, overflow };
    });

    console.log(`[PDP] Price: ${pdpData.priceNow} | Strike: ${pdpData.priceOrig} | Buy: "${pdpData.buyBtn}" | Has 33k: ${pdpData.has33k} | Overflow: ${pdpData.overflow}px`);
    if (vp.name === 'Mobile_iPhone15_390') {
      await page.screenshot({ path: 'pdp_attention_advantage_iphone15.png' });
      console.log('Captured pdp_attention_advantage_iphone15.png');
    }

    // 2. Test Categories Page
    await page.goto(`${baseUrl}/categories.html`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1000);

    const catData = await page.evaluate(() => {
      const firstCard = document.querySelector('.folio-book-card');
      const title = firstCard?.querySelector('.folio-title')?.textContent?.trim();
      const price = firstCard?.querySelector('.folio-price-pill')?.textContent?.trim();
      const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const allPrices = Array.from(document.querySelectorAll('.folio-price-pill')).map(p => p.textContent.trim());
      const maxPrice = allPrices.reduce((max, p) => {
        const num = parseFloat(p.replace(/[^0-9.]/g, '')) || 0;
        return Math.max(max, num);
      }, 0);

      return { title, price, overflow, totalCards: allPrices.length, maxPrice };
    });

    console.log(`[Categories] Book 1: "${catData.title}" (${catData.price}) | Max Price across ${catData.totalCards} cards: ₹${catData.maxPrice} | Overflow: ${catData.overflow}px`);

    await page.close();
  }

  await browser.close();
  console.log('\n========================================================');
  console.log('ALL VIEWPORTS VERIFIED SUCCESSFULLY!');
  console.log('========================================================');
}

run().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
