import api from './api';

export const screenService = {
  getScreens: async () => {
    const response = await api.get('/screen');
    return response.data;
  },

  addScreen: async (screen) => {
    const response = await api.post('/screen/add', screen);
    return response.data;
  },

  updateScreen: async (screenName, screen) => {
    const response = await api.put(`/screen/update/${encodeURIComponent(screenName)}`, screen);
    return response.data;
  },

  deleteScreen: async (screenName) => {
    const response = await api.delete(`/screen/delete/${encodeURIComponent(screenName)}`);
    return response.data;
  },
};
