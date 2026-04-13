/**
 * API клієнт для взаємодії з сервером
 */

import axios from 'axios'

// Використовуємо відносний шлях - Vite proxy перенаправить на бекенд
const API_BASE_URL = '/api'

// Створення інстансу axios
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,  // Important for cookies
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API REQUEST] ${config.method.toUpperCase()} ${config.url}`)
    console.log('[API REQUEST] Headers:', config.headers)
    console.log('[API REQUEST] withCredentials:', config.withCredentials)
    return config
  },
  (error) => {
    console.error('[API REQUEST ERROR]', error)
    return Promise.reject(error)
  }
)

// Обробка помилок
api.interceptors.response.use(
  (response) => {
    console.log(`[API RESPONSE] ${response.config.method.toUpperCase()} ${response.config.url} - ${response.status}`)
    console.log('[API RESPONSE] Headers:', response.headers)
    console.log('[API RESPONSE] Data:', response.data)
    return response
  },
  (error) => {
    console.error('[API ERROR]', error)
    if (error.response) {
      console.error('[API ERROR] Response:', error.response.status, error.response.data)
      console.error('[API ERROR] Headers:', error.response.headers)
    } else if (error.request) {
      console.error('[API ERROR] No response received')
      console.error('[API ERROR] Request:', error.request)
    } else {
      console.error('[API ERROR] Error:', error.message)
    }

    // Обробка помилок авторизації
    // 401 не перенаправляє автоматично - це робить ProtectedRoute
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/auth/me'),
}

// News API
export const newsAPI = {
  getAll: () => api.get('/news'),
  getById: (id) => api.get(`/news/${id}`),
  create: (data) => api.post('/news', data),
  update: (id, data) => api.put(`/news/${id}`, data),
  delete: (id) => api.delete(`/news/${id}`),
}

// Excursions API
export const excursionsAPI = {
  getAll: () => api.get('/excursions'),
  getById: (id) => api.get(`/excursions/${id}`),
  create: (data) => api.post('/excursions', data),
  update: (id, data) => api.put(`/excursions/${id}`, data),
  delete: (id) => api.delete(`/excursions/${id}`),
}

// Reviews API
export const reviewsAPI = {
  getAll: () => api.get('/reviews'),
  create: (data) => api.post('/reviews', data),
  delete: (id) => api.delete(`/reviews/${id}`),
}

// Tickets API
export const ticketsAPI = {
  getUserTickets: () => api.get('/tickets'),
  create: (data) => api.post('/tickets', data),
  cancel: (id) => api.put(`/tickets/${id}/cancel`),
}

// Chat API
export const chatAPI = {
  getMessages: (userId) => api.get('/chat/messages', { params: { user_id: userId } }),
  sendMessage: (data) => api.post('/chat/messages', data),
  getConversations: () => api.get('/chat/conversations'),
  getManagers: () => api.get('/chat/managers'),
  getClients: () => api.get('/chat/clients'),
  deleteConversation: (userId) => api.delete(`/chat/conversation/${userId}`),
}

// Reports API
export const reportsAPI = {
  getSummary: () => api.get('/reports/summary'),
  getTickets: () => api.get('/reports/tickets'),
}

// AI Assistant API
export const aiAPI = {
  chat: (message, sessionId = null) => {
    const headers = sessionId ? { 'X-Session-ID': sessionId } : {}
    return api.post('/ai/chat', { message }, { headers })
  },
  getHistory: (sessionId = null) => {
    const headers = sessionId ? { 'X-Session-ID': sessionId } : {}
    return api.get('/ai/history', { headers })
  },
  clearHistory: (sessionId = null) => {
    const headers = sessionId ? { 'X-Session-ID': sessionId } : {}
    return api.delete('/ai/history', { headers })
  },
  getQuickQuestions: () => api.get('/ai/quick-questions'),
}

// Wishlist API
export const wishlistAPI = {
  getAll: () => api.get('/wishlist'),
  add: (excursionId) => api.post(`/wishlist/${excursionId}`),
  remove: (excursionId) => api.delete(`/wishlist/${excursionId}`),
  check: (excursionId) => api.get(`/wishlist/check/${excursionId}`),
}

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
}

// Recommendations API
export const recommendationsAPI = {
  getPersonal: () => api.get('/recommendations/personal'),
  getPopular: () => api.get('/recommendations/popular'),
  getSimilar: (excursionId) => api.get(`/recommendations/similar/${excursionId}`),
  getForYou: () => api.get('/recommendations/for-you'),
  getNew: () => api.get('/recommendations/new'),
}

// Profile API
export const profileAPI = {
  get: () => api.get('/profile'),
  update: (data) => api.put('/profile', data),
  changePassword: (data) => api.put('/profile/password', data),
  getActivity: () => api.get('/profile/activity'),
}

// Admin API
export const adminAPI = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Users management
  getUsers: (params) => api.get('/admin/users', { params }),
  getUserDetails: (id) => api.get(`/admin/users/${id}`),
  changeUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  toggleUserBlock: (id, blocked) => api.put(`/admin/users/${id}/block`, { blocked }),

  // Reports
  getFinancialReport: (period) => api.get('/admin/reports/financial', { params: { period } }),
  getUsersReport: (period) => api.get('/admin/reports/users', { params: { period } }),
  getExcursionsReport: (period) => api.get('/admin/reports/excursions', { params: { period } }),
  getNewsReport: () => api.get('/admin/reports/news'),
}

export default api
