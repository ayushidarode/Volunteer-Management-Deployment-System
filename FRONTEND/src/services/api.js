import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth API ──
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// ── Volunteer API ──
export const volunteerAPI = {
  getProfile: () => api.get('/volunteers/profile'),
  updateProfile: (data) => api.put('/volunteers/profile', data),
  listAll: (params) => api.get('/volunteers/list', { params }),
};

// ── Opportunity API ──
export const opportunityAPI = {
  list: (params) => api.get('/opportunities', { params }),
  getById: (id) => api.get(`/opportunities/${id}`),
  create: (data) => api.post('/opportunities', data),
  update: (id, data) => api.put(`/opportunities/${id}`, data),
  remove: (id) => api.delete(`/opportunities/${id}`),
  myOpportunities: () => api.get('/opportunities/my'),
  matchVolunteers: (id) => api.post(`/opportunities/${id}/match`),
};

// ── Deployment API ──
export const deploymentAPI = {
  assign: (data) => api.post('/deployments', data),
  myDeployments: () => api.get('/deployments/my'),
  updateStatus: (id, data) => api.put(`/deployments/${id}/status`, data),
  apply: (opportunityId) => api.post(`/deployments/${opportunityId}/apply`),
};

// ── Message API ──
export const messageAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getChat: (partnerId) => api.get(`/messages/${partnerId}`),
  send: (data) => api.post('/messages', data),
};

// ── Certificate API ──
export const certificateAPI = {
  issue: (data) => api.post('/certificates', data),
  myCertificates: () => api.get('/certificates/my'),
};

// ── Notification API ──
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  unreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// ── Analytics API ──
export const analyticsAPI = {
  volunteerStats: () => api.get('/analytics/volunteer'),
  ngoStats: () => api.get('/analytics/ngo'),
};

export default api;
