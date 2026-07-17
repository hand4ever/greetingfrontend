import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { modules } from '@/config/modules'

// Augment RouteMeta so the sidebar/topbar can read the Chinese module name.
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
  }
}

// Routes are derived from the central module registry (FR-008): each ModuleDef
// becomes one route, and `/` redirects to the first module (default demo).
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: modules[0].path },
  ...modules.map(
    (m): RouteRecordRaw => ({
      path: m.path,
      name: m.id,
      component: m.component,
      meta: { title: m.name },
    }),
  ),
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
