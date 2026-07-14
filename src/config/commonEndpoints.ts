import type { EndpointDef } from '@/types/api'

// Read-only endpoints exposed by the greeting backend under the `common`
// route. Preset so the Common 联调 console works out-of-the-box, mirroring
// the demo console experience (clarify Q3 = A). Manual construction of any
// request remains possible via the URL/method/body editors.
export const commonEndpoints: EndpointDef[] = [
  {
    id: 'common-version',
    name: '系统版本',
    method: 'GET',
    path: '/common/version',
    description: '返回后端版本、构建时间与 Go 版本',
  },
  {
    id: 'common-changelog',
    name: '更新日志',
    method: 'GET',
    path: '/common/changelog',
    description: '返回按时间排列的更新日志列表',
  },
  {
    id: 'common-setting',
    name: '系统配置',
    method: 'GET',
    path: '/common/setting',
    description: '返回系统配置项的键值与描述',
  },
]
