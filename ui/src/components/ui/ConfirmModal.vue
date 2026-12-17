<script setup>
import { watch, ref, nextTick } from 'vue'
const props = defineProps({
  open: Boolean,
  title: String,
  message: String,
  confirmText: { default: 'Confirm' },
  loading: Boolean,
})
const emit = defineEmits(['confirm', 'cancel'])
const btn = ref(null)
watch(
  () => props.open,
  async (o) => {
    if (o) {
      await nextTick()
      btn.value?.focus()
    }
  },
)
</script>
<template>
  <div
    v-if="open"
    class="fixed inset-0 z-40 flex items-center justify-center bg-gray-800/50 p-4"
    @keydown.esc="emit('cancel')"
  >
    <div role="dialog" aria-modal="true" class="card w-full max-w-md p-6">
      <h2 class="text-lg font-semibold">{{ title }}</h2>
      <p class="mt-2 text-sm text-gray-500">{{ message }}</p>
      <slot />
      <div class="mt-6 flex justify-end gap-2">
        <button ref="btn" class="btn btn-ghost" :disabled="loading" @click="emit('cancel')">
          Cancel
        </button>
        <button class="btn btn-danger" :disabled="loading" @click="emit('confirm')">
          {{ loading ? 'Working…' : confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>
