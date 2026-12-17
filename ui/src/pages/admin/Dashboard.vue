<script setup>
import { ref, computed, onMounted } from 'vue'
import { UserCog, UserCheck, UserX, Users, CheckCircle2 } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import { getAgents, getClients, getConsultations } from '../../services/adminService'
import { list, agentStatus } from '../../utils/normalize'
import { errMsg } from '../../services/api'
const agents = ref([]),
  clients = ref([]),
  cons = ref([])
const loading = ref(true)
const error = ref('')
// No stats endpoint exists, so counts come from the list endpoints.
async function load() {
  loading.value = true
  error.value = ''
  try {
    const [a, c, k] = await Promise.all([getAgents(), getClients(), getConsultations()])
    agents.value = list(a)
    clients.value = list(c)
    cons.value = list(k)
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
const cards = computed(() => [
  { l: 'Total agents', v: agents.value.length, i: UserCog },
  {
    l: 'Active agents',
    v: agents.value.filter((a) => agentStatus(a) === 'active').length,
    i: UserCheck,
  },
  {
    l: 'Inactive agents',
    v: agents.value.filter((a) => agentStatus(a) !== 'active').length,
    i: UserX,
  },
  { l: 'Total clients', v: clients.value.length, i: Users },
  { l: 'Closed consultations', v: cons.value.length, i: CheckCircle2 },
])
onMounted(load)
</script>
<template>
  <h1 class="text-2xl font-bold">Overview</h1>
  <State class="card mt-6" :loading="loading" :error="error" @retry="load">
    <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="c in cards" :key="c.l" class="card flex items-center gap-4 p-5">
        <span class="flex h-10 w-10 items-center justify-center rounded-md bg-navy">
          <component :is="c.i" class="h-5 w-5 text-gold" />
        </span>
        <div>
          <p class="text-2xl font-semibold">{{ c.v }}</p>
          <p class="text-sm text-gray-500">{{ c.l }}</p>
        </div>
      </div>
    </div>
  </State>
</template>
