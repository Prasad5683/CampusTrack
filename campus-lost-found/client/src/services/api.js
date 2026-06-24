import axios from 'axios';
import toast from 'react-hot-toast';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor - attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh and errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${BASE_URL}/auth/refresh-token`, null, {
            headers: { 'Refresh-Token': refreshToken }
          });
          const { accessToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.clear();
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  verifyEmail: (token) => api.get(`/auth/verify-email?token=${token}`),
  refreshToken: (token) => api.post('/auth/refresh-token', null, {
    headers: { 'Refresh-Token': token }
  }),
};

// ==================== ITEMS API ====================
export const itemsAPI = {
  // Lost items
  getLostItems: (params) => api.get('/items/lost', { params }),
  getLostItemById: (id) => api.get(`/items/lost/${id}`),
  createLostItem: (formData) => api.post('/items/lost', formData),
  // ↑ Do NOT set Content-Type manually — browser sets it with correct multipart boundary
  updateLostItem: (id, data) => api.put(`/items/lost/${id}`, data),
  deleteLostItem: (id) => api.delete(`/items/lost/${id}`),

  // Found items
  getFoundItems: (params) => api.get('/items/found', { params }),
  getFoundItemById: (id) => api.get(`/items/found/${id}`),
  createFoundItem: (formData) => api.post('/items/found', formData),
  updateFoundItem: (id, data) => api.put(`/items/found/${id}`, data),
  deleteFoundItem: (id) => api.delete(`/items/found/${id}`),

  // Matching
  getSuggestedMatches: (id, type) => api.get(`/items/${id}/matches?type=${type}`),
};

// ==================== CLAIMS API ====================
export const claimsAPI = {
  submitClaim: (formData) => api.post('/claims', formData),
  getMyClaims: (params) => api.get('/claims/my', { params }),
  cancelClaim: (id) => api.delete(`/claims/${id}/cancel`),
  // Admin
  getAllClaims: (params) => api.get('/claims', { params }),
  updateClaimStatus: (id, data) => api.patch(`/claims/${id}/status`, data),
};

// ==================== MESSAGES API ====================
export const messagesAPI = {
  sendMessage: (data) => api.post('/messages', data),
  getConversation: (userId, params) => api.get(`/messages/conversation/${userId}`, { params }),
  getConversations: () => api.get('/messages/conversations'),
  markAsRead: (senderId) => api.patch(`/messages/read/${senderId}`),
  getUnreadCount: () => api.get('/messages/unread-count'),
};

// ==================== NOTIFICATIONS API ====================
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAllRead: () => api.patch('/notifications/read-all'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
};

// ==================== USERS API ====================
export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  updateProfileImage: (formData) => api.put('/users/profile/image', formData),
  changePassword: (data) => api.put('/users/change-password', data),
  // Admin
  getAllUsers: (params) => api.get('/users', { params }),
  toggleUserStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  deleteUser: (id) => api.delete(`/users/${id}`),
};

// ==================== DASHBOARD API ====================
export const dashboardAPI = {
  getAdminDashboard: () => api.get('/dashboard/admin'),
  getUserDashboard: () => api.get('/dashboard/user'),
};

export default api;
