import api from './api'
export const createAgent = (p) => api.post('/admin/agents', p)
export const suspendAgent = (id) => api.post(`/admin/agents/${id}/suspend`)
export const getAgent = (id) => api.get(`/admin/agents/${id}`)
export const getAgents = () => api.get('/admin/agents')
export const getClients = () => api.get('/admin/clients')
export const getBookings = () => api.get('/admin/bookings')
export const getConsultations = () => api.get('/admin/consultations')
