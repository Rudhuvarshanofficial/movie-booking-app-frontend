import api from './api';

export const movieService = {
  getAllMovies: async () => {
    const response = await api.get('/movie');
    return response.data;
  },

  addMovies: async (movies) => {
    const response = await api.post('/movie', movies);
    return response.data;
  },

  updateMovie: async (movieName, movieData) => {
    const response = await api.put(`/movie/${encodeURIComponent(movieName)}`, movieData);
    return response.data;
  },

  deleteMovie: async (movieName) => {
    const response = await api.delete(`/movie/${encodeURIComponent(movieName)}`);
    return response.data;
  },

  uploadPoster: async (movieId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post(`/movie/${movieId}/poster`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  removePoster: async (movieId) => {
    const response = await api.delete(`/movie/${movieId}/poster`);
    return response.data;
  },
};
