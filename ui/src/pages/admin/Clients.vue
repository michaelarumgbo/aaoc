<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import { getClients } from '../../services/adminService'
import { list, fullName, idOf, matches } from '../../utils/normalize'
import { errMsg } from '../../services/api'
const items = ref([])
const loading = ref(true)
const error = ref('')
const q = ref('')
const sel = ref(null)
const rows = computed(() => items.value.filter((c) => matches(c, q.value)))
async function load() {
  loading.value = true
  error.value = ''
  try {
    items.value = list(await getClients())
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>
<template>
  <h1 class="text-2xl font-bold">Clients</h1>
  <div class="relative mt-4 max-w-sm">
    <Search class="absolute left-3 top-2.5 h-4 w-4 text-gray-500" /><label class="sr-only" for="s"
      >Search clients</label
    ><input id="s" v-model="q" class="input pl-9" placeholder="Search clients" />
  </div>
  <State
    class="card mt-4"
    :loading="loading"
    :error="error"
    :empty="!rows.length"
    empty-text="No clients found."
    @retry="load"
  >
    <div class="card mt-4 overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-100 text-gray-500">
          <tr>
            <th class="p-3">Name</th>
            <th class="p-3">Email</th>
            <th class="p-3"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in rows" :key="idOf(c)" class="border-t border-gray-200">
            <td class="p-3 font-medium">{{ fullName(c) }}</td>
            <td class="p-3">{{ c.email }}</td>
            <td class="p-3 text-right">
              <button class="btn btn-ghost" @click="sel = c">View</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </State>
  <div v-if="sel" class="fixed inset-0 z-40 flex items-center justify-center bg-gray-800/50 p-4">
    <div role="dialog" aria-modal="true" class="card w-full max-w-md p-6">
      <h2 class="text-lg font-semibold">{{ fullName(sel) }}</h2>
      <dl class="mt-3 space-y-2 text-sm">
        <div>
          <dt class="text-gray-500">Email</dt>
          <dd>{{ sel.email }}</dd>
        </div>
      </dl>
      <div class="mt-6 flex justify-end">
        <button class="btn btn-ghost" @click="sel = null">Close</button>
      </div>
    </div>
  </div>
</template>
