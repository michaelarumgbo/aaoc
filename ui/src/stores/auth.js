import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as svc from '../services/authService'
import { unwrap } from '../utils/normalize'
export const useAuth = defineStore('auth', () => {
  const user = ref(null)
  const ready = ref(false)
  const role = computed(() => user.value?.role)
  const isAdmin = computed(() => ['admin', 'super-admin'].includes(role.value))
  const homeFor = (r) => (r === 'agent' ? '/agent' : '/admin')
  // Backend returns { user } from both /auth/login and /auth/me.
  const setUser = (res) => {
    const d = unwrap(res)
    user.value = d?.user ?? d ?? null
  }
  async function init() {
    if (ready.value) return
    try {
      setUser(await svc.me())
    } catch {
      try {
        await svc.refresh()
        setUser(await svc.me())
      } catch {
        user.value = null
      }
    }
    ready.value = true
  }
  async function login(c) {
    const res = await svc.login(c)
    setUser(res)
    if (!user.value?.role) setUser(await svc.me())
    return user.value
  }
  async function logout() {
    try {
      await svc.logout()
    } finally {
      user.value = null
    }
  }
  return { user, role, ready, isAdmin, homeFor, init, login, logout }
})
