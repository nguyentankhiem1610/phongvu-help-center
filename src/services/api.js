import { requireSupabase } from './supabase';

const api = {
  async get(table, query = {}) {
    let request = requireSupabase().from(table).select(query.select || '*');
    if (query.filters) {
      query.filters.forEach(({ column, operator, value }) => {
        request = request.filter(column, operator, value);
      });
    }
    const { data, error } = await request;
    if (error) throw error;
    return data;
  },

  async insert(table, data) {
    const { data: result, error } = await requireSupabase().from(table).insert(data).select();
    if (error) throw error;
    return result;
  },

  async update(table, id, data) {
    const { data: result, error } = await requireSupabase().from(table).update(data).eq('id', id).select();
    if (error) throw error;
    return result;
  },

  async delete(table, id) {
    const { error } = await requireSupabase().from(table).delete().eq('id', id);
    if (error) throw error;
  },
};

export default api;

