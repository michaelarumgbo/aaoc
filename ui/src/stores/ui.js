import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useUi = defineStore('ui', () => {
  const agentModal = ref(false)
  return {
    agentModal,
    openAgent: () => (agentModal.value = true),
    closeAgent: () => (agentModal.value = false),
  }
})
