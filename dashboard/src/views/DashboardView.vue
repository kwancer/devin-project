<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">What's Devin working on?</h1>
      <p class="text-sm text-gray-500 mt-1">
        Superset repository issues that Devin is or has worked on.
      </p>
    </div>

    <KpiCards :metrics="metrics" />
    <TaskTable :tasks="tasks" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import KpiCards from '../components/KpiCards.vue';
import TaskTable from '../components/TaskTable.vue';
import type { Task } from '../../../src/db/schema';

const tasks = ref<Task[]>([]);
const metrics = ref({
  total: 0,
  active: 0,
  completed: 0,
  failed: 0,
  avgResolutionMinutes: 0,
});

let intervalId: ReturnType<typeof setInterval>;

async function fetchData() {
  try {
    const [tasksRes, metricsRes] = await Promise.all([
      axios.get('/api/tasks'),
      axios.get('/api/metrics'),
    ]);
    tasks.value = tasksRes.data.tasks;
    metrics.value = metricsRes.data;
  } catch (err) {
    console.error('Failed to fetch dashboard data:', err);
  }
}

onMounted(() => {
  fetchData();
  intervalId = setInterval(fetchData, 10000);
});

onUnmounted(() => {
  clearInterval(intervalId);
});
</script>
