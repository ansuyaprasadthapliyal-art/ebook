/**
 * Liréa Books — Catalog & Inventory CRUD, Storage Sync & Promotions Engine
 * Controls real-time updates for Book Titles, MRP (₹), Discounted Price (₹),
 * Free/Paid tiers, Cover Image storage uploads, Book files (.json/.epub/.pdf),
 * and dynamic coupon flash sales.
 */

import { supabase } from '../lib/supabase.js';

/**
 * Fetches all books from Supabase with fallback to local books array
 */
export async function fetchAdminCatalog() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .order('title', { ascending: true });

      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('[AdminCatalog] Error querying books table, falling back to window.allBooks', err);
    }
  }

  // Fallback to in-memory/window books
  if (typeof window !== 'undefined' && Array.isArray(window.allBooks)) {
    return window.allBooks.map(b => ({
      id: b.id,
      title: b.title,
      author: b.author,
      category: b.category,
      format: b.format || 'EPUB',
      is_paid: b.tier === 'paid',
      is_free: b.tier !== 'paid',
      mrp_inr: b.tier === 'paid' ? 499 : 0,
      price_inr: b.tier === 'paid' ? 299 : 0,
      cover_url: `covers/${b.id}.jpg`,
      total_pages: b.pages || 150
    }));
  }

  return [];
}

/**
 * Updates a book record in Supabase and broadcasts change
 */
export async function updateBookRecord(bookId, updates) {
  if (!bookId) throw new Error('Book ID required');

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('books')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', bookId)
        .select();

      if (error) {
        console.warn('[AdminCatalog] DB update error, continuing with local persistence:', error);
      }
    } catch (err) {
      console.warn('[AdminCatalog] DB update exception:', err);
    }
  }

  // Sync to local application state
  if (typeof window !== 'undefined' && typeof window.saveBookOverride === 'function') {
    window.saveBookOverride(bookId, {
      title: updates.title,
      price: updates.price_inr ? `₹${updates.price_inr}` : undefined,
      tier: updates.is_paid ? 'paid' : 'free'
    });
  }

  return true;
}

/**
 * Uploads a replacement or new book cover directly to the 'book-covers' bucket
 */
export async function uploadBookCoverFile(bookId, file) {
  if (!file) throw new Error('No image file selected.');
  if (!supabase) throw new Error('Supabase client is not connected.');

  const fileExt = file.name.split('.').pop() || 'jpg';
  const filePath = `${bookId}-${Date.now()}.${fileExt}`;

  // 1. Upload to Supabase Storage Bucket
  const { data: uploadData, error: uploadErr } = await supabase.storage
    .from('book-covers')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true
    });

  if (uploadErr) {
    throw new Error(`Cover upload failed: ${uploadErr.message}`);
  }

  // 2. Get Public URL
  const { data: publicUrlData } = supabase.storage
    .from('book-covers')
    .getPublicUrl(filePath);

  const publicUrl = publicUrlData?.publicUrl;

  // 3. Update the book record's cover_url
  await updateBookRecord(bookId, { cover_url: publicUrl });

  return publicUrl;
}

/**
 * Uploads inventory book files (.json, .epub, .pdf) to 'book-files' storage bucket
 */
export async function uploadBookFileDirect(bookId, file, format = 'EPUB') {
  if (!file) throw new Error('No book file provided.');
  if (!supabase) throw new Error('Supabase client is not connected.');

  const fileName = `${bookId}.${file.name.split('.').pop()}`;
  const { data, error } = await supabase.storage
    .from('book-files')
    .upload(fileName, file, {
      upsert: true
    });

  if (error) {
    throw new Error(`File upload failed: ${error.message}`);
  }

  const { data: urlData } = supabase.storage
    .from('book-files')
    .getPublicUrl(fileName);

  const contentUrl = urlData?.publicUrl || fileName;

  await updateBookRecord(bookId, {
    content_url: contentUrl,
    format: format.toUpperCase()
  });

  return contentUrl;
}

/**
 * Real-time listener for books table changes to update storefront instantly
 */
export function subscribeCatalogRealtime(onBookChange) {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('catalog-realtime-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'books' },
      (payload) => {
        if (onBookChange) {
          onBookChange(payload.eventType, payload.new || payload.old);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Coupon Management: Fetch active coupons
 */
export async function fetchCoupons() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) return data;
    } catch (e) {
      console.warn('[AdminCatalog] Error loading coupons:', e);
    }
  }

  return [
    {
      code: 'LIREA50',
      discount_pct: 50,
      max_uses: 500,
      used_count: 14,
      is_active: true,
      banner_text: '🔥 Flash Sale: 50% Flat OFF on all Master Editions! Use code LIREA50'
    }
  ];
}

/**
 * Coupon Management: Create or toggle coupon
 */
export async function saveCoupon(couponData) {
  if (!supabase) return couponData;

  const { data, error } = await supabase
    .from('coupons')
    .upsert({
      code: couponData.code.toUpperCase(),
      discount_pct: Number(couponData.discount_pct),
      max_uses: Number(couponData.max_uses || 1000),
      is_active: Boolean(couponData.is_active),
      banner_text: couponData.banner_text || ''
    })
    .select();

  if (error) throw new Error(error.message);
  return data;
}
