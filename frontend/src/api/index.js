import axios from 'axios';

// Base URL — change this to your backend URL
const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — clear token and redirect
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
};

// ─── Books ───────────────────────────────────────────────────────────────────
export const booksAPI = {
  getAll: () => api.get('/api/books'),
  create: (data) => api.post('/api/books', data),
};

// ─── Transactions ─────────────────────────────────────────────────────────────
export const transactionsAPI = {
  borrow: (data) => api.post('/api/transactions/borrow', data),
  return: (data) => api.post('/api/transactions/return', data),
  getUserTransactions: () => api.get('/api/transactions/user'),
};

export default api;
