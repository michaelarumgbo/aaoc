import socket from './socket'
import api from './api'

// kind: 'staff' (agents/admins, cookie auth) or 'client' (consultation session cookie).
// It is sent on every handshake so the server knows which cookies to read.
let kind = null
let refreshedOnce = false // guards against refresh -> reconnect -> rejected -> refresh loops
let refreshing = null

// ---------- connection lifecycle ----------
export function socketConnect(k) {
  kind = k
  socket.auth = { kind: k }
  if (!socket.connected && !socket.active) socket.connect()
}

export function socketDisconnect() {
  kind = null
  socket.disconnect()
}

// Staff only: access token expired, so refresh over REST, then reconnect with the new cookies.
export async function refreshAndReconnect() {
  if (kind !== 'staff') return giveUp()
  if (refreshedOnce) return giveUp()
  refreshedOnce = true
  try {
    refreshing ||= api.post('/auth/token/refresh').finally(() => (refreshing = null))
    await refreshing
    socket.disconnect()
    socket.connect() // fresh handshake picks up the new cookies
  } catch {
    giveUp()
  }
}

// Staff: session is gone -> login. Client: the chat is over -> home.
function giveUp() {
  const wasStaff = kind === 'staff'
  socket.disconnect()
  window.dispatchEvent(
    wasStaff ? new Event('auth:expired') : new CustomEvent('chat:ended', { detail: 'expired' }),
  )
}

// Handshake rejected by the server middleware. Socket.IO does NOT retry these itself.
socket.on('connect_error', (err) => {
  if (socket.active) return // transport / network error: Socket.IO retries on its own
  if (kind === 'staff' && err.data?.code === 'TOKEN_EXPIRED') return refreshAndReconnect()
  giveUp()
})

// Server dropped an established connection (token expiry). Network drops are 'transport close' instead.
socket.on('disconnect', (reason) => {
  if (reason !== 'io server disconnect') return
  if (kind === 'staff') refreshAndReconnect()
})

socket.on('session:expired', () => {
  if (kind === 'client') window.dispatchEvent(new CustomEvent('chat:ended', { detail: 'expired' }))
})

socket.on('connect', () => {
  console.log("connected")
  refreshedOnce = false
})

// ---------- emit helpers (promise + ack + timeout) ----------
export const emitAck = (event, payload, ms = 8000) =>
  new Promise((resolve, reject) => {
    if (!socket.connected) return reject(Object.assign(new Error('offline'), { code: 'OFFLINE' }))
    socket
      .timeout(ms)
      .emit(event, payload, (err, res) =>
        err ? reject(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })) : resolve(res),
      )
  })

export const joinConsultation = (consultationId) => emitAck('consultation:join', { consultationId })
export const acceptConsultation = (consultationId) =>
  emitAck('consultation:accept', { consultationId })
export const declineOffer = (consultationId) => emitAck('offer:decline', { consultationId })
export const sendMessage = (consultationId, text) =>
  emitAck('message:send', { consultationId, text })

export default socket
