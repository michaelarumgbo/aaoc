import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'
import socket, {
  socketConnect,
  socketDisconnect,
  joinConsultation,
  sendMessage,
  refreshAndReconnect,
} from '../services/socket_functions'
import { getCurrentConsultation } from '../services/clientService'
import { getConsultation } from '../services/agentService'
import { unwrap } from '../utils/normalize'
import { useAuth } from './auth'
import { useConsultation } from './consultation'

const byTime = (a, b) => new Date(a.created_at) - new Date(b.created_at)

// Live chat for ONE consultation, for the client or the assigned agent.
// The database is the source of truth: REST loads the state, the socket only delivers what
// happens next, and every (re)connect re-joins the room and re-fetches over REST.
export const useChat = defineStore('chat', () => {
  const role = ref(null) // 'client' | 'agent'
  const consultationId = ref(null)
  const consultation = ref(null)
  const messages = ref([]) // saved messages (REST + live), de-duplicated by id
  const pending = ref([]) // my sends that aren't saved yet
  const noAgent = ref(false) // the search ended: nobody accepted (it is not retried)
  const clientLeft = ref(false) // agent side: the client's session ended
  const connected = ref(socket.connected)
  const loading = ref(false)
  const error = ref('')

  const closed = computed(() => consultation.value?.status === 'closed')
  const selfId = computed(() =>
    role.value === 'client' ? consultation.value?.client?.id : useAuth().user?.id,
  )
  const timeline = computed(() => [...messages.value, ...pending.value])
  const canSend = computed(() => connected.value && !closed.value)

  const addMessage = (m) => {
    if (messages.value.some((x) => x.id === m.id)) return
    messages.value.push(m)
    messages.value.sort(byTime)
  }

  // A send that timed out may still have been saved. Once the real list is loaded, drop the
  // failed copy if the same text from me now exists in the saved messages.
  const reconcile = () => {
    pending.value = pending.value.filter(
      (p) =>
        p.status !== 'failed' ||
        !messages.value.some(
          (m) =>
            m.sender_id === p.sender_id &&
            m.message === p.message &&
            new Date(m.created_at) >= new Date(p.created_at) - 5000,
        ),
    )
  }

  // ---------- REST (source of truth) ----------
  async function sync() {
    const res =
      role.value === 'client'
        ? await getCurrentConsultation()
        : await getConsultation(consultationId.value)
    const c = unwrap(res).consultation
    consultation.value = { ...consultation.value, ...c } // keeps `client` from the create response
    consultationId.value = c.id
    for (const m of c.messages || []) addMessage(m)
    if (c.staff_id) noAgent.value = false
    reconcile()
  }

  // ---------- socket ----------
  const endSession = () =>
    role.value === 'agent'
      ? refreshAndReconnect()
      : window.dispatchEvent(new CustomEvent('chat:ended', { detail: 'expired' }))

  async function onConnect() {
    connected.value = true
    try {
      if (!consultationId.value) await sync()
      const res = await joinConsultation(consultationId.value) // join the room first...
      if (!res.ok) {
        if (res.code === 'TOKEN_EXPIRED') endSession()
        else error.value = 'You can’t access this consultation.'
        return
      }
      await sync() // ...then load state, so nothing is missed in between
      flushQueued()
    } catch {
      /* offline or timed out: the next connect tries again */
    }
  }

  const handlers = {
    connect: onConnect,
    disconnect: () => (connected.value = false),
    'message:new': (m) => m.consultation_id === consultationId.value && addMessage(m),
    'agent:joined': (p) => {
      if (p.consultationId !== consultationId.value) return
      consultation.value = {
        ...consultation.value,
        staff_id: p.staff_id,
        staff_firstname: p.staff_firstname,
        staff_lastname: p.staff_lastname,
      }
      noAgent.value = false
    },
    'offers:none': (p) => p.consultationId === consultationId.value && (noAgent.value = true),
    'consultation:closed': (p) => p.consultationId === consultationId.value && markClosed(),
    'client:session-ended': () => (clientLeft.value = true),
  }

  const register = () => Object.entries(handlers).forEach(([e, fn]) => socket.on(e, fn))
  const unregister = () => Object.entries(handlers).forEach(([e, fn]) => socket.off(e, fn))

  function markClosed() {
    consultation.value = { ...consultation.value, status: 'closed' }
  }

  // Open the chat. Client: no id needed (REST finds their consultation). Agent: pass the id.
  async function init(r, id = null) {
    stop()
    role.value = r
    consultationId.value = id
    if (r === 'client') consultation.value = { ...(useConsultation().current || {}) }
    loading.value = true
    try {
      await sync()
    } catch (e) {
      const s = e?.response?.status
      error.value =
        r === 'client' && (s === 401 || s === 404)
          ? ''
          : e?.response?.data?.error || 'Could not load the consultation.'
      if (r === 'client') consultation.value = null
      return false
    } finally {
      loading.value = false
    }
    register()
    if (r === 'client') socketConnect('client') // staff are already connected by App.vue
    if (socket.connected) onConnect()
    return true
  }

  function stop() {
    unregister()
    if (role.value === 'client') socketDisconnect()
    role.value = null
    consultationId.value = null
    consultation.value = null
    messages.value = []
    pending.value = []
    noAgent.value = clientLeft.value = false
    error.value = ''
  }

  // ---------- sending ----------
  async function deliver(item) {
    item.status = 'sending'
    try {
      const res = await sendMessage(consultationId.value, item.message)
      if (res.ok) {
        pending.value = pending.value.filter((p) => p.id !== item.id)
        addMessage(res.message) // now carries the database id
      } else if (res.code === 'TOKEN_EXPIRED') {
        item.status = 'queued' // refused before saving, safe to resend after the refresh
        endSession()
      } else {
        if (res.code === 'UNAVAILABLE') markClosed()
        item.status = 'failed'
      }
    } catch (e) {
      // offline: never reached the server, so it is safe to resend on reconnect.
      // timeout: it may have been saved, so don't auto-resend; sync() will show the truth.
      item.status = e.code === 'OFFLINE' ? 'queued' : 'failed'
    }
  }

  function send(text) {
    const item = reactive({
      id: `tmp-${crypto.randomUUID()}`,
      sender_id: selfId.value,
      message: text,
      created_at: new Date().toISOString(),
      status: 'sending',
    })
    pending.value.push(item)
    return deliver(item)
  }

  const flushQueued = () => pending.value.filter((p) => p.status === 'queued').forEach(deliver)
  const retry = (id) => {
    const p = pending.value.find((x) => x.id === id)
    if (p?.status === 'failed') deliver(p)
  }

  return {
    consultation,
    consultationId,
    timeline,
    selfId,
    noAgent,
    clientLeft,
    connected,
    loading,
    error,
    closed,
    canSend,
    init,
    stop,
    sync,
    send,
    retry,
    markClosed,
  }
})
