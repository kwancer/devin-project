<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
    <div class="bg-white rounded-lg shadow p-6 border border-gray-200">
      <p class="text-sm font-medium text-gray-500">Total Tasks</p>
      <p class="text-3xl font-bold text-gray-900 mt-2">{{ metrics.total }}</p>
    </div>
    <div class="bg-white rounded-lg shadow p-6 border border-gray-200">
      <p class="text-sm font-medium text-gray-500">Active Sessions</p>
      <p class="text-3xl font-bold text-amber-600 mt-2">{{ metrics.active }}</p>
    </div>
    <div class="bg-white rounded-lg shadow p-6 border border-gray-200">
      <p class="text-sm font-medium text-gray-500">Completed</p>
      <p class="text-3xl font-bold text-green-600 mt-2">{{ metrics.completed }}</p>
    </div>
    <div class="bg-white rounded-lg shadow p-6 border border-gray-200">
      <p class="text-sm font-medium text-gray-500">Avg Resolution</p>
      <p class="text-3xl font-bold text-indigo-600 mt-2">{{ metrics.avgResolutionMinutes }}m</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  metrics: {
    total: number;
    active: number;
    completed: number;
    failed: number;
    avgResolutionMinutes: number;
  };
}>();
</script>
