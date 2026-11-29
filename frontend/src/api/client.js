import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('ems_token')
  if (token) config.headers['X-Session-Token'] = token
  return config
})

export const auth = {
  getDesignations: () => api.get('/auth/designations'),
  createSession: (designation) => api.post('/auth/session', { designation }),
  validateSession: (token) => api.get(`/auth/session/${token}`),
}

export const dashboard = {
  getKPI: () => api.get('/dashboard/kpi'),
  getSummary: () => api.get('/dashboard/summary'),
}

export const steam = {
  getBalance: () => api.get('/steam/balance'),
  getConsumers: (header) => api.get('/steam/consumers', { params: header ? { header } : {} }),
  getGenerators: () => api.get('/steam/generators'),
}

export const power = {
  getSummary: () => api.get('/power/summary'),
  getGenerators: () => api.get('/power/generators'),
}

export const network = {
  getStatus: () => api.get('/network/status'),
  getTopology: () => api.get('/network/topology'),
}

export const alarms = {
  getAll: (activeOnly = true, severity = null) =>
    api.get('/alarms', { params: { active_only: activeOnly, ...(severity ? { severity } : {}) } }),
  getSummary: () => api.get('/alarms/summary'),
  acknowledge: (id) => api.post(`/alarms/${id}/acknowledge`),
  resolve: (id) => api.post(`/alarms/${id}/resolve`),
}

export const simulation = {
  getScenarios: () => api.get('/simulation/scenarios'),
  run: (payload) => api.post('/simulation/run', payload),
  getAll: () => api.get('/simulation'),
  getOne: (id) => api.get(`/simulation/${id}`),
}

export const upload = {
  uploadFile: (formData) =>
    api.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: () => api.get('/upload'),
  getOne: (id) => api.get(`/upload/${id}`),
}

export const trends = {
  getSteam: (params) => api.get('/trends/steam', { params }),
  getPower: (params) => api.get('/trends/power', { params }),
  getConsumption: (params) => api.get('/trends/consumption', { params }),
}

export default api
