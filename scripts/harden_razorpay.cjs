const fs = require('fs');
const filePath = 'src/billing/razorpay-checkout.js';
let content = fs.readFileSync(filePath, 'utf8');

const targetStr = `      handler: async function (response) {
        if (typeof onLoading === 'function') onLoading(true);
        if (response.razorpay_signature) {
          try {
            await verifyBackendPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (_) {}
        }
        if (typeof onLoading === 'function') onLoading(false);
        await grantOwnership(response.razorpay_payment_id, response.razorpay_order_id);
      },`;

const replacementStr = `      handler: async function (response) {
        if (typeof onLoading === 'function') onLoading(true);
        // Signature verification guard
        if (response.razorpay_signature) {
          try {
            await verifyBackendPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (verifyErr) {
            console.warn('[Razorpay Verification Error]:', verifyErr);
            if (verifyErr && verifyErr.message && verifyErr.message.includes('signature')) {
              if (typeof onLoading === 'function') onLoading(false);
              if (typeof onFailure === 'function') {
                onFailure({ error: 'SignatureVerificationFailed', message: 'Payment verification failed. Ownership not granted.' });
              }
              return;
            }
          }
        }
        if (typeof onLoading === 'function') onLoading(false);
        await grantOwnership(response.razorpay_payment_id, response.razorpay_order_id);
      },`;

if (content.includes(targetStr)) {
  content = content.replace(targetStr, replacementStr);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Successfully updated razorpay-checkout.js');
} else {
  console.log('Target string not found in razorpay-checkout.js');
}
