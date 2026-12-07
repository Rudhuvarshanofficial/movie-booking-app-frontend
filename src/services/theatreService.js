import api from './api';

export const theatreService = {
  getAllTheatres: async () => {
    const response = await api.get('/theatre');
    return response.data;
  },

  getTheatreById: async (theatreId) => {
    const response = await api.get(`/theatre/${theatreId}`);
    return response.data;
  },

  getManagerTheatre: async () => {
    const response = await api.get('/theatre/profile');
    return response.data;
  },

  addTheatre: async (theatre) => {
    const response = await api.post('/theatre/add', theatre);
    return response.data;
  },

  updateTheatre: async (theatre) => {
    const response = await api.put('/theatre/update', theatre);
    return response.data;
  },

  uploadLogo: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/theatre/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  removeLogo: async () => {
    const response = await api.delete('/theatre/logo');
    return response.data;
  },

  deleteManagerTheatre: async () => {
    const response = await api.delete('/theatre/delete');
    return response.data;
  },
};
