<template>
  <div class="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
    <div class="px-6 py-4 border-b border-gray-200">
      <h2 class="text-lg font-semibold text-gray-900">Devin Tasks</h2>
    </div>
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Devin Session</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="task in tasks" :key="task.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">#{{ task.id }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              <a :href="task.githubIssueUrl" target="_blank" class="text-indigo-600 hover:text-indigo-900">
                #{{ task.githubIssueNumber }}
              </a>
              <span class="text-gray-500 ml-1">{{ task.githubIssueTitle }}</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span :class="statusClass(task.status)" class="px-2 py-1 rounded-full text-xs font-medium">
                {{ task.status }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <a v-if="task.devinSessionUrl" :href="task.devinSessionUrl" target="_blank" class="text-indigo-600 hover:text-indigo-900">
                Open ↗
              </a>
              <span v-else class="text-gray-400">—</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ formatDate(task.createdAt) }}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <router-link :to="`/tasks/${task.id}`" class="text-indigo-600 hover:text-indigo-900 font-medium">
                View →
              </router-link>
            </td>
          </tr>
          <tr v-if="tasks.length === 0">
            <td colspan="6" class="px-6 py-8 text-center text-sm text-gray-500">
              No tasks yet. Label a GitHub issue with <code class="bg-gray-100 px-1 rounded">devin</code> to get started.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Task } from '../../../src/db/schema';

defineProps<{
  tasks: Task[];
}>();

function statusClass(status: string) {
  switch (status) {
    case 'pending':
      return 'bg-blue-100 text-blue-800';
    case 'in_progress':
      return 'bg-amber-100 text-amber-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function formatDate(d: Date | string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleString();
}
</script>
