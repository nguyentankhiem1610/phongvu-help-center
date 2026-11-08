import api from '../../services/api';

export const bookingService = {
  async createBooking(bookingData) {
    return api.insert('bookings', bookingData);
  },

  async getBookings(filters = {}) {
    return api.get('bookings', { filters });
  },

  async getBookingById(id) {
    return api.get('bookings', {
      filters: [{ column: 'id', operator: 'eq', value: id }],
    });
  },

  async updateBooking(id, data) {
    return api.update('bookings', id, data);
  },

  async cancelBooking(id) {
    return api.update('bookings', id, { status: 'cancelled' });
  },
};

