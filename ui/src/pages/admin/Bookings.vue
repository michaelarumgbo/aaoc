<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import { getBookings } from '../../services/adminService'
import { fullName, idOf, matches, unwrap } from '../../utils/normalize'
import { PLATFORMS, SERVICES } from '../../utils/services'
import { errMsg } from '../../services/api'
const items = ref([])
const loading = ref(true)
const error = ref('')
const q = ref('')
const service = ref('')
const rows = computed(() =>
  items.value.filter((b) => matches(b, q.value) && (!service.value || b.service === service.value)),
)
const platform = (v) => PLATFORMS.find((p) => p.value === v)?.label || v
async function load() {
  loading.value = true
  error.value = ''
  try {
    items.value = unwrap(await getBookings()).bookings || []
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
<template>
  <h1 class="text-2xl font-bold">Bookings</h1>
  <div class="mt-4 flex flex-wrap gap-3">
    <div class="relative w-full max-w-sm">
      <Search class="absolute left-3 top-2.5 h-4 w-4 text-gray-500" /><label class="sr-only" for="s"
        >Search bookings</label
      ><input id="s" v-model="q" class="input pl-9" placeholder="Search bookings" />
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
    empty-text="No bookings found."
    @retry="load"
  >
    <div class="card mt-4 overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-100 text-gray-500">
          <tr>
            <th class="p-3">Client</th>
            <th class="p-3">Email</th>
            <th class="p-3">Service</th>
            <th class="p-3">Date</th>
            <th class="p-3">Time</th>
            <th class="p-3">Platform</th>
            <th class="p-3">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in rows" :key="idOf(b)" class="border-t border-gray-200">
            <td class="p-3 font-medium">{{ fullName(b) }}</td>
            <td class="p-3">{{ b.email }}</td>
            <td class="p-3">{{ b.service }}</td>
            <td class="p-3">{{ String(b.booking_date).slice(0, 10) }}</td>
            <td class="p-3">{{ String(b.booking_time).slice(0, 5) }}</td>
            <td class="p-3">{{ platform(b.platform) }}</td>
            <td class="p-3">
              <StatusBadge :status="b.status" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </State>
</template>
