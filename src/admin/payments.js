/**
 * Liréa Books — Payment Ledger, Gateway Config & 1-Click Unlock
 * Admin controls for merchant UPI ID, QR Code assets, live transaction ledger,
 * instant 1-click book unlocking, and automated digital PDF/print invoices.
 */

import { supabase } from '../lib/supabase.js';

/**
 * Fetches merchant payment settings
 */
export async function getPaymentSettings() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('payment_settings')
        .select('*')
        .eq('id', 'primary')
        .single();

      if (!error && data) return data;
    } catch (e) {
      console.warn('[Payments] Settings query fallback', e);
    }
  }

  return {
    id: 'primary',
    upi_id: 'lireabooks@okaxis',
    upi_qr_url: null,
    razorpay_active: true,
    stripe_active: false,
    webhook_status: 'healthy'
  };
}

/**
 * Updates merchant payment settings
 */
export async function updatePaymentSettings(updates) {
  if (!supabase) return updates;

  const { data, error } = await supabase
    .from('payment_settings')
    .upsert({
      id: 'primary',
      ...updates,
      updated_at: new Date().toISOString()
    })
    .select();

  if (error) throw new Error(error.message);
  return data;
}

/**
 * Uploads a merchant UPI QR code image to 'payment-assets' bucket
 */
export async function uploadPaymentQRImage(file) {
  if (!file) throw new Error('No QR image file selected.');
  if (!supabase) throw new Error('Supabase client is not connected.');

  const fileExt = file.name.split('.').pop() || 'png';
  const filePath = `merchant-upi-qr-${Date.now()}.${fileExt}`;

  const { error: uploadErr } = await supabase.storage
    .from('payment-assets')
    .upload(filePath, file, {
      upsert: true,
      cacheControl: '3600'
    });

  if (uploadErr) throw new Error(`QR upload failed: ${uploadErr.message}`);

  const { data: publicUrlData } = supabase.storage
    .from('payment-assets')
    .getPublicUrl(filePath);

  const qrUrl = publicUrlData?.publicUrl;
  await updatePaymentSettings({ upi_qr_url: qrUrl });

  return qrUrl;
}

/**
 * Fetches transactions with optional filter
 */
