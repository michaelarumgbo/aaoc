<script setup>
import { X } from 'lucide-vue-next'
import { useToast } from '../../stores/toast'
const t = useToast()
</script>
<template>
  <div
    class="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2"
    aria-live="polite"
  >
    <div
      v-for="i in t.items"
      :key="i.id"
      class="card flex items-start justify-between gap-3 p-3 text-sm"
      :class="
        i.type === 'error'
          ? 'border-l-4 border-l-gray-800'
          : i.type === 'success'
            ? 'border-l-4 border-l-blue-600'
            : ''
      "
    >
      <span>{{ i.message }}</span>
      <button @click="t.remove(i.id)" aria-label="Dismiss">
        <X class="h-4 w-4 text-gray-500" />
      </button>
    </div>
  </div>
</template>
