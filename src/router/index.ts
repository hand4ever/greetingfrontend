import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { modules } from '@/config/modules'

// Augment RouteMeta so the sidebar/topbar can read the Chinese module name.
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    endpointId?: string
  }
}

// Build flat routes from the module registry: each SubmenuItem becomes a
// top-level route so the single <router-view> in App.vue renders it directly.
// The first module's first child is the default landing page.
function buildRoutes(): RouteRecordRaw[] {
  const flat: RouteRecordRaw[] = []

  for (const m of modules) {
    for (const child of m.children) {
      const isChangelog = child.endpointId === 'common-changelog'
      flat.push({
        path: child.path,
        name: child.id,
        component: isChangelog
          ? () => import('@/views/ChangelogTable.vue')
          : m.id === 'common'
            ? () => import('@/views/CommonDebugView.vue')
            : () => import('@/views/TestDebugView.vue'),
        meta: { title: child.name, endpointId: child.endpointId },
      })
    }
  }

  return flat
}

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: buildRoutes()[0]?.path ?? '/' },
  ...buildRoutes(),
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
})
