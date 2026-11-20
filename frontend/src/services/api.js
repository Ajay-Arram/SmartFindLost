import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/api/auth/token/refresh/`, {
            refresh: refreshToken,
          });
          const newAccess = res.data.access;
          localStorage.setItem('access_token', newAccess);
          originalRequest.headers['Authorization'] = `Bearer ${newAccess}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register/', data),
  login: (data) => api.post('/api/auth/login/', data),
  logout: (refreshToken) => api.post('/api/auth/logout/', { refresh: refreshToken }),
  getProfile: () => api.get('/api/auth/profile/'),
  updateProfile: (data) => {
    const headers = data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
    return api.patch('/api/auth/profile/', data, { headers });
  },
  changePassword: (data) => api.post('/api/auth/change-password/', data),
  forgotPassword: (data) => api.post('/api/auth/forgot-password/', data),
  resetPassword: (data) => api.post('/api/auth/reset-password/', data),
};

// Items APIs
export const itemsAPI = {
  // Lost items
  getLostItems: (params) => api.get('/api/lost-items/', { params }),
  getLostItem: (id) => api.get(`/api/lost-items/${id}/`),
  createLostItem: (formData) => api.post('/api/lost-items/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateLostItem: (id, formData) => api.patch(`/api/lost-items/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteLostItem: (id) => api.delete(`/api/lost-items/${id}/`),

  // Found items
  getFoundItems: (params) => api.get('/api/found-items/', { params }),
  getFoundItem: (id) => api.get(`/api/found-items/${id}/`),
  createFoundItem: (formData) => api.post('/api/found-items/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateFoundItem: (id, formData) => api.patch(`/api/found-items/${id}/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  deleteFoundItem: (id) => api.delete(`/api/found-items/${id}/`),

  // Nearby discovery
  getNearbyItems: (lat, lon, radius = 25, type = 'all') =>
    api.get('/api/items/nearby/', { params: { lat, lon, radius, type } }),
};

// AI Matching APIs
export const matchAPI = {
  getMatches: () => api.get('/api/matches/'),
  getMatch: (id) => api.get(`/api/matches/${id}/`),
  generateMatches: (data) => api.post('/api/matches/generate/', data || {}),
  respondToMatch: (id, action) => api.post(`/api/matches/${id}/respond/`, { action }),
};

// Notifications APIs
export const notificationAPI = {
  getNotifications: () => api.get('/api/notifications/'),
  markAsRead: (id) => api.patch(`/api/notifications/${id}/read/`),
  markAllAsRead: () => api.patch('/api/notifications/mark-all-read/'),
  getUnreadCount: () => api.get('/api/notifications/unread-count/'),
};

// Claims APIs
export const claimAPI = {
  getClaims: () => api.get('/api/claims/'),
  getClaim: (id) => api.get(`/api/claims/${id}/`),
  createClaim: (formData) => api.post('/api/claims/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  updateClaimStatus: (id, data) => api.patch(`/api/claims/${id}/status/`, data),
};

// Admin APIs
export const adminAPI = {
  getStats: () => api.get('/api/claims/admin/statistics/'),
  getUsers: () => api.get('/api/claims/admin/users/'),
  updateUser: (userId, data) => api.patch(`/api/claims/admin/users/${userId}/`, data),
  getAllMatches: () => api.get('/api/claims/admin/matches/'),
};

export default api;
