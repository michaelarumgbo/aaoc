<script setup>
import { SERVICES } from '../../utils/services'
</script>
<template>
  <div v-reveal class="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
    <article
      v-for="s in SERVICES"
      :key="s.code"
      class="flex flex-col bg-paper p-7 transition-colors hover:bg-white"
    >
      <div class="mb-5 flex items-start justify-between">
        <span class="font-mono2 text-[11px] tracking-wide text-gold">{{ s.code }}</span>
        <span
          class="rounded-full border border-line px-2 py-0.5 font-mono2 text-[9.5px] tracking-wider text-muted"
          >{{ s.agency }}</span
        >
      </div>
      <h3 class="mb-2.5 text-[19px] font-semibold leading-snug text-navy">{{ s.name }}</h3>
      <p class="flex-1 text-[14.5px] leading-relaxed text-muted">{{ s.desc }}</p>
      <RouterLink
        :to="{ name: 'consult', query: { service: s.name } }"
        class="mt-5 font-mono2 text-[12px] font-medium tracking-wide text-navy hover:text-gold"
        >Request consultation →</RouterLink
      >
    </article>
  </div>
</template>
