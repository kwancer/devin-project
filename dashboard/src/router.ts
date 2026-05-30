import { createRouter, createWebHistory } from 'vue-router';
import DashboardView from './views/DashboardView.vue';
import TaskDetailView from './views/TaskDetailView.vue';

const routes = [
  { path: '/', name: 'dashboard', component: DashboardView },
  { path: '/tasks/:id', name: 'task-detail', component: TaskDetailView, props: true },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
