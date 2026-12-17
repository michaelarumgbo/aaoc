<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Search, Plus, Copy } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ConfirmModal from '../../components/ui/ConfirmModal.vue'
import Field from '../../components/forms/Field.vue'
import { getAgents, createAgent, suspendAgent } from '../../services/adminService'
import { list, fullName, idOf, agentStatus, matches, unwrap } from '../../utils/normalize'
import { useErrors } from '../../utils/validate'
import { errMsg } from '../../services/api'
import { useToast } from '../../stores/toast'
const toast = useToast()
const agents = ref([])
const loading = ref(true)
const error = ref('')
const q = ref('')
const rows = computed(() => agents.value.filter((a) => matches(a, q.value)))
async function load() {
  loading.value = true
  error.value = ''
  try {
    agents.value = list(await getAgents())
  } catch (e) {
    error.value = errMsg(e)
  } finally {
    loading.value = false
  }
}
// create — credentials live only in this component's memory and are cleared on close.
const showCreate = ref(false)
const form = reactive({ firstname: '', lastname: '' })
const { errors, check } = useErrors()
const creating = ref(false)
const creds = ref(null)
async function create() {
  if (!check(form, { firstname: ['First name'], lastname: ['Last name'] })) return
  creating.value = true
  try {
    const d = unwrap(await createAgent({ ...form }))
    creds.value = { email: d.agent.email, password: d.agent.password }
    toast.success('Agent created.')
    load()
  } catch (e) {
    toast.error(errMsg(e))
  } finally {
    creating.value = false
  }
}
function closeCreate() {
  showCreate.value = false
  creds.value = null
  form.firstname = form.lastname = ''
}
const copy = async (t) => {
  try {
    await navigator.clipboard.writeText(t)
    toast.success('Copied.')
  } catch {
    toast.error('Copy failed. Select and copy manually.')
  }
}
// suspend
const target = ref(null)
const suspending = ref(false)
async function suspend() {
  suspending.value = true
  try {
    await suspendAgent(idOf(target.value))
    toast.success('Agent suspended.')
    target.value = null
    load()
  } catch (e) {
    toast.error(errMsg(e))
  } finally {
    suspending.value = false
  }
}
onMounted(load)
</script>
<template>
  <div class="flex flex-wrap items-center justify-between gap-3">
    <h1 class="text-2xl font-bold">Agents</h1>
    <button class="btn btn-primary" @click="showCreate = true">
      <Plus class="h-4 w-4" /> Create agent
    </button>
  </div>
  <div class="relative mt-4 max-w-sm">
    <Search class="absolute left-3 top-2.5 h-4 w-4 text-gray-500" /><label class="sr-only" for="s"
      >Search agents</label
    ><input id="s" v-model="q" class="input pl-9" placeholder="Search agents" />
  </div>
  <State
    class="card mt-4"
    :loading="loading"
    :error="error"
    :empty="!rows.length"
    empty-text="No agents found."
    @retry="load"
  >
    <div class="card mt-4 overflow-x-auto">
      <table class="w-full text-left text-sm">
        <thead class="bg-gray-100 text-gray-500">
          <tr>
            <th class="p-3">Name</th>
            <th class="p-3">Email</th>
            <th class="p-3">Status</th>
            <th class="p-3"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in rows" :key="idOf(a)" class="border-t border-gray-200">
            <td class="p-3 font-medium">{{ fullName(a) }}</td>
            <td class="p-3">{{ a.email }}</td>
            <td class="p-3"><StatusBadge :status="agentStatus(a)" /></td>
            <td class="space-x-2 p-3 text-right">
              <RouterLink :to="`/admin/agents/${idOf(a)}`" class="btn btn-ghost">View</RouterLink
              ><button
                class="btn btn-ghost"
                :disabled="agentStatus(a) !== 'active'"
                @click="target = a"
              >
                Suspend
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </State>
  <div
    v-if="showCreate"
    class="fixed inset-0 z-40 flex items-center justify-center bg-gray-800/50 p-4"
  >
    <div role="dialog" aria-modal="true" class="card w-full max-w-md p-6">
      <template v-if="!creds"
        ><h2 class="text-lg font-semibold">Create agent</h2>
        <form class="mt-4 space-y-4" novalidate @submit.prevent="create">
          <Field v-model="form.firstname" label="First name" :error="errors.firstname" /><Field
            v-model="form.lastname"
            label="Last name"
            :error="errors.lastname"
          />
          <div class="flex justify-end gap-2">
            <button type="button" class="btn btn-ghost" @click="closeCreate">Cancel</button
            ><button class="btn btn-primary" :disabled="creating">
              {{ creating ? 'Creating…' : 'Create agent' }}
            </button>
          </div>
        </form></template
      >
      <template v-else
        ><h2 class="text-lg font-semibold">Agent created</h2>
        <p class="mt-1 text-sm text-gray-500">
          Copy these credentials now. They won’t be shown again.
        </p>
        <div class="mt-4 space-y-3 text-sm">
          <div
            v-for="k in ['email', 'password']"
            :key="k"
            class="flex items-center justify-between gap-2 rounded-md bg-gray-100 p-3"
          >
            <div class="min-w-0">
              <p class="text-gray-500 capitalize">{{ k }}</p>
              <p class="break-all font-mono">{{ creds[k] }}</p>
            </div>
            <button class="btn btn-ghost" :aria-label="`Copy ${k}`" @click="copy(creds[k])">
              <Copy class="h-4 w-4" />
            </button>
          </div>
        </div>
        <div class="mt-6 flex justify-end">
          <button class="btn btn-primary" @click="closeCreate">Done</button>
        </div></template
      >
    </div>
  </div>
  <ConfirmModal
    :open="!!target"
    title="Suspend this agent?"
    :message="`${fullName(target)} will be marked inactive.`"
    confirm-text="Suspend agent"
    :loading="suspending"
    @cancel="target = null"
    @confirm="suspend"
  />
</template>
