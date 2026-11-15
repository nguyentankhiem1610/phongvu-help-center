import { requireSupabase } from '../../../services/supabase';

export const authService = {
  async login(email, password) {
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async register(email, password, metadata = {}) {
    const { data, error } = await requireSupabase().auth.signUp({
      email,
      password,
      options: { data: metadata },
    });
    if (error) throw error;
    return data;
  },

  async logout() {
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw error;
  },

  async getCurrentUser() {
    const { data: { user }, error } = await requireSupabase().auth.getUser();
    if (error) throw error;
    return user;
  },

  async getProfile(userId) {
    const { data, error } = await requireSupabase()
      .from('users')
      .select('id, full_name, email, role, is_active')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  onAuthStateChange(callback) {
    return requireSupabase().auth.onAuthStateChange(callback);
  },
};

