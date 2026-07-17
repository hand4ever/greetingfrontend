import type { Component } from 'vue'

// Central module registry: the single source of truth that drives both the
// sidebar navigation and the Vue Router routes. To add a module, append one
// entry here — no shell/layout code needs to change (FR-008, clarification A).
export interface ModuleDef {
  id: string
  name: string
  icon: string
  path: string
  component: () => Promise<Component>
  // Optional endpoint id preselected when the module is first opened (demo
  // uses the frontend-only 'welcome' greeting).
  defaultEndpointId?: string
}

export const modules: ModuleDef[] = [
  {
    id: 'demo',
    name: 'Demo 联调',
    icon: 'flask',
    path: '/demo',
    component: () => import('@/views/DemoView.vue'),
    defaultEndpointId: 'welcome',
  },
  {
    id: 'common',
    name: 'Common 联调',
    icon: 'plug',
    path: '/common',
    component: () => import('@/views/CommonDebugView.vue'),
  },
]
