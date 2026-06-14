import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
});

export const componentsAPI = {
  list: (params) => API.get('/components/', { params }),
  get: (id) => API.get(`/components/${id}/`),
  create: (data) => API.post('/components/', data),
  update: (id, data) => API.put(`/components/${id}/`, data),
  patch: (id, data) => API.patch(`/components/${id}/`, data),
  delete: (id) => API.delete(`/components/${id}/`),
  parts: () => API.get('/components/parts/'),
  services: () => API.get('/components/services/'),
};

export const vehiclesAPI = {
  list: (params) => API.get('/vehicles/', { params }),
  get: (id) => API.get(`/vehicles/${id}/`),
  create: (data) => API.post('/vehicles/', data),
  update: (id, data) => API.put(`/vehicles/${id}/`, data),
  patch: (id, data) => API.patch(`/vehicles/${id}/`, data),
  delete: (id) => API.delete(`/vehicles/${id}/`),
};

export const issuesAPI = {
  list: (params) => API.get('/issues/', { params }),
  get: (id) => API.get(`/issues/${id}/`),
  create: (data) => API.post('/issues/', data),
  update: (id, data) => API.put(`/issues/${id}/`, data),
  patch: (id, data) => API.patch(`/issues/${id}/`, data),
  delete: (id) => API.delete(`/issues/${id}/`),
  addComponent: (id, data) => API.post(`/issues/${id}/add_component/`, data),
  removeComponent: (issueId, compId) => API.delete(`/issues/${issueId}/remove_component/${compId}/`),
  calculatePrice: (id) => API.get(`/issues/${id}/calculate_price/`),
};

export const paymentsAPI = {
  list: (params) => API.get('/payments/', { params }),
  get: (id) => API.get(`/payments/${id}/`),
  create: (data) => API.post('/payments/', data),
  simulate: (id, data) => API.post(`/payments/${id}/simulate_payment/`, data),
  summary: () => API.get('/payments/summary/'),
  revenueDaily: (days) => API.get('/payments/revenue_daily/', { params: { days } }),
  revenueMonthly: (year) => API.get('/payments/revenue_monthly/', { params: { year } }),
  revenueYearly: () => API.get('/payments/revenue_yearly/'),
};

export default API;
