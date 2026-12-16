import api from './api'
export const closeConsultation = (id) => api.post(`/agent/consultations/${id}/close`)
export const getConsultation = (id) => api.get(`/agent/consultations/${id}`)
export const getConsultations = () => api.get('/agent/consultations')
