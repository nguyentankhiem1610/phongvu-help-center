import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);
export const supabase = supabaseConfigured ? createClient(supabaseUrl, supabasePublicKey) : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Thiếu cấu hình Supabase. Hãy điền VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY trong .env.local rồi khởi động lại ứng dụng.');
  }
  return supabase;
}

