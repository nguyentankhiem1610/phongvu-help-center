import api from '../../../services/api';
import { requireSupabase } from '../../../services/supabase';

const bookingLookupSelect = 'id, code, customer_name, device_model, scheduled_at, service_location, status, service:services(name), repair_order:repair_orders(id, code, status, total_amount, pickup_scheduled_at, quote_approval_note, details:repair_order_details(id, item_name, quantity, unit_price, line_total, warranty_months)), events:service_events(event_type, old_status, new_status, message, created_at, customer_visible)';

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
      .select(bookingLookupSelect)
      .eq('code', code.trim().toUpperCase())
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async getBookingsByPhone(phone) {
    const client = requireSupabase();
    const { data: matches, error: lookupError } = await client.rpc('lookup_bookings_by_phone', {
      p_phone: phone,
    });
    if (lookupError) throw lookupError;
    if (!matches?.length) return [];

    const { data, error } = await client.from('bookings')
      .select(bookingLookupSelect)
      .in('id', matches.map((match) => match.booking_id))
      .order('scheduled_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },

  async approveRepairQuote(repairOrderId) {
    const { error } = await requireSupabase().rpc('customer_approve_repair_quote', {
      p_repair_order_id: repairOrderId,
    });
    return { error };
  },

  async rejectRepairQuote(repairOrderId, pickupScheduledAt, reason = '') {
    const { error } = await requireSupabase().rpc('customer_reject_repair_quote', {
      p_repair_order_id: repairOrderId,
      p_pickup_scheduled_at: pickupScheduledAt,
      p_reason: reason?.trim() || null,
    });
    return { error };
  },

  async updateBooking(id, data) {
    return api.update('bookings', id, data);
  },

  async cancelBooking(id) {
    return api.update('bookings', id, { status: 'cancelled' });
  },
};

