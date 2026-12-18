<script setup>
import { ref } from 'vue'
import { Menu, X } from 'lucide-vue-next'
import AgentModal from '../components/public/AgentModal.vue'
import { useUi } from '../stores/ui'
const ui = useUi()
const open = ref(false)
const links = [
  ['Services', '/#services'],
  ['Process', '/#process'],
  ['Why AACO', '/#why'],
  ['Contact', '/#contact'],
]
</script>
<template>
  <div class="flex min-h-screen flex-col overflow-x-hidden selection:bg-gold selection:text-white">
    <header class="sticky top-0 z-50 border-b border-line bg-cream/90 backdrop-blur-md">
      <div class="mx-auto flex h-19.5 max-w-295 items-center justify-between px-5 sm:px-8">
        <RouterLink
          to="/"
          class="flex items-center gap-2.5 font-display text-[22px] font-semibold tracking-tight text-navy"
        >
          <span
            class="flex h-7.5 w-7.5 items-center justify-center rounded-full border-[1.4px] border-gold text-[14px] font-bold text-gold"
            >A</span
          >AACO
        </RouterLink>
        <nav class="hidden items-center gap-9 md:flex" aria-label="Main">
          <RouterLink
            v-for="l in links"
            :key="l[1]"
            :to="l[1]"
            class="group relative py-1 text-[14.5px] font-medium text-muted transition-colors hover:text-navy"
            >{{ l[0] }}
            <span
              class="absolute bottom-0 left-0 h-px w-0 bg-gold transition-all duration-300 group-hover:w-full"
            ></span>
          </RouterLink>
        </nav>
        <div class="hidden items-center gap-3.5 md:flex">
          <button type="button" class="btn btn-ghost gap-2.5" @click="ui.openAgent()">
            <span class="relative h-2 w-2 rounded-full bg-[#3E8E63]"
              ><span
                class="absolute -inset-1 animate-pulse-ring rounded-full border border-[#3E8E63]"
              ></span></span
            >Speak with an Agent
          </button>
          <RouterLink to="/booking" class="btn btn-primary">Book Consultation</RouterLink>
        </div>
        <button
          type="button"
          class="p-2 text-navy md:hidden"
          :aria-expanded="open"
          aria-label="Toggle menu"
          @click="open = !open"
        >
          <component :is="open ? X : Menu" class="h-6 w-6" />
        </button>
      </div>
      <div
        v-if="open"
        class="flex flex-col gap-4 border-t border-line bg-cream px-5 py-5 md:hidden"
        @click="open = false"
      >
        <RouterLink
          v-for="l in links"
          :key="l[1]"
          :to="l[1]"
          class="text-[15px] font-medium text-navy"
          >{{ l[0] }}
        </RouterLink>
        <button type="button" class="btn btn-ghost w-full" @click="ui.openAgent()">
          Speak with an Agent
        </button>
        <RouterLink to="/booking" class="btn btn-primary w-full">Book Consultation</RouterLink>
      </div>
    </header>
    <main class="flex-1">
      <RouterView />
    </main>
    <footer class="bg-navy pb-7 pt-16 text-cream/60">
      <div class="mx-auto max-w-295 px-5 sm:px-8">
        <div
          class="grid gap-10 border-b border-cream/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]"
        >
          <div>
            <div class="mb-3.5 font-display text-xl font-semibold text-cream">AACO - ARUMGBO, ARUMGBO & CO</div>
            <p class="max-w-70 text-sm leading-relaxed">
              Your trusted legal partner in Abuja, Nigeria. We provide expert legal counsel, corporate services, 
              and regulatory compliance solutions tailored to individuals and businesses.
            </p>
          </div>
          <div>
            <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-cream">Services</h4>
            <RouterLink to="/services" class="block py-1.5 text-sm hover:text-gold-light"
              >All services</RouterLink
            >
            <RouterLink to="/consultation/new" class="block py-1.5 text-sm hover:text-gold-light"
              >Get consultation
            </RouterLink>
            <RouterLink to="/booking" class="block py-1.5 text-sm hover:text-gold-light"
              >Book a meeting</RouterLink
            >
          </div>
          <div>
            <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-cream">Firm</h4>
            <RouterLink to="/#process" class="block py-1.5 text-sm hover:text-gold-light"
              >How it works</RouterLink
            >
            <RouterLink to="/#why" class="block py-1.5 text-sm hover:text-gold-light"
              >Why AACO</RouterLink
            >
            <RouterLink to="/login" class="block py-1.5 text-sm hover:text-gold-light"
              >Staff sign in</RouterLink
            >
          </div>
          <div>
            <h4 class="mb-4 text-xs font-semibold uppercase tracking-wider text-cream">Contact</h4>
            <a
              href="mailto:arumgboifeanyi@gmail.com"
              class="block py-1.5 text-sm hover:text-gold-light"
              >arumgboifeanyi@gmail.com</a
            >
            <a href="tel:+2349031890631" class="block py-1.5 text-sm hover:text-gold-light"
              >+234 903 189 0631</a
            >
            <span class="block py-1.5 text-sm">Wuse Zone 5, FCT Abuja</span>
          </div>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 pt-6 text-[12.5px]">
          <span>© {{ new Date().getFullYear() }} AACO - ARUMGBO, ARUMGBO & CO. All rights reserved.</span
          ><span>Registered with the Corporate Affairs Commission, Nigeria.</span>
        </div>
      </div>
    </footer>
    <AgentModal />
  </div>
</template>
