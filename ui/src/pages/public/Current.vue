<script setup>
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { RefreshCw, Scale } from 'lucide-vue-next'
import State from '../../components/ui/State.vue'
import StatusBadge from '../../components/ui/StatusBadge.vue'
import ConfirmModal from '../../components/ui/ConfirmModal.vue'
import ChatWindow from '../../components/chat/ChatWindow.vue'
import { useConsultation } from '../../stores/consultation'
import { useChat } from '../../stores/chat'
import { useToast } from '../../stores/toast'
import { errMsg } from '../../services/api'
import { fullName } from '../../utils/normalize'
import { clientNotices } from '../../utils/chat'
const store = useConsultation()
const chat = useChat()
const toast = useToast()
const router = useRouter()
const confirm = ref(false)
const closing = ref(false)
const c = computed(() => chat.consultation)
const notices = computed(() => clientNotices(c.value, { noAgent: chat.noAgent }))
const disabledReason = computed(() =>
  chat.closed ? 'This consultation has been closed.' : 'Reconnecting…',
)

// 24h session ended (or the socket was rejected): nothing more to do here
const onEnded = (e) => {
  if (e.detail === 'expired') toast.info('Your session has ended. Please start a new consultation.')
  store.reset()
  router.replace('/')
}

async function doClose() {
  closing.value = true
  try {
    await store.close() // REST; the server then tells everyone in the room
    toast.success('Consultation closed.')
    confirm.value = false
    chat.stop()
    store.reset()
    router.push('/')
  } catch (e) {
    toast.error(errMsg(e))
  } finally {
    closing.value = false
  }
}

onMounted(() => {
  window.addEventListener('chat:ended', onEnded)
  chat.init('client') // loads over REST, then connects the socket and joins the room
})
onUnmounted(() => {
  window.removeEventListener('chat:ended', onEnded)
  chat.stop()
})
</script>
<template>
  <!-- Full-viewport chat: the page never scrolls; only the message list does. Title bar and composer stay put. -->
  <div class="flex h-dvh flex-col overflow-hidden bg-white">
    <template v-if="c">
      <header
        class="flex shrink-0 items-center justify-between gap-3 border-b-2 border-gold bg-navy px-4 py-3 text-white">
        <div class="flex min-w-0 items-center gap-3">
          <Scale class="h-6 w-6 shrink-0 text-gold" />
          <div class="min-w-0">
            <p class="truncate font-semibold">{{ c.service }}</p>
            <p class="truncate text-xs text-white/70">
              AACO customer care<span v-if="c.client"> · {{ fullName(c.client) }}</span>
            </p>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <StatusBadge :status="c.status || 'open'" />
          <button class="btn bg-white/10 px-2 text-white hover:bg-white/20" aria-label="Refresh" @click="chat.sync()">
            <RefreshCw class="h-4 w-4" />
          </button>
          <button v-if="!chat.closed" class="btn btn-gold" @click="confirm = true">Close</button>
        </div>
      </header>
      <ChatWindow class="flex-1" :messages="chat.timeline" :self-id="chat.selfId" :intro-notices="notices.intro"
        :outro-notices="notices.outro" :can-send="chat.canSend" :disabled-reason="disabledReason" @send="chat.send"
        @retry="chat.retry" />
    </template>
    <div v-else class="m-auto w-full max-w-sm px-4">
      <State class="card" :loading="chat.loading" :error="chat.error" :empty="true"
        empty-text="You have no current consultation." @retry="chat.init('client')" />
      <div v-if="!chat.loading" class="mt-4 text-center">
        <RouterLink to="/consultation/new" class="btn btn-primary">Start a consultation</RouterLink>
        <RouterLink to="/" class="btn btn-ghost">Home</RouterLink>
      </div>
    </div>
    <ConfirmModal :open="confirm" title="Close this consultation?"
      message="Closing ends the current session. You won’t be able to continue with this consultation."
      confirm-text="Close consultation" :loading="closing" @cancel="confirm = false" @confirm="doClose" />
  </div>
</template>
