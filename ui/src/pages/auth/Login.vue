<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Eye, EyeOff, Scale } from 'lucide-vue-next'
import Field from '../../components/forms/Field.vue'
import { useAuth } from '../../stores/auth'
import { useErrors, emailOk } from '../../utils/validate'
import { errMsg } from '../../services/api'
const auth = useAuth()
const router = useRouter()
const route = useRoute()
const form = reactive({ email: '', password: '' })
const { errors, check } = useErrors()
const show = ref(false)
const loading = ref(false)
const apiError = ref('')
async function submit() {
  apiError.value = ''
  if (!check(form, { email: ['Email', emailOk], password: ['Password'] })) return
  loading.value = true
  try {
    const u = await auth.login({ ...form })
    const r = route.query.redirect
    router.push(r && String(r).startsWith(auth.homeFor(u.role)) ? r : auth.homeFor(u.role))
  } catch (e) {
    apiError.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
</script>
<template>
  <div class="flex min-h-screen items-center justify-center bg-navy px-4">
    <form
      class="card w-full max-w-sm space-y-4 border-t-4 border-t-gold p-6"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center gap-2 text-lg font-bold text-navy">
        <Scale class="h-5 w-5 text-gold" /> AACO
      </div>
      <h1 class="text-xl font-semibold">Sign in</h1>
      <Field
        v-model="form.email"
        type="email"
        label="Email"
        :error="errors.email"
        autocomplete="username"
      />
      <Field
        v-model="form.password"
        :type="show ? 'text' : 'password'"
        label="Password"
        :error="errors.password"
        autocomplete="current-password"
      >
        <template #suffix
          ><button
            type="button"
            class="absolute right-2 top-2 text-gray-500"
            :aria-label="show ? 'Hide password' : 'Show password'"
            @click="show = !show"
          >
            <component :is="show ? EyeOff : Eye" class="h-5 w-5" /></button
        ></template>
      </Field>
      <p v-if="apiError" class="rounded-md bg-gray-100 p-3 text-sm" role="alert">{{ apiError }}</p>
      <button class="btn btn-primary w-full" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
      <RouterLink to="/" class="block text-center text-sm text-gray-500 hover:underline"
        >Back to site</RouterLink
      >
    </form>
  </div>
</template>
