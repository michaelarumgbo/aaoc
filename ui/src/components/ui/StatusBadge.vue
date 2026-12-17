<script setup>
defineProps({ status: String })
const tone = (s) =>
  ['closed', 'inactive', 'suspended', 'cancelled'].includes((s || '').toLowerCase())
    ? 'bg-gray-200 text-gray-800'
    : 'bg-blue-100 text-gray-800'
</script>
<template>
  <span
    class="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
    :class="tone(status)"
    >{{ status || '—' }}</span
  >
</template>
