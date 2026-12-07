import api from './api';

export const showService = {
  getAllShows: async () => {
    const response = await api.get('/show');
    return response.data;
  },

  addShows: async (showRequests) => {
    const response = await api.post('/show', showRequests);
    return response.data;
  },

  updateShow: async (showId, updatedShow) => {
    const response = await api.put(`/show/update/${showId}`, updatedShow);
    return response.data;
  },

  deleteShow: async (showId) => {
    const response = await api.delete(`/show/delete/${showId}`);
    return response.data;
  },
};
