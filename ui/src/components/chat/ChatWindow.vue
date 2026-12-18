<script setup>
import { ref, watch, nextTick, onMounted } from 'vue'
import { Send, Info } from 'lucide-vue-next'
// Presentational chat. It renders what it is given and emits `send` / `retry`; the chat store talks to the socket.
// A message may carry status: 'sending' | 'queued' | 'failed' (unsaved sends from this user).
const props = defineProps({
  messages: { type: Array, default: () => [] }, // [{ id, sender_id, message, created_at }]
  selfId: String, // id of the person viewing, to align their bubbles
  introNotices: { type: Array, default: () => [] }, // [{ id, text, tone: 'wait' | 'join' | 'info' }] shown above messages
  outroNotices: { type: Array, default: () => [] }, // shown below messages (e.g. consultation closed)
  canSend: Boolean,
  disabledReason: { type: String, default: 'Messaging is not available yet.' },
})
const emit = defineEmits(['send', 'retry'])
const text = ref('')
const scroller = ref(null)
const time = (v) =>
  v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
const send = () => {
  const t = text.value.trim()
  if (!t || !props.canSend) return
  emit('send', t)
  text.value = ''
}
const toBottom = async () => {
  await nextTick()
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
}
watch(() => props.messages.length, toBottom)
onMounted(toBottom)
</script>
<template>
  <div class="flex min-h-0 flex-col overflow-hidden bg-white">
    <div ref="scroller" class="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-gray-100 p-4" role="log"
      aria-live="polite">
      <div v-for="n in introNotices" :key="n.id" class="flex justify-center">
        <p class="flex max-w-md items-start gap-2 rounded-full px-4 py-2 text-center text-xs" :class="n.tone === 'join'
          ? 'bg-gold/20 text-navy'
          : 'bg-white text-gray-800 border border-gray-200'
          ">
          <Info class="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />{{ n.text }}
        </p>
      </div>
      <div v-for="m in messages" :key="m.id" class="flex"
        :class="m.sender_id === selfId ? 'justify-end' : 'justify-start'">
        <div class="max-w-[80%] rounded-2xl px-4 py-2 text-sm" :class="m.sender_id === selfId
          ? 'rounded-br-sm bg-navy text-white'
          : 'rounded-bl-sm border border-gray-200 bg-white text-gray-800'
          ">
          <p class="whitespace-pre-line wrap-break-word">{{ m.message }}</p>
          <p class="mt-1 text-right text-[10px]" :class="m.sender_id === selfId ? 'text-gold' : 'text-gray-500'">
            <template v-if="m.status === 'sending'">Sending…</template>
            <template v-else-if="m.status === 'queued'">Waiting for connection…</template>
            <template v-else-if="m.status === 'failed'">
              Not sent ·
              <button type="button" class="underline" @click="emit('retry', m.id)">Retry</button>
            </template>
            <template v-else>{{ time(m.created_at) }}</template>
          </p>
        </div>
      </div>
      <div v-for="n in outroNotices" :key="n.id" class="flex justify-center">
        <p class="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs text-gray-800">
          {{ n.text }}
        </p>
      </div>
    </div>
    <form class="shrink-0 border-t border-gray-200 bg-white p-3" @submit.prevent="send">
      <div class="flex gap-2">
        <label class="sr-only" for="chat-input">Message</label>
        <input id="chat-input" v-model="text" class="input" :disabled="!canSend"
          :placeholder="canSend ? 'Type a message…' : disabledReason" autocomplete="off" />
        <button class="btn btn-gold" :disabled="!canSend || !text.trim()" aria-label="Send message">
          <Send class="h-4 w-4" />
        </button>
      </div>
    </form>
  </div>
</template>
