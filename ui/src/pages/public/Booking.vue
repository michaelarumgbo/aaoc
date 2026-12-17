<script setup>
import { reactive, ref } from 'vue'
import Field from '../../components/forms/Field.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { SERVICES, PLATFORMS } from '../../utils/services'
import { useErrors, emailOk } from '../../utils/validate'
import { createBooking } from '../../services/clientService'
import { unwrap } from '../../utils/normalize'
import { errMsg } from '../../services/api'
import { useToast } from '../../stores/toast'
const toast = useToast()
const names = SERVICES.map((s) => s.name)
const form = reactive({
  firstname: '',
  lastname: '',
  email: '',
  service: '',
  booking_date: '',
  booking_time: '',
  platform: '',
})
const { errors, check } = useErrors()
const loading = ref(false)
const apiError = ref('')
const result = ref(null)
// Backend requires a date after today (Africa/Lagos) and a time between 08:00 and 16:00.
const tomorrow = new Date(Date.now() + 864e5).toLocaleDateString('en-CA', {
  timeZone: 'Africa/Lagos',
})
async function submit() {
  apiError.value = ''
  const ok = check(form, {
    firstname: ['First name'],
    lastname: ['Last name'],
    email: ['Email', emailOk],
    service: ['Service'],
    booking_date: ['Date'],
    booking_time: ['Time'],
    platform: ['Meeting platform'],
  })
  if (ok && form.booking_date < tomorrow) errors.booking_date = 'Choose a date after today.'
  if (ok && (form.booking_time < '08:00' || form.booking_time > '16:00'))
    errors.booking_time = 'Choose a time between 08:00 and 16:00.'
  if (!ok || Object.keys(errors).length) return
  loading.value = true
  try {
    const d = unwrap(await createBooking({ ...form }))
    result.value = d.booking
    toast.success('Booking request sent.')
  } catch (e) {
    apiError.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="mx-auto max-w-xl px-4 py-12">
    <div v-if="result" class="card p-6">
      <h1 class="text-xl font-semibold">Booking request sent</h1>
      <dl class="mt-3 space-y-1 text-sm">
        <div>Service: {{ result.service }}</div>
        <div>Date: {{ result.booking_date?.slice(0, 10) }}</div>
        <div>Time: {{ result.booking_time }}</div>
        <div>Platform: {{ PLATFORMS.find((p) => p.value === result.platform)?.label }}</div>
      </dl>
      <p class="mt-3 text-sm text-gray-500">You will recieve a mail shortly</p>
    </div>
    <form v-else class="card space-y-4 p-6" novalidate @submit.prevent="submit">
      <div class="eyebrow">BOOKING</div>
      <h1 class="text-[28px] font-semibold leading-tight">Book a consultation</h1>
      <div class="grid gap-4 sm:grid-cols-2">
        <Field v-model="form.firstname" label="First name" :error="errors.firstname" />
        <Field v-model="form.lastname" label="Last name" :error="errors.lastname" />
      </div>
      <Field v-model="form.email" type="email" label="Email" :error="errors.email" />
      <Field
        v-model="form.service"
        select
        :options="names"
        label="Service"
        :error="errors.service"
      />
      <div class="grid gap-4 sm:grid-cols-2">
        <Field
          v-model="form.booking_date"
          type="date"
          :min="tomorrow"
          label="Date"
          :error="errors.booking_date"
        />
        <Field
          v-model="form.booking_time"
          type="time"
          min="08:00"
          label="Time (08:00–16:00)"
          :error="errors.booking_time"
        />
      </div>
      <Field
        v-model="form.platform"
        select
        :options="PLATFORMS"
        label="Meeting platform"
        :error="errors.platform"
      />
      <p v-if="apiError" class="rounded-md bg-gray-100 p-3 text-sm" role="alert">{{ apiError }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">
        {{ loading ? 'Sending…' : 'Request booking' }}
      </button>
    </form>
  </div>
</template>
