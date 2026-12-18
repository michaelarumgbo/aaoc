import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as svc from '../services/clientService'
import { unwrap } from '../utils/normalize'
// POST /consultations returns { id, service, client } (no status: a new one is 'open'); GET /current returns status but not the client,
// so the client from the create response is kept in memory.
export const useConsultation = defineStore('consultation', () => {
  const current = ref(null)
  const loading = ref(false)
  async function create(payload) {
    const d = unwrap(await svc.createConsultation(payload))
    current.value = { ...d.consultation, status: 'open' }
    return current.value
  }
  async function fetchCurrent() {
    loading.value = true
    try {
      const d = unwrap(await svc.getCurrentConsultation())
      current.value = {
        client: current.value?.client,
        status: current.value?.status || 'open',
        ...d.consultation,
      }
      console.log(d.consultation)
    } finally {
      loading.value = false
    }
  }
  async function close() {
    await svc.closeCurrentConsultation()
    current.value = { ...current.value, status: 'closed' }
  }
  const reset = () => {
    current.value = null
  }
  return { current, loading, create, fetchCurrent, close, reset }
})
