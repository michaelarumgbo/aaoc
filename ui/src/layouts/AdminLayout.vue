<script setup>
import { LayoutDashboard, UserCog, Users, MessagesSquare, CalendarClock } from 'lucide-vue-next'
import DashLayout from './DashLayout.vue'
const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/agents', label: 'Agents', icon: UserCog },
  { to: '/admin/clients', label: 'Clients', icon: Users },
  { to: '/admin/consultations', label: 'Consultations', icon: MessagesSquare },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarClock },
]
</script>
<template><DashLayout :links="links" area="Admin" /></template>
