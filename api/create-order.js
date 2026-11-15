import { createRazorpayOrder } from './razorpay-service.js';
import { calculateAuthoritativeAmount } from './price-authority.js';

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed', message: 'Only POST requests are supported' });
  }

  try {
    const { bookId, bookIds, promoCode, currency = 'INR', receipt, notes } = req.body || {};

    // 🔒 SERVER-SIDE PRICE AUTHORITY: Client amount is strictly IGNORED!
    // Price is authoritatively derived from the immutable server-side catalog.
    const pricing = calculateAuthoritativeAmount({
      bookId,
      bookIds,
      promoCode,
      currency
    });

    const orderData = await createRazorpayOrder({
      amount: pricing.amount,
      currency: pricing.currency,
      receipt: receipt || `rcpt_${pricing.bookId}_${Date.now()}`,
      notes: {
        ...(notes || {}),
        bookId: pricing.bookId,
        bookTitle: pricing.bookTitle,
        promoCode: pricing.promoCode || 'none',
        verifiedByServer: 'true'
      }
    });

    return res.status(200).json({
      ...orderData,
      authoritativePrice: pricing.amount,
      appliedDiscount: pricing.appliedDiscount,
      bookId: pricing.bookId
    });
  } catch (error) {
    console.error('[API Create Order Error]:', error.message);
    const statusCode = error.statusCode || 400;
    return res.status(statusCode).json({
      error: error.name || 'OrderCreationError',
      message: error.message || 'Failed to create Razorpay order',
    });
  }
}
