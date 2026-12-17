<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { getAgent } from '../../services/adminService'
import { unwrap, fullName, agentStatus } from '../../utils/normalize'
import { errMsg } from '../../services/api'
const route = useRoute()
const a = ref(null)
const loading = ref(true)
const error = ref('')
async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = unwrap(await getAgent(route.params.id))
    a.value = d?.agent ?? d
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
<template>
  <RouterLink
    to="/admin/agents"
    class="mb-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"
    ><ArrowLeft class="h-4 w-4" /> Agents</RouterLink
  >
  <State class="card" :loading="loading" :error="error" :empty="!a" @retry="load">
    <div class="card p-6">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">{{ fullName(a) }}</h1>
        <StatusBadge :status="agentStatus(a)" />
      </div>
      <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt class="text-gray-500">Email</dt>
          <dd>{{ a?.email }}</dd>
        </div>
      </dl>
    </div>
  </State>
</template>
