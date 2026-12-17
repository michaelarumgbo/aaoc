import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useToast = defineStore('toast', () => {
  const items = ref([])
  let n = 0
  const push = (message, type = 'info') => {
    const id = ++n
    items.value.push({ id, message, type })
    setTimeout(() => remove(id), 4500)
  }
  const remove = (id) => (items.value = items.value.filter((t) => t.id !== id))
  return {
    items,
    remove,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m),
  }
})
