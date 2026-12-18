<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { BellRing } from 'lucide-vue-next'
import { useOffers } from '../../stores/offers'
const offers = useOffers()
const now = ref(Date.now())
let tick
onMounted(() => (tick = setInterval(() => (now.value = Date.now()), 1000)))
onUnmounted(() => clearInterval(tick))

// drop offers whose 3 minutes ran out while the tab was asleep or offline
watch(now, () => offers.list.filter((o) => new Date(o.expiresAt) <= now.value).forEach((o) => offers.remove(o.consultationId)))

const offer = computed(() => offers.list[0])
const left = computed(() => {
    const s = Math.max(0, Math.ceil((new Date(offer.value?.expiresAt) - now.value) / 1000))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})
</script>
<template>
    <div v-if="offer" class="fixed inset-x-4 bottom-4 z-50 sm:inset-x-auto sm:right-4 sm:w-96" role="alertdialog"
        aria-live="assertive" aria-labelledby="offer-title">
        <div class="border border-line border-t-4 border-t-gold bg-paper p-5 shadow-[0_12px_40px_rgba(16,30,43,0.25)]">
            <div class="flex items-start gap-3">
                <BellRing class="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                <div class="min-w-0 flex-1">
                    <p id="offer-title" class="font-display text-lg font-semibold">New consultation</p>
                    <p class="mt-1 text-sm text-gray-800">{{ offer.clientFirstname }} {{ offer.clientLastname }}</p>
                    <p class="truncate text-sm text-muted">{{ offer.service }}</p>
                </div>
                <span class="font-mono2 text-sm font-medium text-navy" aria-label="Time left">{{ left }}</span>
            </div>
            <div class="mt-4 flex gap-2">
                <button class="btn btn-primary flex-1" :disabled="offers.busy" @click="offers.accept(offer)">{{
                    offers.busy ? 'Joining…' : 'Accept' }}</button>
                <button class="btn btn-ghost" :disabled="offers.busy" @click="offers.decline(offer)">Decline</button>
            </div>
            <p v-if="offers.list.length > 1" class="mt-2 text-xs text-muted">{{ offers.list.length - 1 }} more waiting
            </p>
        </div>
    </div>
</template>
