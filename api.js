import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Auto attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mfg_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('mfg_token');
      localStorage.removeItem('mfg_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;