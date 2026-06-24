import axios from 'axios';

// Base URL for all API requests
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// INTERCEPTOR: Automatically add token to every request
// This runs before each request is sent
API.interceptors.request.use((config) => {
  // Get token from localStorage
  const token = localStorage.getItem('token');

  // If token exists, add it to Authorization header
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// If a token ever becomes invalid (expired/revoked), clear it so the
// app falls back to the login screen instead of looping on 401s.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

// AUTH API calls
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
};

// CHAT API calls
export const chatAPI = {
  getChats: () => API.get('/chat'),
  getChat: (id) => API.get(`/chat/${id}`),
  saveResponse: (data) => API.post('/chat/save-response', data),
  toggleFavorite: (id) => API.patch(`/chat/${id}/favorite`),
  deleteChat: (id) => API.delete(`/chat/${id}`),
};

// PROMPT API calls
export const promptAPI = {
  getPrompts: () => API.get('/prompt'),
  optimize: (data) => API.post('/prompt/optimize', data),
  toggleFavorite: (id) => API.patch(`/prompt/${id}/favorite`),
  deletePrompt: (id) => API.delete(`/prompt/${id}`),
};

// USER API calls
export const userAPI = {
  getProfile: () => API.get('/user/profile'),
  updateProfile: (data) => API.put('/user/profile', data),
  changePassword: (data) => API.put('/user/password', data),
};

export default API;
