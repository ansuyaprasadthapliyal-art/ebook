import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRazorpayOrder, verifyRazorpaySignature } from './api/razorpay-service.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Health & Config Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Liréa Books Razorpay Gateway API',
    hasKeyId: Boolean(process.env.RAZORPAY_KEY_ID),
    hasKeySecret: Boolean(process.env.RAZORPAY_KEY_SECRET),
  });
});

app.get('/api/config', (req, res) => {
  res.json({
    keyId: process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '',
  });
});

/**
 * STEP 1: BACKEND - Create Order
 * Endpoint: POST /api/create-order
 * Request body: { amount (in paise), currency, receipt, notes }
 * Returns: { order_id, amount, currency }
 */
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount, currency = 'INR', receipt, notes } = req.body || {};

    if (!amount) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Amount is required (in paise, minimum 100 paise)',
      });
    }

    const orderData = await createRazorpayOrder({
      amount,
      currency,
      receipt,
      notes,
    });

    return res.status(200).json(orderData);
  } catch (error) {
    console.error('[Razorpay Order Creation Error]:', error.message);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error: error.name || 'OrderCreationError',
      message: error.message || 'Failed to create Razorpay order',
    });
  }
});

/**
 * STEP 3: BACKEND - Verify Signature
 * Endpoint: POST /api/verify-payment
 * Request body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 * Algorithm: HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET)
 */
app.post('/api/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};

    const verification = verifyRazorpaySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!verification.success) {
      console.warn('[Razorpay Verification Failed]:', verification.message);
      return res.status(verification.statusCode).json({
        success: false,
        message: verification.message,
      });
    }

    console.log(`[Razorpay Payment Verified]: Order ${razorpay_order_id} with Payment ${razorpay_payment_id}`);
    return res.status(200).json({
      success: true,
      message: 'Payment verified successfully',
      order_id: razorpay_order_id,
      payment_id: razorpay_payment_id,
    });
  } catch (error) {
    console.error('[Razorpay Verification Exception]:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error verifying payment',
    });
  }
});

// Serve static frontend files from 'dist' if present, otherwise project root
// Serve static frontend files from project root, then public, then dist
app.use(express.static(__dirname));
app.use(express.static(path.resolve(__dirname, 'public')));
const staticDir = path.resolve(__dirname, 'dist');
app.use(express.static(staticDir));

// Fallback for SPA routing if needed
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  const indexPath = path.join(staticDir, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) res.sendFile(path.join(__dirname, 'index.html'));
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Liréa Books Razorpay Server running on http://localhost:${PORT}`);
  console.log(`💳 Key ID configured: ${process.env.RAZORPAY_KEY_ID ? process.env.RAZORPAY_KEY_ID : 'MISSING'}`);
});
