import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { Component } from 'vue'
import { modules } from '@/config/modules'

// Augment RouteMeta so the sidebar/topbar can read the Chinese module name.
declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    endpointId?: string
  }
}

// Dedicated feature views, lazily imported and keyed by SubmenuItem.view.
const VIEW_COMPONENTS: Record<string, () => Promise<unknown>> = {
  sites: () => import('@/views/inspect/SiteManage.vue'),
  results: () => import('@/views/inspect/InspectResult.vue'),
  dashboard: () => import('@/views/inspect/Dashboard.vue'),
  riskwords: () => import('@/views/inspect/RiskWords.vue'),
  notifications: () => import('@/views/inspect/Notifications.vue'),
}

// Build flat routes from the module registry: each SubmenuItem becomes a
// top-level route so the single <router-view> in App.vue renders it directly.
// The first module's first child is the default landing page.
function buildRoutes(): RouteRecordRaw[] {
  const flat: RouteRecordRaw[] = []

  for (const m of modules) {
    for (const child of m.children) {
      const isChangelog = child.endpointId === 'common-changelog'
      const viewKey = child.view
      let component: Component
      if (viewKey && VIEW_COMPONENTS[viewKey]) {
        component = VIEW_COMPONENTS[viewKey] as Component
      } else if (isChangelog) {
        component = () => import('@/views/ChangelogTable.vue')
      } else if (m.id === 'common') {
        component = () => import('@/views/CommonDebugView.vue')
      } else {
        component = () => import('@/views/TestDebugView.vue')
      }

      flat.push({
        path: child.path,
        name: child.id,
        component,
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
