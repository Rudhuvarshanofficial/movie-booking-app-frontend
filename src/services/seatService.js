import api from './api';

export const seatService = {
  getAvailableSeatsForShow: async (showId) => {
    const response = await api.post(`/book/seat/${showId}`);
    return response.data;
  },

  getShowSeatMap: async (showId) => {
    const response = await api.get(`/book/show/${showId}/seats`);
    return response.data;
  },

  getSeatsByScreen: async (screenName) => {
    const response = await api.get(`/seat/${encodeURIComponent(screenName)}`);
    return response.data;
  },

  addSeats: async (screenName, seats) => {
    const response = await api.post(`/seat/${encodeURIComponent(screenName)}`, seats);
    return response.data;
  },

  updateSeat: async (screenName, seatId, updatedSeat) => {
    const response = await api.put(`/seat/${encodeURIComponent(screenName)}/${seatId}`, updatedSeat);
    return response.data;
  },

  deleteSeat: async (seatId) => {
    const response = await api.delete(`/seat/${seatId}`);
    return response.data;
  },
};
