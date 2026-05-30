<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <router-link to="/" class="text-sm text-indigo-600 hover:text-indigo-900">← Back to Dashboard</router-link>
        <h1 class="text-2xl font-bold text-gray-900 mt-2">Task #{{ task?.id }}</h1>
      </div>
      <span :class="statusClass(task?.status)" class="px-3 py-1 rounded-full text-sm font-medium">
        {{ task?.status }}
      </span>
    </div>

    <div v-if="task" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-1 space-y-4">
        <div class="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 class="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Details</h3>
          <div class="space-y-3">
            <div>
              <p class="text-xs text-gray-500">GitHub Issue</p>
              <a :href="task.githubIssueUrl" target="_blank" class="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                #{{ task.githubIssueNumber }} — {{ task.githubIssueTitle }}
              </a>
            </div>
            <div>
              <p class="text-xs text-gray-500">Devin Session</p>
              <a v-if="task.devinSessionUrl" :href="task.devinSessionUrl" target="_blank" class="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                Open Session ↗
              </a>
              <p v-else class="text-sm text-gray-400">Not started</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Created</p>
              <p class="text-sm text-gray-900">{{ formatDate(task.createdAt) }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Last Updated</p>
              <p class="text-sm text-gray-900">{{ formatDate(task.updatedAt) }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 space-y-6">
        <TaskTimeline :logs="logs" />

        <!-- Devin Messages -->
        <div class="bg-white rounded-lg shadow border border-gray-200 p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Devin's Messages</h3>
          <div v-if="messages.length > 0" class="space-y-4 max-h-96 overflow-y-auto">
            <div
              v-for="(msg, idx) in messages"
              :key="idx"
              :class="msg.source === 'user' ? 'ml-8' : 'mr-8'"
              class="flex"
            >
              <div
                :class="msg.source === 'user'
                  ? 'bg-indigo-50 text-indigo-900 ml-auto'
                  : 'bg-gray-50 text-gray-900'"
                class="rounded-lg px-4 py-3 text-sm max-w-full whitespace-pre-wrap"
              >
                <p class="text-xs font-medium text-gray-400 mb-1 uppercase">{{ msg.source }}</p>
                <p>{{ msg.message }}</p>
              </div>
            </div>
          </div>
          <div v-else class="text-sm text-gray-500">
            No Devin messages yet. Messages appear as the session progresses.
          </div>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12 text-gray-500">
      Loading task...
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import TaskTimeline from '../components/TaskTimeline.vue';
import type { Task, AuditLog } from '../../../src/db/schema';

interface DevinMessageItem {
  source: string;
  message: string;
}

const props = defineProps<{ id: string }>();

const task = ref<Task | null>(null);
const logs = ref<AuditLog[]>([]);
const messages = ref<DevinMessageItem[]>([]);

let intervalId: ReturnType<typeof setInterval>;

async function fetchTask() {
  try {
    const res = await axios.get(`/api/tasks/${props.id}`);
    task.value = res.data.task;
    logs.value = res.data.logs;
  } catch (err) {
    console.error('Failed to fetch task:', err);
  }
}

async function fetchMessages() {
  if (!task.value?.devinSessionId) return;
  try {
    const res = await axios.get(`/api/tasks/${props.id}/messages`);
    messages.value = res.data.messages || [];
  } catch (err) {
    console.error('Failed to fetch messages:', err);
  }
}

function statusClass(status?: string) {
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

onMounted(() => {
  fetchTask().then(() => fetchMessages());
  intervalId = setInterval(() => {
    fetchTask();
    fetchMessages();
  }, 10000);
});

onUnmounted(() => {
  clearInterval(intervalId);
});
</script>
