import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sp_admin_jwt');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Network request failed';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  changePassword: (payload) => api.put('/auth/password', payload).then((r) => r.data),
};

export const categoryApi = {
  list: (all = false) => api.get('/categories', { params: all ? { all: 'true' } : {} }).then((r) => r.data),
  create: (data) => api.post('/categories', data).then((r) => r.data),
  update: (id, data) => api.put(`/categories/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};

export const productApi = {
  list: (params = {}) => api.get('/products', { params }).then((r) => r.data),
  get: (slugOrId) => api.get(`/products/${slugOrId}`).then((r) => r.data),
  create: (data) => api.post('/products', data).then((r) => r.data),
  update: (id, data) => api.put(`/products/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/products/${id}`).then((r) => r.data),
  brochureUrl: (slug) => `${API_BASE_URL}/products/${slug}/brochure.pdf`,
  catalogueUrl: () => `${API_BASE_URL}/products/catalogue.pdf`,
};

export const serviceApi = {
  list: (all = false) => api.get('/services', { params: all ? { all: 'true' } : {} }).then((r) => r.data),
  create: (data) => api.post('/services', data).then((r) => r.data),
  update: (id, data) => api.put(`/services/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/services/${id}`).then((r) => r.data),
};

export const projectApi = {
  list: (params = {}) => api.get('/projects', { params }).then((r) => r.data),
  create: (data) => api.post('/projects', data).then((r) => r.data),
  update: (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/projects/${id}`).then((r) => r.data),
};

export const testimonialApi = {
  list: (params = {}) => api.get('/testimonials', { params }).then((r) => r.data),
  create: (data) => api.post('/testimonials', data).then((r) => r.data),
  update: (id, data) => api.put(`/testimonials/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/testimonials/${id}`).then((r) => r.data),
};

export const promotionApi = {
  list: (params = {}) => api.get('/promotions', { params }).then((r) => r.data),
  trackClick: (id) => api.post(`/promotions/${id}/click`).catch(() => {}),
  create: (data) => api.post('/promotions', data).then((r) => r.data),
  update: (id, data) => api.put(`/promotions/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/promotions/${id}`).then((r) => r.data),
};

export const enquiryApi = {
  submit: (data) => api.post('/enquiries', data).then((r) => r.data),
  list: (params = {}) => api.get('/enquiries', { params }).then((r) => r.data),
  update: (id, data) => api.put(`/enquiries/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/enquiries/${id}`).then((r) => r.data),
};

export const quotationApi = {
  submit: (data) => api.post('/quotations', data).then((r) => r.data),
  list: (params = {}) => api.get('/quotations', { params }).then((r) => r.data),
  update: (id, data) => api.put(`/quotations/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/quotations/${id}`).then((r) => r.data),
};

export const newsletterApi = {
  subscribe: (data) => api.post('/newsletter/subscribe', data).then((r) => r.data),
  list: (params = {}) => api.get('/newsletter', { params }).then((r) => r.data),
  remove: (id) => api.delete(`/newsletter/${id}`).then((r) => r.data),
};

export const settingsApi = {
  get: () => api.get('/settings').then((r) => r.data),
  update: (data) => api.put('/settings', data).then((r) => r.data),
};

export const uploadApi = {
  uploadImage: (file, folder = 'general') => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);
    return api
      .post('/uploads/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  uploadDocument: (file, folder = 'brochures') => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);
    return api
      .post('/uploads/document', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
};

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
};

export default api;
