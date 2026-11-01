import { createRazorpayOrder } from './razorpay-service.js';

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
    const { amount, currency = 'INR', receipt, notes } = req.body || {};

    if (!amount) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Amount is required in paise (minimum 100 paise)',
      });
    }

    const orderData = await createRazorpayOrder({ amount, currency, receipt, notes });
    return res.status(200).json(orderData);
  } catch (error) {
    console.error('[API Create Order Error]:', error.message);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error: error.name || 'OrderCreationError',
      message: error.message || 'Failed to create Razorpay order',
    });
  }
}
