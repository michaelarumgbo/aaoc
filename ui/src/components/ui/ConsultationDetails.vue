<script setup>
import StatusBadge from './StatusBadge.vue'
import { fullName, idOf } from '../../utils/normalize'
defineProps({ c: Object })
</script>
<template>
  <div class="space-y-3 text-sm">
    <div v-if="c?.status" class="flex items-center justify-between">
      <span class="text-gray-500">Status</span><StatusBadge :status="c.status" />
    </div>
    <dl class="grid gap-3 sm:grid-cols-2">
      <div>
        <dt class="text-gray-500">Consultation ID</dt>
        <dd class="break-all">{{ idOf(c) }}</dd>
      </div>
      <div>
        <dt class="text-gray-500">Service</dt>
        <dd class="font-medium">{{ c?.service }}</dd>
      </div>
      <div>
        <dt class="text-gray-500">Client</dt>
        <dd>{{ fullName(c, 'client_') }}</dd>
      </div>
      <div>
        <dt class="text-gray-500">Agent</dt>
        <dd>{{ fullName(c, 'staff_') || 'Not assigned' }}</dd>
      </div>
      <div v-if="c?.messages?.length" class="sm:col-span-2">
        <dt class="text-gray-500">Messages</dt>
        <dd>
          <ul class="mt-1 space-y-1">
            <li v-for="m in c.messages" :key="m.id" class="rounded bg-gray-100 p-2">
              {{ m.message }}
            </li>
          </ul>
        </dd>
      </div>
    </dl>
  </div>
</template>
