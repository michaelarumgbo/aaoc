<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Scale, Menu, X, LogOut } from 'lucide-vue-next'
import { useAuth } from '../stores/auth'
import { fullName } from '../utils/normalize'
defineProps({ links: Array, area: String })
const auth = useAuth()
const router = useRouter()
const open = ref(false)
const out = async () => {
  await auth.logout().catch(() => {})
  router.push('/login')
}
</script>
<template>
  <div class="min-h-screen bg-gray-100 md:flex">
    <div v-if="open" class="fixed inset-0 z-30 bg-gray-800/40 md:hidden" @click="open = false" />
    <aside
      class="fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-navy text-white transition-transform md:static md:translate-x-0"
      :class="open ? '' : '-translate-x-full'"
    >
      <div class="flex items-center justify-between px-4 py-4">
        <span class="flex items-center gap-2 font-bold">
          <Scale class="h-5 w-5 text-gold" /> AACO
          <span class="text-xs font-normal text-gold">{{ area }}</span>
        </span>
        <button class="md:hidden" aria-label="Close menu" @click="open = false">
          <X class="h-5 w-5" />
        </button>
      </div>
      <nav class="flex-1 space-y-1 px-2" aria-label="Dashboard">
        <RouterLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          :end="l.end"
          @click="open = false"
          class="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          active-class="!bg-white/10 !text-gold font-medium"
          :exact-active-class="l.end ? '!bg-white/10 !text-gold font-medium' : ''"
        >
          <component :is="l.icon" class="h-4 w-4" />{{ l.label }}
        </RouterLink>
      </nav>
      <div class="border-t border-white/10 p-3 text-sm">
        <p class="truncate font-medium">{{ fullName(auth.user) || auth.user?.email }}</p>
        <p class="mb-2 text-xs text-gold">{{ auth.role }}</p>
        <button class="btn w-full bg-white/10 text-white hover:bg-white/20" @click="out">
          <LogOut class="h-4 w-4" /> Sign out
        </button>
      </div>
    </aside>
    <div class="min-w-0 flex-1">
      <header
        class="flex items-center gap-3 border-b-2 border-gold bg-navy px-4 py-3 text-white md:hidden"
      >
        <button aria-label="Open menu" @click="open = true">
          <Menu class="h-6 w-6" /></button
        ><span class="font-bold">AACO</span>
      </header>
      <main class="mx-auto max-w-5xl p-4 md:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
