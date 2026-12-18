import { defineStore } from 'pinia'
import { ref } from 'vue'
import socket, { acceptConsultation, declineOffer } from '../services/socket_functions'
import router from '../router'
import { useToast } from './toast'

const MESSAGES = {
  OFFER_EXPIRED: 'That offer has expired.',
  UNAVAILABLE: 'Another agent already took this consultation.',
  AT_CAPACITY: 'You already have 3 open consultations.',
  FORBIDDEN: 'You can’t accept this consultation.',
}

// Incoming consultation offers for the logged-in agent.
export const useOffers = defineStore('offers', () => {
  const toast = useToast()
  const list = ref([]) // [{ consultationId, service, clientFirstname, clientLastname, expiresAt }]
  const busy = ref(false)

  const remove = (id) => (list.value = list.value.filter((o) => o.consultationId !== id))
  const handlers = {
    // the server re-sends live offers on every (re)connect, so de-dupe
    'offer:new': (o) =>
      !list.value.some((x) => x.consultationId === o.consultationId) && list.value.push(o),
    'offer:expired': ({ consultationId }) => remove(consultationId),
    'offer:cancelled': ({ consultationId }) => {
      remove(consultationId)
      toast.info('The client closed that consultation before it could be assigned.')
    },
  }

  function start() {
    stop()
    for (const [event, fn] of Object.entries(handlers)) socket.on(event, fn)
  }
  function stop() {
    for (const [event, fn] of Object.entries(handlers)) socket.off(event, fn)
    list.value = []
  }

  async function accept(offer) {
    busy.value = true
    try {
      const res = await acceptConsultation(offer.consultationId)
      if (res.ok) {
        remove(offer.consultationId)
        router.push(`/agent/consultations/${offer.consultationId}`)
      } else {
        remove(offer.consultationId)
        toast.error(MESSAGES[res.code] || 'Could not accept this consultation.')
      }
    } catch {
      toast.error('Connection problem. Please try again.') // offer stays so they can retry
    } finally {
      busy.value = false
    }
  }

  async function decline(offer) {
    remove(offer.consultationId)
    try {
      await declineOffer(offer.consultationId)
    } catch {
      /* the offer expires on its own */
    }
  }

  return { list, busy, start, stop, accept, decline, remove }
})
