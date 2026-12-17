<script setup>
import ServiceGrid from '../../components/public/ServiceGrid.vue'
</script>
<template>
  <section class="py-16 md:py-24">
    <div class="mx-auto max-w-295 px-5 sm:px-8">
      <div v-reveal class="mb-12 max-w-160">
        <div class="eyebrow">SERVICES</div>
        <h1 class="mt-3 text-[32px] font-semibold leading-tight sm:text-[40px]">
          Every filing, handled end to end
        </h1>
        <p class="mt-4 text-[16px] leading-relaxed text-muted">
          Pick a service to start a consultation with one of our agents.
        </p>
      </div>
      <ServiceGrid />
    </div>
  </section>
</template>
