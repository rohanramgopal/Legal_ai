import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lexiai_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lexiai_token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// === Auth APIs ===
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// === Document APIs ===
export const documentAPI = {
  upload: (formData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAll: (params) => api.get('/documents', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  delete: (id) => api.delete(`/documents/${id}`),
  search: (params) => api.get('/documents/search', { params }),
};

// === Analysis APIs ===
export const analysisAPI = {
  analyze: (documentId) => api.post(`/analysis/analyze/${documentId}`),
  getAnalysis: (documentId) => api.get(`/analysis/${documentId}`),
  getStats: () => api.get('/analysis/stats'),
};

// === Chat APIs ===
export const chatAPI = {
  ask: (documentId, question) => api.post(`/chat/${documentId}`, { question }),
  getHistory: (documentId) => api.get(`/chat/${documentId}/history`),
};
