// Submenu item under a top-level module.
export interface SubmenuItem {
  id: string
  name: string
  endpointId: string
  path: string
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
]
