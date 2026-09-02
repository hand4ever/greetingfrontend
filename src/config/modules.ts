// Submenu item under a top-level module.
export interface SubmenuItem {
  id: string
  name: string
  endpointId: string
  path: string
  // Optional view key: when present the router renders the dedicated feature
  // view registered in router/index.ts instead of a generic debug console.
  view?: string
}

// Central module registry: the single source of truth that drives both the
// sidebar navigation and the Vue Router routes. To add a module, append one
// entry here — no shell/layout code needs to change.
export interface ModuleDef {
  id: string
  name: string
  icon: string
  path: string
  children: SubmenuItem[]
}

export const modules: ModuleDef[] = [
  {
    id: 'test',
    name: '测试',
    icon: 'flask',
    path: '/test',
    children: [
      { id: 'test-changelog', name: '更新日志', endpointId: 'common-changelog', path: '/test/changelog' },
    ],
  },
  {
    id: 'common',
    name: '通用信息',
    icon: 'plug',
    path: '/common',
    children: [
      { id: 'common-version', name: '系统版本', endpointId: 'common-version', path: '/common/version' },
      { id: 'common-setting', name: '系统配置', endpointId: 'common-setting', path: '/common/setting' },
    ],
  },
  {
    id: 'inspection',
    name: '内容巡检',
    icon: 'search',
    path: '/inspect',
    children: [
      { id: 'inspect-sites', name: '站点管理', endpointId: 'inspect-sites', path: '/inspect/sites', view: 'sites' },
      { id: 'inspect-results', name: '巡检结果', endpointId: 'inspect-results', path: '/inspect/results', view: 'results' },
      { id: 'inspect-dashboard', name: '运营看板', endpointId: 'inspect-dashboard', path: '/inspect/dashboard', view: 'dashboard' },
      { id: 'inspect-riskwords', name: '风险词库', endpointId: 'inspect-riskwords', path: '/inspect/risk-words', view: 'riskwords' },
      { id: 'inspect-notifications', name: '通知中心', endpointId: 'inspect-notifications', path: '/inspect/notifications', view: 'notifications' },
    ],
  },
]
