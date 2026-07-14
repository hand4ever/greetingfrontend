import { createRouter, createWebHistory } from 'vue-router'
import DemoView from '@/views/DemoView.vue'

// Minimal router so the debug console is reachable at its own route (FR-001).
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/demo' },
    { path: '/demo', name: 'demo', component: DemoView },
  ],
})
