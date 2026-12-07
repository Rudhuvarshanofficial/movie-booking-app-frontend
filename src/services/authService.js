import api from './api';

export const authService = {
  login: async (email, password) => {
    const token = btoa(`${email}:${password}`);
    const response = await api.get('/user/profile', {
      headers: { Authorization: `Basic ${token}` },
    });
    sessionStorage.setItem('select_basic_token', token);
    sessionStorage.setItem('select_user', JSON.stringify(response.data));
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/user/register', userData);
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/user/profile');
    sessionStorage.setItem('select_user', JSON.stringify(response.data));
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/user/update', userData);
    sessionStorage.setItem('select_user', JSON.stringify(response.data));
    return response.data;
  },

  logout: () => {
    sessionStorage.removeItem('select_basic_token');
    sessionStorage.removeItem('select_user');
  },
};
