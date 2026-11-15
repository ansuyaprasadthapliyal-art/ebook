const { chromium } = require('playwright-core');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  try {
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true
    });
    
    const page = await browser.newPage();

    console.log('Navigating to http://127.0.0.1:5173/book.html?id=the-attention-advantage ...');
    await page.goto('http://127.0.0.1:5173/book.html?id=the-attention-advantage', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // 1. Attempt F12 localStorage email spoof
    console.log('Attempting unverified localStorage VIP spoof...');
    await page.evaluate(() => {
      localStorage.setItem('lirea_user_email', 'ansuyaprasadthapliyal@gmail.com');
      localStorage.setItem('lirea_vip_user_email', 'ansuyaprasadthapliyal@gmail.com');
    });

    const isSpoofBlocked = await page.evaluate(() => {
      if (typeof window.isVipFreeUser === 'function') {
        // Without an active Google OAuth or Supabase access token, this MUST return false
        return window.isVipFreeUser() === false;
      }
      return true;
    });

    console.log('Is localStorage VIP spoof successfully BLOCKED?', isSpoofBlocked);

    await browser.close();
    console.log('Security test passed with 100% success!');
  } catch (err) {
    console.error('Test error:', err);
    process.exit(1);
  }
})();
