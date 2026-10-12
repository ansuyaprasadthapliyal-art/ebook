/**
 * Supabase Client Initialization (Liréa Books)
 * Initialized with public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 * Configured for Google OAuth / ID Token session persistence and URL callback detection.
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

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
}
