<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Field from '../../components/forms/Field.vue'
import { SERVICES } from '../../utils/services'
import { useErrors, emailOk } from '../../utils/validate'
import { useConsultation } from '../../stores/consultation'
import { useToast } from '../../stores/toast'
import { errMsg } from '../../services/api'
const route = useRoute()
const router = useRouter()
const store = useConsultation()
const toast = useToast()
const names = SERVICES.map((s) => s.name)
const form = reactive({
  firstname: '',
  lastname: '',
  email: '',
  service: names.includes(route.query.service) ? route.query.service : '',
})
const { errors, check } = useErrors()
const loading = ref(false)
const apiError = ref('')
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
    router.replace({ name: 'current' })
  } catch (e) {
    apiError.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="mx-auto max-w-xl px-4 py-12">
    <form class="card space-y-4 p-6" novalidate @submit.prevent="submit">
      <div class="eyebrow">CONSULTATION</div>
      <h1 class="text-[28px] font-semibold leading-tight">Request a consultation</h1>
      <div class="grid gap-4 sm:grid-cols-2">
        <Field
          v-model="form.firstname"
          label="First name"
          :error="errors.firstname"
          autocomplete="given-name"
        /><Field
          v-model="form.lastname"
          label="Last name"
          :error="errors.lastname"
          autocomplete="family-name"
        />
      </div>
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
        label="Service"
        :error="errors.service"
      />
      <p v-if="apiError" class="rounded-md bg-gray-100 p-3 text-sm" role="alert">{{ apiError }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">
        {{ loading ? 'Connecting…' : 'Start consultation' }}
      </button>
    </form>
  </div>
</template>