export async function fetchTransactions(filter = 'all') {
  if (supabase) {
    try {
      let query = supabase
        .from('transactions')
        .select('*')
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;
      if (!error && data) return data;
    } catch (e) {
      console.warn('[Payments] Transactions fetch fallback', e);
    }
  }

  // Fallback demo ledger data
  return [
    {
      id: 'tx-1001-mock',
      buyer_name: 'Aarav Sharma',
      buyer_email: 'aarav.sharma@gmail.com',
      book_id: 'think-and-grow-rich',
      amount_inr: 299,
      utr_or_ref_id: 'UTR492817294821',
      payment_method: 'UPI',
      status: 'pending',
      unlocked: false,
      invoice_no: 'INV-2026-0042',
      created_at: new Date(Date.now() - 15 * 60 * 1000).toISOString()
    },
    {
      id: 'tx-1002-mock',
      buyer_name: 'Priya Patel',
      buyer_email: 'priya.patel@gmail.com',
      book_id: 'the-art-of-public-speaking',
      amount_inr: 349,
      utr_or_ref_id: 'pay_rzp_994182914',
      payment_method: 'Razorpay',
      status: 'verified',
      unlocked: true,
      invoice_no: 'INV-2026-0041',
      created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  ];
}

/**
 * 1-Click Manual Book Unlocking
 * Flips transaction status to 'verified' and unlocked to true,
 * and inserts a row into public.purchases for the user.
 */
export async function unlockTransaction(transactionId) {
  if (!transactionId) throw new Error('Transaction ID is required');

  if (supabase) {
    // 1. Update transaction
    const { data: tx, error: txErr } = await supabase
      .from('transactions')
      .update({
        status: 'verified',
        unlocked: true,
        reviewed_at: new Date().toISOString()
      })
      .eq('id', transactionId)
      .select()
      .single();

    if (txErr) throw new Error(`Unlock failed: ${txErr.message}`);

    // 2. Insert into purchases table to grant immediate reader access
    if (tx && tx.user_id && tx.book_id) {
      await supabase
        .from('purchases')
        .upsert({
          user_id: tx.user_id,
          book_id: tx.book_id,
          created_at: new Date().toISOString()
        });
    }

    return tx;
  }

  return { id: transactionId, status: 'verified', unlocked: true };
}

/**
 * Subscribes to real-time transaction updates
 */
export function subscribeTransactionsRealtime(onNewOrUpdatedTx) {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('transactions-realtime-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'transactions' },
      (payload) => {
        if (onNewOrUpdatedTx) {
          onNewOrUpdatedTx(payload.eventType, payload.new || payload.old);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Generates and triggers download/print of a branded digital invoice
 */
export function generateDigitalInvoice(tx) {
  if (!tx) return;

  const invoiceWindow = window.open('', '_blank');
  if (!invoiceWindow) {
    alert('Please allow pop-ups to view and download the invoice.');
    return;
  }

  const invoiceNo = tx.invoice_no || `INV-LIR-${Date.now().toString().slice(-6)}`;
  const dateStr = new Date(tx.created_at || Date.now()).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Liréa Books — Tax Invoice ${invoiceNo}</title>
      <style>
        body {
          font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
          margin: 0; padding: 40px; color: #111827; background: #fff;
        }
        .invoice-card {
          max-width: 680px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px;
          padding: 36px; box-shadow: 0 4px 20px rgba(0,0,0,0.06);
        }
        .header {
          display: flex; justify-content: space-between; align-items: flex-start;
          border-bottom: 2px solid #f25c05; padding-bottom: 20px; margin-bottom: 24px;
        }
        .brand { font-size: 24px; font-weight: 800; color: #111827; }
        .brand span { color: #f25c05; }
        .meta { text-align: right; font-size: 13px; color: #4b5563; }
        .details-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 28px;
          font-size: 14px;
        }
        .box { background: #f9fafb; padding: 14px 18px; border-radius: 8px; }
        .box h4 { margin: 0 0 6px; font-size: 13px; text-transform: uppercase; color: #6b7280; }
        table {
          width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;
        }
        th {
          background: #f3f4f6; text-align: left; padding: 10px 14px; font-size: 12px;
          text-transform: uppercase; color: #374151;
        }
        td { padding: 12px 14px; border-bottom: 1px solid #e5e7eb; }
        .total-row td { font-weight: 800; font-size: 16px; border-top: 2px solid #111827; }
        .badge {
          display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 12px;
          font-weight: 700; background: #dcfce7; color: #15803d;
        }
        .footer {
          margin-top: 32px; text-align: center; font-size: 12px; color: #9ca3af;
          border-top: 1px solid #e5e7eb; padding-top: 16px;
        }
        @media print {
          body { padding: 0; }
          .invoice-card { border: none; box-shadow: none; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="invoice-card">
        <div class="no-print" style="margin-bottom: 20px; text-align: right;">
          <button onclick="window.print()" style="
            background: #f25c05; color: #fff; border: none; padding: 8px 18px;
            border-radius: 6px; font-weight: 700; cursor: pointer;
          ">🖨️ Print / Save as PDF</button>
        </div>

        <div class="header">
          <div>
            <div class="brand">Liréa<span>Books</span></div>
            <div style="font-size: 13px; color: #6b7280; margin-top: 4px;">Digital Literature Sanctuary &amp; Collector Editions</div>
          </div>
          <div class="meta">
            <div style="font-size: 18px; font-weight: 800; color: #111827;">TAX INVOICE</div>
            <div>Invoice No: <strong>${invoiceNo}</strong></div>
            <div>Date: ${dateStr}</div>
            <div style="margin-top: 6px;"><span class="badge">PAID &amp; VERIFIED</span></div>
          </div>
        </div>

        <div class="details-grid">
          <div class="box">
            <h4>Billed To</h4>
            <div style="font-weight: 700;">${tx.buyer_name || 'Valued Sanctuary Reader'}</div>
            <div>${tx.buyer_email || 'Verified Account'}</div>
          </div>
          <div class="box">
            <h4>Payment Method</h4>
            <div style="font-weight: 700;">${tx.payment_method || 'UPI / Gateway'}</div>
            <div>Ref / UTR: ${tx.utr_or_ref_id || 'N/A'}</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item / Edition Description</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${tx.book_id ? tx.book_id.replace(/-/g, ' ').toUpperCase() : 'LIRÉA MASTER COLLECTOR EDITION'}</strong>
                <div style="font-size: 12px; color: #6b7280;">Unabridged Master Digital Edition with Lifetime Reader Access</div>
              </td>
              <td style="text-align: center;">1</td>
              <td style="text-align: right;">₹${tx.amount_inr || 299}</td>
            </tr>
            <tr class="total-row">
              <td colspan="2">Total Amount Paid</td>
              <td style="text-align: right;">₹${tx.amount_inr || 299}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          This is an official computer-generated receipt from Liréa Books Sanctuary. Digital edition is permanently unlocked on your account.
        </div>
      </div>
    </body>
    </html>
  `;

  invoiceWindow.document.write(html);
  invoiceWindow.document.close();
}
