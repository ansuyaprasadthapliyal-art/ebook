import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

// Ensure .env is loaded
dotenv.config();

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    const error = new Error('Razorpay API credentials missing. Ensure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set in environment.');
    error.statusCode = 401;
    throw error;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

/**
 * Creates a Razorpay order
 * @param {Object} params
 * @param {number} params.amount - Amount in paise (minimum 100 paise)
 * @param {string} [params.currency='INR'] - Currency code (e.g., 'INR')
 * @param {string} [params.receipt] - Optional receipt identifier
 * @param {Object} [params.notes] - Optional metadata notes
 * @returns {Promise<{order_id: string, amount: number, currency: string}>}
 */
export async function createRazorpayOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const numericAmount = Number(amount);

  // Validation: Amount must be an integer >= 100 paise
  if (!numericAmount || isNaN(numericAmount) || numericAmount < 100 || !Number.isInteger(numericAmount)) {
    const error = new Error('Invalid amount: Amount must be an integer and at least 100 paise (₹1.00)');
    error.statusCode = 400;
    throw error;
  }

  const razorpay = getRazorpayInstance();

  const options = {
    amount: numericAmount,
    currency: (currency || 'INR').toUpperCase(),
    receipt: receipt || `rcpt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    payment_capture: 1,
    notes: {
      platform: 'Liréa Books Digital Sanctuary',
      ...notes,
    },
  };

  try {
    const order = await razorpay.orders.create(options);
    return {
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID?.trim() || 'rzp_live_TvftUjJp7RHhz6',
    };
  } catch (err) {
    const statusCode = err.statusCode || (err.error && err.error.code === 'BAD_REQUEST_ERROR' ? 400 : 500);
    const error = new Error(err.error?.description || err.message || 'Razorpay order creation failed');
    error.statusCode = statusCode;
    error.details = err;
    throw error;
  }
}

/**
 * Verifies Razorpay payment signature
 * @param {Object} params
 * @param {string} params.razorpay_order_id
 * @param {string} params.razorpay_payment_id
 * @param {string} params.razorpay_signature
 * @returns {{success: boolean, statusCode: number, message: string}}
 */
export function verifyRazorpaySignature({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keySecret) {
    return {
      success: false,
      statusCode: 401,
      message: 'Server configuration error: RAZORPAY_KEY_SECRET not set',
    };
  }

  // Missing fields check
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return {
      success: false,
      statusCode: 400,
      message: 'Missing required payment verification fields (order_id, payment_id, or signature)',
    };
  }

  // Algorithm: HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET)
  const body = `${razorpay_order_id}|${razorpay_payment_id}`;
  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body)
    .digest('hex');

  // Secure constant-time comparison
  let signaturesMatch = false;
  try {
    const genBuf = Buffer.from(generatedSignature, 'utf8');
    const recBuf = Buffer.from(razorpay_signature, 'utf8');
    if (genBuf.length === recBuf.length) {
      signaturesMatch = crypto.timingSafeEqual(genBuf, recBuf);
    }
  } catch (_) {
    signaturesMatch = false;
  }

  if (!signaturesMatch) {
    return {
      success: false,
      statusCode: 400,
      message: 'Invalid payment signature. Verification failed.',
    };
  }

  return {
    success: true,
    statusCode: 200,
    message: 'Payment signature verified successfully',
  };
}
