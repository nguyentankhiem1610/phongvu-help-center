import api from '../../../services/api';
import { requireSupabase } from '../../../services/supabase';

export const bookingService = {
  async createBooking(bookingData) {
    const { data, error } = await requireSupabase()
      .from('bookings')
      .insert(bookingData)
      .select('id, code')
      .single();
    if (error) throw error;
    return data;
  },

  async getBookings(filters = {}) {
    return api.get('bookings', {
      select: 'id, code, customer_id, customer_name, email, phone_number, service_id, device_model, scheduled_at, status, created_at, service:services(name)',
      filters,
    });
  },

  async getBookingById(id) {
    return api.get('bookings', {
      filters: [{ column: 'id', operator: 'eq', value: id }],
    });
  },

  async getBookingByCode(code) {
    const { data, error } = await requireSupabase()
      .from('bookings')
      .select('id, code, customer_name, device_model, scheduled_at, service_location, status, service:services(name), events:service_events(event_type, old_status, new_status, message, created_at, customer_visible)')
      .eq('code', code.trim().toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async updateBooking(id, data) {
    return api.update('bookings', id, data);
  },

  async cancelBooking(id) {
    return api.update('bookings', id, { status: 'cancelled' });
  },
};

