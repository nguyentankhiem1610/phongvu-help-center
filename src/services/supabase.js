import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const REMEMBER_PREFERENCE_KEY = 'pv_remember_me';

export function getRememberPreference() {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(REMEMBER_PREFERENCE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setAuthPersistence(remember) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REMEMBER_PREFERENCE_KEY, remember ? 'true' : 'false');
    const staleStorage = remember ? window.sessionStorage : window.localStorage;
    Object.keys(staleStorage)
      .filter((key) => key.startsWith('sb-'))
      .forEach((key) => staleStorage.removeItem(key));
  } catch {
    // Ignore storage access errors in restricted browser modes
  }
}

const authStorage = {
  getItem(key) {
    if (typeof window === 'undefined') return null;
    try {
      if (getRememberPreference()) {
        return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
      }
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    if (typeof window === 'undefined') return;
    try {
      const remember = getRememberPreference();
      const target = remember ? window.localStorage : window.sessionStorage;
      const other = remember ? window.sessionStorage : window.localStorage;
      target.setItem(key, value);
      other.removeItem(key);
    } catch {
      // Ignore storage access errors in restricted browser modes
    }
  },
  removeItem(key) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage access errors in restricted browser modes
    }
  },
};

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);
export const supabase = supabaseConfigured
  ? createClient(supabaseUrl, supabasePublicKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: authStorage,
      },
    })
  : null;

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Thiếu cấu hình Supabase. Hãy điền VITE_SUPABASE_URL và VITE_SUPABASE_PUBLISHABLE_KEY trong .env.local rồi khởi động lại ứng dụng.');
  }
  return supabase;
}
