<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ConsultationDetails from '../../components/ui/ConsultationDetails.vue'
import { getConsultations } from '../../services/adminService'
import { list, fullName, idOf, matches } from '../../utils/normalize'
import { SERVICES } from '../../utils/services'
import { errMsg } from '../../services/api'
const items = ref([])
const loading = ref(true)
const error = ref('')
const q = ref('')
const service = ref('')
const sel = ref(null)
const rows = computed(() =>
  items.value.filter((c) => matches(c, q.value) && (!service.value || c.service === service.value)),
)
async function load() {
  loading.value = true
  error.value = ''
  try {
    items.value = list(await getConsultations())
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
<template>
  <h1 class="text-2xl font-bold">Closed consultations</h1>
  <div class="mt-4 flex flex-wrap gap-3">
    <div class="relative w-full max-w-sm">
      <Search class="absolute left-3 top-2.5 h-4 w-4 text-gray-500" /><label class="sr-only" for="s"
        >Search consultations</label
      ><input id="s" v-model="q" class="input pl-9" placeholder="Search consultations" />
    </div>
    <div>
      <label class="sr-only" for="f">Filter by service</label
      ><select id="f" v-model="service" class="input">
        <option value="">All services</option>
        <option v-for="s in SERVICES" :key="s.name">{{ s.name }}</option>
      </select>
    </div>
  </div>
  <State
    class="card mt-4"
    :loading="loading"
    :error="error"
    :empty="!rows.length"
    empty-text="No consultations found."
    @retry="load"
  >
    <div class="card mt-4 overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-100 text-gray-500">
          <tr>
            <th class="p-3">ID</th>
            <th class="p-3">Client</th>
            <th class="p-3">Agent</th>
            <th class="p-3">Service</th>
            <th class="p-3">Status</th>
            <th class="p-3"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in rows" :key="idOf(c)" class="border-t border-gray-200">
            <td class="max-w-[8rem] truncate p-3">{{ idOf(c) }}</td>
            <td class="p-3">{{ fullName(c, 'client_') }}</td>
            <td class="p-3">{{ fullName(c, 'staff_') || '—' }}</td>
            <td class="p-3">{{ c.service }}</td>
            <td class="p-3">
              <StatusBadge status="closed" />
            </td>
            <td class="p-3 text-right">
              <button class="btn btn-ghost" @click="sel = c">Details</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </State>
  <div v-if="sel" class="fixed inset-0 z-40 flex items-center justify-center bg-gray-800/50 p-4">
    <div role="dialog" aria-modal="true" class="card w-full max-w-lg p-6">
      <h2 class="mb-4 text-lg font-semibold">Consultation details</h2>
      <ConsultationDetails :c="sel" />
      <div class="mt-6 flex justify-end">
        <button class="btn btn-ghost" @click="sel = null">Close</button>
      </div>
    </div>
  </div>
</template>
