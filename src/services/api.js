import axios from 'axios';

// Production always uses '/api', which vercel.json proxies to the backend (avoids CORS).
// VITE_API_URL only applies in local development.
const API_URL = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  : '/api';
const TOKEN_KEY = 'dict_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const status = error.response?.status;
    // An expired or revoked session: tell the app to log out.
    if (status === 401 && error.config?.headers?.Authorization) {
      tokenStore.clear();
      window.dispatchEvent(new Event('auth:expired'));
    }
    const message =
      error.response?.data?.message ||
      (error.response ? 'Something went wrong' : 'Cannot reach the server. Is the backend running?');
    return Promise.reject(Object.assign(new Error(message), { status }));
  }
);

// Uploaded files are stored as server-relative paths.
export const assetUrl = (url) => (url?.startsWith('/') ? new URL(url, new URL(API_URL, window.location.origin)).href : url);

export default api;
