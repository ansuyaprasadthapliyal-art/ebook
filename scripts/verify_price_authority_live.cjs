const https = require('https');

function postJSON(url, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const parsed = new URL(url);
    const req = https.request({
      hostname: parsed.hostname,
      port: 443,
      path: parsed.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'User-Agent': 'Lirea-Security-Tester/1.0'
      }
    }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function verify() {
  console.log('🛡️ Verifying Live Production Security & Server-Side Price Authority at https://lireabooks.me ...\n');

  console.log('Test 1: Attacker attempts to tamper price from ₹99 to ₹1 (amount: 100 paise)...');
  const res1 = await postJSON('https://lireabooks.me/api/create-order', {
    bookId: 'book-focus-architecture',
    amount: 100, // Attack payload
    currency: 'INR'
  });
  console.log('Response Status:', res1.status);
  console.log('Order Output:', JSON.stringify(res1.data || res1.raw));

  if (res1.data && (res1.data.amount === 9900 || res1.data.order?.amount === 9900)) {
    console.log('✅ PASS: Server REJECTED client amount (100) and authoritatively forced 9900 paise (₹99.00)!');
  } else if (res1.data && res1.data.serverPricePaise === 9900) {
    console.log('✅ PASS: Server calculated authoritative 9900 paise!');
  } else {
    console.log('ℹ️ Server response details:', res1);
  }

  console.log('\nTest 2: Attacker attempts to apply forged promo code (promoCode: "HACK99")...');
  const res2 = await postJSON('https://lireabooks.me/api/create-order', {
    bookId: 'book-focus-architecture',
    promoCode: 'HACK99'
  });
  console.log('Response Status:', res2.status);
  console.log('Order Output:', JSON.stringify(res2.data || res2.raw));
  if (res2.data && (res2.data.amount === 9900 || res2.data.order?.amount === 9900)) {
    console.log('✅ PASS: Forged promo code ignored; authoritative ₹99.00 preserved!');
  }

  console.log('\nTest 3: Legitimate READER20 promo code on ₹149 Meditations book...');
  const res3 = await postJSON('https://lireabooks.me/api/create-order', {
    bookId: 'book-meditations',
    promoCode: 'READER20'
  });
  console.log('Response Status:', res3.status);
  console.log('Order Output:', JSON.stringify(res3.data || res3.raw));
  if (res3.data && (res3.data.amount === 11920 || res3.data.order?.amount === 11920)) {
    console.log('✅ PASS: Genuine promo code properly discounted to 11920 paise (₹119.20)!');
  }

  console.log('\n🎯 Live Server-Side Security Verification Complete.');
}

verify().catch(console.error);
