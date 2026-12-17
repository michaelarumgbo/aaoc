<script setup>
import { Loader2, Inbox, AlertCircle } from 'lucide-vue-next'
defineProps({
  loading: Boolean,
  error: String,
  empty: Boolean,
  emptyText: { default: 'Nothing to show yet.' },
})
defineEmits(['retry'])
</script>
<template>
  <div v-if="loading" class="flex items-center justify-center gap-2 p-10 text-sm text-gray-500">
    <Loader2 class="h-4 w-4 animate-spin" /> Loading…
  </div>
  <div v-else-if="error" class="p-10 text-center text-sm">
    <AlertCircle class="mx-auto mb-2 h-6 w-6 text-gray-500" />
    <p>{{ error }}</p>
    <button class="btn btn-ghost mt-3" @click="$emit('retry')">Try again</button>
  </div>
  <div v-else-if="empty" class="p-10 text-center text-sm text-gray-500">
    <Inbox class="mx-auto mb-2 h-6 w-6" />{{ emptyText }}
  </div>
  <slot v-else />
</template>
