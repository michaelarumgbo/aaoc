<script setup>
import { ref, computed, onMounted } from 'vue'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { useAuth } from '../../stores/auth'
import { getConsultations } from '../../services/agentService'
import { fullName, dateFmt, unwrap } from '../../utils/normalize'
import { errMsg } from '../../services/api'
const auth = useAuth()
const items = ref([])
const loading = ref(true)
const error = ref('')
// GET /agent/consultations returns unquoted SQL aliases, which Postgres lowercases:
// consultationid, clientfirstname, clientlastname, status, createdat.
const rows = computed(() =>
  items.value.map((c) => ({
    id: c.consultationid,
    name: `${c.clientfirstname} ${c.clientlastname}`,
    status: c.status,
    createdAt: c.createdat,
  })),
)
const open = computed(() => rows.value.filter((r) => r.status !== 'closed').length)
const closed = computed(() => rows.value.filter((r) => r.status === 'closed').length)
async function load() {
  loading.value = true
  error.value = ''
  try {
    items.value = unwrap(await getConsultations()).consultations || []
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
<template>
  <h1 class="text-2xl font-bold">Welcome, {{ fullName(auth.user) || 'agent' }}</h1>
  <div class="mt-6 grid gap-4 md:grid-cols-3">
    <section class="card p-5 md:col-span-1">
      <h2 class="font-semibold">Your profile</h2>
      <dl class="mt-3 space-y-2 text-sm">
        <div>
          <dt class="text-gray-500">Name</dt>
          <dd>{{ fullName(auth.user) || '—' }}</dd>
        </div>
        <div>
          <dt class="text-gray-500">Email</dt>
          <dd class="break-all">{{ auth.user?.email }}</dd>
        </div>
      </dl>
    </section>
    <div class="card p-5">
      <p class="text-2xl font-semibold">{{ open }}</p>
      <p class="text-sm text-gray-500">Open consultations</p>
    </div>
    <div class="card p-5">
      <p class="text-2xl font-semibold">{{ closed }}</p>
      <p class="text-sm text-gray-500">Closed consultations</p>
    </div>
  </div>
  <h2 class="mt-8 text-lg font-semibold">Your consultations</h2>
  <State
    class="card mt-3"
    :loading="loading"
    :error="error"
    :empty="!rows.length"
    empty-text="No consultations assigned to you yet."
    @retry="load"
  >
    <div class="card mt-3 overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-100 text-gray-500">
          <tr>
            <th class="p-3">Client</th>
            <th class="p-3">Status</th>
            <th class="p-3">Created</th>
            <th class="p-3"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" class="border-t border-gray-200">
            <td class="p-3 font-medium">{{ r.name }}</td>
            <td class="p-3"><StatusBadge :status="r.status" /></td>
            <td class="p-3">{{ dateFmt(r.createdAt) }}</td>
            <td class="p-3 text-right">
              <RouterLink :to="`/agent/consultations/${r.id}`" class="btn btn-ghost"
                >Open</RouterLink
              >
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </State>
</template>
