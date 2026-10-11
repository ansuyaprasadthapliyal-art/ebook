/**
 * Supabase Client Initialization (Liréa Books)
 * Initialized with public VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
 * NOTE: Not yet hooked into reader UI (Phase 0 Refactor Only).
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
