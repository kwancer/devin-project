<template>
  <div class="bg-white rounded-lg shadow border border-gray-200 p-6">
    <h3 class="text-lg font-semibold text-gray-900 mb-4">Audit Timeline</h3>
    <div class="relative border-l-2 border-gray-200 ml-3 pl-6 space-y-6">
      <div v-for="log in logs" :key="log.id" class="relative">
        <span
          :class="dotClass(log.eventType)"
          class="absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-white"
        ></span>
        <div>
          <p class="text-sm font-medium text-gray-900">{{ log.eventType }}</p>
          <p v-if="log.details" class="text-xs text-gray-500 mt-1 font-mono bg-gray-50 p-2 rounded">
            {{ formatDetails(log.details) }}
          </p>
          <p class="text-xs text-gray-400 mt-1">{{ formatDate(log.createdAt) }}</p>
        </div>
      </div>
      <div v-if="logs.length === 0" class="text-sm text-gray-500">
        No audit logs yet.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AuditLog } from '../../../src/db/schema';

defineProps<{
  logs: AuditLog[];
}>();

function dotClass(eventType: string) {
  switch (eventType) {
    case 'WEBHOOK_RECEIVED':
      return 'bg-blue-500';
    case 'DEVIN_INITIATED':
      return 'bg-indigo-500';
    case 'DEVIN_STATUS_CHANGED':
      return 'bg-amber-500';
    case 'GITHUB_COMMENT_POSTED':
      return 'bg-purple-500';
    case 'DEVIN_COMPLETED':
      return 'bg-green-500';
    case 'DEVIN_FAILED':
      return 'bg-red-500';
    default:
      return 'bg-gray-500';
  }
}

function formatDetails(details: string | null) {
  if (!details) return '';
  try {
    const parsed = JSON.parse(details);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return details;
  }
}

function formatDate(d: Date | string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleString();
}
</script>
