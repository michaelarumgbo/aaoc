<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ChatWindow from '../../components/chat/ChatWindow.vue'
import ConfirmModal from '../../components/ui/ConfirmModal.vue'
import { agentNotices } from '../../utils/chat'
import { closeConsultation } from '../../services/agentService'
import { unwrap, fullName } from '../../utils/normalize'
import { errMsg } from '../../services/api'
import { useChat } from '../../stores/chat'
import { useToast } from '../../stores/toast'
const route = useRoute()
const toast = useToast()
const chat = useChat()
const c = computed(() => chat.consultation)
const confirm = ref(false)
const closing = ref(false)
const notices = computed(() => agentNotices(c.value, { clientLeft: chat.clientLeft }))
const disabledReason = computed(() =>
  chat.closed ? 'This consultation has been closed.' : 'Reconnecting…',
)
// loads over REST, then (re)joins the room; the server only admits the assigned agent
const open = () => chat.init('agent', route.params.id)
async function doClose() {
  closing.value = true
  try {
    const d = unwrap(await closeConsultation(route.params.id))
    chat.markClosed()
    confirm.value = false
    toast.success(d.message || 'Consultation closed.')
  } catch (e) {
    toast.error(errMsg(e))
  } finally {
    closing.value = false
  }
}
onMounted(open)
watch(() => route.params.id, (id) => id && open())
onUnmounted(() => chat.stop())
</script>
<template>
  <!-- Fixed-height column: header and composer stay put, only the messages scroll. -->
  <div class="flex h-[calc(100dvh-5.5rem)] flex-col md:h-[calc(100dvh-4rem)]">
    <RouterLink to="/agent"
      class="mb-3 inline-flex shrink-0 items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
      <ArrowLeft class="h-4 w-4" /> Back
    </RouterLink>
    <State v-if="chat.loading || chat.error || !c" class="card" :loading="chat.loading" :error="chat.error" :empty="!c"
      @retry="open" />
    <div v-else class="card flex min-h-0 flex-1 flex-col overflow-hidden">
      <header
        class="flex shrink-0 items-center justify-between gap-3 border-b-2 border-gold bg-navy px-4 py-3 text-white">
        <div class="min-w-0">
          <p class="truncate font-semibold">{{ fullName(c, 'client_') }}</p>
          <p class="truncate text-xs text-white/70">{{ c.service }}</p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <StatusBadge :status="c.status" /><button v-if="!chat.closed" class="btn btn-gold" @click="confirm = true">
            Close
          </button>
        </div>
      </header>
      <ChatWindow class="flex-1" :messages="chat.timeline" :self-id="chat.selfId" :intro-notices="notices.intro"
        :outro-notices="notices.outro" :can-send="chat.canSend" :disabled-reason="disabledReason" @send="chat.send"
        @retry="chat.retry" />
    </div>
    <ConfirmModal :open="confirm" title="Close this consultation?" message="Closing ends the session with the client."
      confirm-text="Close consultation" :loading="closing" @cancel="confirm = false" @confirm="doClose" />
  </div>
</template>
