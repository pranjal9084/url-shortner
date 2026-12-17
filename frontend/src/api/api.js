import axios from 'axios';

const defaultOrigin = import.meta.env.DEV ? 'http://localhost:8080' : window.location.origin;
export const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || defaultOrigin).replace(/\/+$/, '');

const api = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('JWT_TOKEN');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  if (data && typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (data && typeof data.error === 'string' && data.error.trim()) {
    return data.error;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export default api;
