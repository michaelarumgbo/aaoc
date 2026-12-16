import api from './api'
export const createConsultation = (p) => api.post('/client/consultations', p)
export const getCurrentConsultation = () => api.get('/client/consultations/current')
export const closeCurrentConsultation = () => api.patch('/client/consultations/current/close')
export const createBooking = (p) => api.post('/client/bookings', p)
