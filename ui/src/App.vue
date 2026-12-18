<script setup>
import ToastHost from './components/ui/ToastHost.vue'
import { useAuth } from './stores/auth.js'
import { socketConnect, socketDisconnect } from './services/socket_functions.js'
import { watch } from 'vue'
import { useOffers } from './stores/offers.js'

const auth = useAuth()
const offers = useOffers()

// One place owns the staff socket: it follows the logged-in user, not the page.
// Login, a refresh (auth.init restores the user), and logout all flow through here.
// Clients (no login) connect from their chat page instead.
watch(
    () => auth.user?.id,
    (id, prev) => {
        if (id) {
            if (auth.user.role === 'agent') offers.start() // listen BEFORE connecting so no offer is missed
            socketConnect('staff')
        } else if (prev) {
            offers.stop()
            socketDisconnect()
        }
    },
    { immediate: true },
)
</script>
<template>
    <RouterView />
    <ToastHost />
</template>
