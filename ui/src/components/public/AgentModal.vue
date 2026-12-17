<script setup>
import { reactive, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Field from '../forms/Field.vue'
import { useUi } from '../../stores/ui'
import { useConsultation } from '../../stores/consultation'
import { SERVICES } from '../../utils/services'
import { useErrors, emailOk } from '../../utils/validate'
import { errMsg } from '../../services/api'
const ui = useUi()
const store = useConsultation()
const router = useRouter()
const names = SERVICES.map((s) => s.name)
const form = reactive({ firstname: '', lastname: '', email: '', service: '' })
const { errors, check } = useErrors()
const loading = ref(false)
const apiError = ref('')
watch(
  () => ui.agentModal,
  (o) => {
    document.body.style.overflow = o ? 'hidden' : ''
    if (!o) apiError.value = ''
  },
)
const onKey = (e) => {
  if (e.key === 'Escape' && ui.agentModal) ui.closeAgent()
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})
async function submit() {
  apiError.value = ''
  if (
    !check(form, {
      firstname: ['First name'],
      lastname: ['Last name'],
      email: ['Email', emailOk],
      service: ['Service'],
    })
  )
    return
  loading.value = true
  try {
    await store.create({ ...form })
    ui.closeAgent()
    router.replace({ name: 'current' })
  } catch (e) {
    apiError.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <Transition
    enter-active-class="transition duration-200"
    enter-from-class="opacity-0"
    leave-active-class="transition duration-200"
    leave-to-class="opacity-0"
  >
    <div
      v-if="ui.agentModal"
      class="fixed inset-0 z-100 flex items-center justify-center bg-navy/55 p-6 backdrop-blur-sm"
      @mousedown.self="ui.closeAgent()"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="agentTitle"
        class="relative max-h-[88vh] w-full max-w-110 overflow-y-auto border border-line bg-paper p-8 shadow-[0_24px_60px_rgba(16,30,43,0.25)] sm:p-9"
      >
        <button
          type="button"
          aria-label="Close"
          class="absolute right-4 top-4 flex h-7.5 w-7.5 items-center justify-center rounded-full border border-line text-base text-muted transition-colors hover:border-gold hover:text-gold"
          @click="ui.closeAgent()"
        >
          &times;
        </button>
        <h3 id="agentTitle" class="mb-2 font-display text-[23px] font-semibold">
          Speak with an agent
        </h3>
        <p class="mb-6 text-[14.5px] leading-relaxed text-muted">
          Tell us who you are and what you need. You’ll enter a live chat and an agent will join as
          soon as one is available.
        </p>
        <form class="space-y-4" novalidate @submit.prevent="submit">
          <Field
            v-model="form.firstname"
            label="First name"
            :error="errors.firstname"
            autocomplete="given-name"
          />
          <Field
            v-model="form.lastname"
            label="Last name"
            :error="errors.lastname"
            autocomplete="family-name"
          />
          <Field
            v-model="form.email"
            type="email"
            label="Email"
            :error="errors.email"
            autocomplete="email"
          />
          <Field
            v-model="form.service"
            select
            :options="names"
            label="What’s this about?"
            :error="errors.service"
          />
          <p v-if="apiError" class="border border-line bg-gray-100 p-3 text-sm" role="alert">
            {{ apiError }}
          </p>
          <button class="btn btn-primary w-full" :disabled="loading">
            {{ loading ? 'Connecting…' : 'Start chat' }}
          </button>
        </form>
      </div>
    </div>
  </Transition>
</template>
