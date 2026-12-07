import api from './api';

export const bookingService = {
  bookSeats: async (showId, seatIds) => {
    const response = await api.post('/book', { showId, seatIds });
    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get('/book/my-bookings');
    return response.data;
  },

  cancelBooking: async (bookingId) => {
    const response = await api.post(`/book/cancel/${bookingId}`);
    return response.data;
  },

  getManagerBookings: async () => {
    const response = await api.get('/book/manager');
    return response.data;
  },
};
