import api from './api';

export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getAllUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  },

  getAllBookings: async () => {
    const response = await api.get('/admin/bookings');
    return response.data;
  },

  getAllScreens: async () => {
    const response = await api.get('/admin/screens');
    return response.data;
  },

  deleteTheatre: async (theatreId) => {
    const response = await api.delete(`/admin/theatres/${theatreId}`);
    return response.data;
  },

  deleteScreen: async (screenId) => {
    const response = await api.delete(`/admin/screens/${screenId}`);
    return response.data;
  },

  deleteMovie: async (movieId) => {
    const response = await api.delete(`/admin/movies/${movieId}`);
    return response.data;
  },
};
