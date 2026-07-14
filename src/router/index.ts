import { createRouter, createWebHistory } from 'vue-router'
import DemoView from '@/views/DemoView.vue'
import CommonView from '@/views/CommonView.vue'
import CommonDebugView from '@/views/CommonDebugView.vue'

// Minimal router so each page is reachable at its own route (FR-001).
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/common' },
    { path: '/demo', name: 'demo', component: DemoView },
    { path: '/common', name: 'common', component: CommonView },
    { path: '/common/debug', name: 'common-debug', component: CommonDebugView },
  ],
})
