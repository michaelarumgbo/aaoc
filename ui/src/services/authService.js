import api from './api'
export const login = (c) => api.post('/auth/login', c)
export const logout = () => api.post('/auth/logout')
export const refresh = () => api.post('/auth/token/refresh')
export const me = () => api.get('/auth/me')
