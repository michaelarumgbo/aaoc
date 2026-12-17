<script setup>
import ToastHost from './components/ui/ToastHost.vue'
import { useAuth } from './stores/auth.js';
import { socketConnect, socketDisconnect } from './services/socket_functions.js';
import { watch } from 'vue';

const auth = useAuth();
watch(
    () => auth.user?.id,
    (id) => (id ? socketConnect() : socketDisconnect()),
    { immediate: true }
)
</script>
<template>
    <RouterView />
    <ToastHost />
</template>
