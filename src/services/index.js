import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const wordService = {
  list: (params, signal) => api.get('/words', { params, signal }),
  search: (params, signal) => api.get('/words/search', { params, signal }),
  daily: (signal) => api.get('/words/daily', { signal }),
  get: (slug, signal) => api.get(`/words/${encodeURIComponent(slug)}`, { signal }),
  create: (data) => api.post('/words', data),
  update: (id, data) => api.put(`/words/${id}`, data),
  remove: (id) => api.delete(`/words/${id}`),
};

export const categoryService = {
  list: (params, signal) => api.get('/categories', { params, signal }),
  get: (slug, params, signal) => api.get(`/categories/${encodeURIComponent(slug)}`, { params, signal }),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  reorder: (ids) => api.put('/categories/reorder', { ids }),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const userService = {
  state: () => api.get('/user/state'),
  profile: (signal) => api.get('/user/profile', { signal }),
  updateProfile: (data) => api.put('/user/profile', data),
  favorites: (signal) => api.get('/user/favorites', { signal }),
  addFavorite: (id) => api.post(`/user/favorites/${id}`),
  removeFavorite: (id) => api.delete(`/user/favorites/${id}`),
  vocabulary: (signal) => api.get('/user/vocabulary', { signal }),
  addVocabulary: (id) => api.post(`/user/vocabulary/${id}`),
  setLearned: (id, learned) => api.patch(`/user/vocabulary/${id}`, { learned }),
  removeVocabulary: (id) => api.delete(`/user/vocabulary/${id}`),
  history: (signal) => api.get('/user/history', { signal }),
  clearHistory: () => api.delete('/user/history'),
  recordSearch: (term) => api.post('/user/history/search', { term }),
  recordView: (id) => api.post(`/user/history/view/${id}`),
};

export const adminService = {
  stats: (signal) => api.get('/admin/stats', { signal }),
  words: (params, signal) => api.get('/admin/words', { params, signal }),
  word: (id, signal) => api.get(`/admin/words/${id}`, { signal }),
  uploadAudio: (file) => {
    const form = new FormData();
    form.append('audio', file);
    return api.post('/admin/upload/audio', form);
  },
};
