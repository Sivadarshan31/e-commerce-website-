import { apiRequest } from './api';

export const authService = {
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me'),
};

export const productService = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'All') {
        searchParams.set(key, String(value));
      }
    });
    const qs = searchParams.toString();
    return apiRequest(`/products${qs ? `?${qs}` : ''}`);
  },
  categories: () => apiRequest('/products/categories'),
  getById: (id) => apiRequest(`/products/${id}`),
  create: (payload) =>
    apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/products/${id}`, {
      method: 'DELETE',
    }),
};

export const orderService = {
  create: (payload) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  myOrders: () => apiRequest('/orders/my-orders'),
  getById: (id) => apiRequest(`/orders/${encodeURIComponent(id)}`),
  listAll: (status) => {
    const qs = status && status !== 'All' ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/orders${qs}`);
  },
  updateStatus: (id, payload) =>
    apiRequest(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export const adminService = {
  dashboard: () => apiRequest('/admin/dashboard'),
};
