import socket from './socket'
import { useAuth } from '../stores/auth'

const { logout } = useAuth()

export const socketConnect = () => {
  socket.connect()
  socket.on('connect', () => {
    console.log(socket.id, 'Connected')
  })
}
export const socketDisconnect = () => {
  socket.disconnect()
}
