/**
 * Supabase Client Initialization (Liréa Books)
 * Initialized with public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 * Configured for Google OAuth / ID Token session persistence and URL callback detection.
 */
import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://sftskqdgtwllhjtikmeo.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_X5iWmXcz4yd7LIz6OKAciQ_fz8PfSyo';

const supabaseUrl = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || DEFAULT_SUPABASE_URL;
const supabaseAnonKey = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || DEFAULT_SUPABASE_ANON_KEY;

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'lirea_supabase_auth_token_v1'
      }
    })
  : null;

if (typeof window !== 'undefined') {
  window.__lireaSupabase = supabase;
  if (supabase) {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data || !data.session) return;
      try {
        const { data: rows } = await supabase.from('purchases').select('book_id');
        if (Array.isArray(rows) && rows.length > 0) {
          const existing = JSON.parse(localStorage.getItem('lirea_purchased_books_v1') || '[]');
          const merged = Array.from(new Set([...(Array.isArray(existing) ? existing : []), ...rows.map(r => r.book_id)]));
          localStorage.setItem('lirea_purchased_books_v1', JSON.stringify(merged));
        }
      } catch (_) {}
    }).catch(() => {});
  }
}
