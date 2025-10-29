import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Добавляем обработчик ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const steelGradeService = {
  getAll: () => api.get('/SteelGrade'),
};

export const pipeService = {
  getAll: (params) => api.get('/Pipe', { params }),
  getById: (id) => api.get(`/Pipe/${id}`),
  create: (data) => api.post('/Pipe', data),
  update: (id, data) => api.put(`/Pipe/${id}`, data),
  delete: (id) => api.delete(`/Pipe/${id}`),
  getSummary: (params) => api.get('/Pipe/summary', { params }),
};

export const packageService = {
  getAll: () => api.get('/Package'),
  getById: (id) => api.get(`/Package/${id}`),
  create: (data) => api.post('/Package', data),
  update: (id, data) => api.put(`/Package/${id}`, data),
  delete: (id) => api.delete(`/Package/${id}`),
  addPipe: (packageId, pipeId) => api.post(`/Package/${packageId}/pipes/${pipeId}`),
  removePipe: (packageId, pipeId) => api.delete(`/Package/${packageId}/pipes/${pipeId}`),
};
