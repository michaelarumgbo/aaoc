<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ChatWindow from '../../components/chat/ChatWindow.vue'
import ConfirmModal from '../../components/ui/ConfirmModal.vue'
import { agentNotices } from '../../utils/chat'
import { getConsultation, closeConsultation } from '../../services/agentService'
import { unwrap, fullName } from '../../utils/normalize'
import { errMsg } from '../../services/api'
import { useToast } from '../../stores/toast'
const route = useRoute()
const toast = useToast()
const c = ref(null)
const loading = ref(true)
const error = ref('')
const confirm = ref(false)
const closing = ref(false)
const closed = computed(() => c.value?.status === 'closed')
const notices = computed(() => agentNotices(c.value))
async function load() {
  loading.value = true
  error.value = ''
  try {
    const d = unwrap(await getConsultation(route.params.id))
    c.value = d?.consultation ?? d
  } catch (e) {
    error.value =
      e?.response?.status === 403 ? 'You are not authorised to view this consultation.' : errMsg(e)
  } finally {
    loading.value = false
  }
}
async function doClose() {
  closing.value = true
  try {
    const d = unwrap(await closeConsultation(route.params.id))
    c.value = { ...c.value, status: 'closed' }
    confirm.value = false
    toast.success(d.message || 'Consultation closed.')
  } catch (e) {
    toast.error(errMsg(e))
  } finally {
    closing.value = false
  }
}
onMounted(load)
</script>
<template>
  <!-- Fixed-height column: header and composer stay put, only the messages scroll. -->
  <div class="flex h-[calc(100dvh-5.5rem)] flex-col md:h-[calc(100dvh-4rem)]">
    <RouterLink
      to="/agent"
      class="mb-3 inline-flex shrink-0 items-center gap-1 text-sm text-gray-500 hover:text-gray-800"
      ><ArrowLeft class="h-4 w-4" /> Back</RouterLink
    >
    <State
      v-if="loading || error || !c"
      class="card"
      :loading="loading"
      :error="error"
      :empty="!c"
      @retry="load"
    />
    <div v-else class="card flex min-h-0 flex-1 flex-col overflow-hidden">
      <header
        class="flex shrink-0 items-center justify-between gap-3 border-b-2 border-gold bg-navy px-4 py-3 text-white"
      >
        <div class="min-w-0">
          <p class="truncate font-semibold">{{ fullName(c, 'client_') }}</p>
          <p class="truncate text-xs text-white/70">{{ c.service }}</p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <StatusBadge :status="c.status" /><button
            v-if="!closed"
            class="btn btn-gold"
            @click="confirm = true"
          >
            Close
          </button>
        </div>
      </header>
      <ChatWindow
        class="flex-1"
        :messages="c.messages || []"
        :self-id="c.staff_id"
        :intro-notices="notices.intro"
        :outro-notices="notices.outro"
        :can-send="false"
        disabled-reason="Messaging will be available soon."
      />
    </div>
    <ConfirmModal
      :open="confirm"
      title="Close this consultation?"
      message="Closing ends the session with the client."
      confirm-text="Close consultation"
      :loading="closing"
      @cancel="confirm = false"
      @confirm="doClose"
    />
  </div>
</template>
