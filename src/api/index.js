import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/v1/auth/refresh-token', { refreshToken })
          // Backend returns SuccessResponse<AuthenticationResponseDto> — tokens are in data.data
          const responseData = data.data
          localStorage.setItem('accessToken', responseData.accessToken)
          localStorage.setItem('refreshToken', responseData.refreshToken)
          original.headers.Authorization = `Bearer ${responseData.accessToken}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

// ─── Auth ─────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  verify: (data) => api.post('/auth/verify', data),
  login: (data) => api.post('/auth/login', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  refreshToken: (data) => api.post('/auth/refresh-token', data),
}

// ─── User ─────────────────────────────────────────────────
export const userApi = {
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  updatePassword: (data) => api.put('/users/password', data),
  changeEmail: (data) => api.put('/users/email', data),
  verifyEmail: (data) => api.post('/users/email/verify', data),
  becomeCaregiver: () => api.post('/users/role/caregiver'),
}

// ─── Medicines ────────────────────────────────────────────
export const medicineApi = {
  getAll: (params) => api.get('/medicines', { params }),
  add: (data) => api.post('/medicines', data),
}

// ─── Schedule ─────────────────────────────────────────────
export const scheduleApi = {
  getAll: (params) => api.get('/schedule', { params }),
  create: (data) => api.post('/schedule', data),
  delete: (id) => api.delete(`/schedule/${id}`),
}

// ─── Intake Status ────────────────────────────────────────
export const intakeApi = {
  getAll: (params) => api.get('/users/me/intakes', { params }),
  confirm: (id) => api.patch(`/users/me/intakes/${id}`),
}

// ─── Notifications ────────────────────────────────────────
export const notificationApi = {
  getAll: (params) => api.get('/notifications', { params }),
  delete: (id) => api.delete(`/notifications/${id}`),
  markRead: (id) => api.put(`/notifications/read/${id}`),
}

// ─── Caregiver ────────────────────────────────────────────
export const caregiverApi = {
  getPatients: (params) => api.get('/users/me/patients', { params }),
  getPatientHistory: (data) => api.post('/users/me/patients/history', data),
}

// ─── Admin ────────────────────────────────────────────────
export const adminApi = {
  getTasks: (params) => api.get('/admin/tasks', { params }),
  approveTask: (id) => api.post(`/admin/tasks/approve/${id}`),
  rejectTask: (id, data) => api.post(`/admin/tasks/reject/${id}`, data),
  getUsers: (params) => api.get('/admin/users', { params }),
  getPatients: (params) => api.get('/admin/patients', { params }),
  getCaregivers: (params) => api.get('/admin/caregivers', { params }),
  getMedicines: (params) => api.get('/admin/medicines', { params }),
  deleteMedicine: (id) => api.delete(`/admin/medicines/${id}`),
}

export default api
