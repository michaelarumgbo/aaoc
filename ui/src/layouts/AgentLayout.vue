<script setup>
import { LayoutDashboard } from 'lucide-vue-next'
import DashLayout from './DashLayout.vue'
import OfferModal from '../components/chat/OfferModal.vue'
const links = [{ to: '/agent', label: 'Dashboard', icon: LayoutDashboard, end: true }]
</script>
<template>
    <DashLayout :links="links" area="Agent" />
    <OfferModal />
</template>
