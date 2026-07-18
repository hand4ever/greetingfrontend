# 接口契约(Contracts): 管理后台导航二级菜单重构

**日期(Date)**: 2026-07-18 | **关联(Related)**: [data-model.md](../data-model.md)

本特性为纯前端改造，不暴露新的对外接口。以下文档化前端对后端的 API 消费契约。

## 1. GET /common/changelog

**说明**: 获取项目更新日志列表。

**请求**:
```
GET /common/changelog
```

**成功响应** (HTTP 200, `code === 0`):
```json
{
  "code": 0,
  "message": "",
  "data": [
    { "date": "2026-07-15", "content": "Migrate to MySQL-only database architecture" },
    { "date": "2026-07-14", "content": "Add common router with version, changelog, and setting endpoints" }
  ],
  "trace_id": "...",
  "cost": "12.875µs"
}
```

**前端消费**:
```typescript
// src/services/api.ts - 新增函数
import type { ApiEnvelope } from '@/types/api'
import type { ChangelogEntry } from '@/types/api'

async function fetchChangelog(): Promise<ChangelogEntry[]> {
  const res = await apiClient.get<ApiEnvelope<ChangelogEntry[]>>('/common/changelog')
  return unwrap(res.data)
}
```

**错误处理**:
- 网络错误 → 显示 "无法加载更新日志，请检查网络连接"
- 业务错误 (code !== 0) → 显示 "加载失败: {message}"
- 空数组 (data === []) → 显示 "暂无更新记录"

---

## 2. GET /common/version

**说明**: 已有接口，子菜单页面复用（无变更）。

**请求**:
```
GET /common/version
```

**成功响应**:
```json
{
  "code": 0,
  "data": { "version": "0.1.0", "build_time": "2026-07-14", "go_version": "go1.26.4" }
}
```

---

## 3. GET /common/setting

**说明**: 已有接口，子菜单页面复用（无变更）。

**请求**:
```
GET /common/setting
```

**成功响应**:
```json
{
  "code": 0,
  "data": [
    { "key": "app_name", "value": "Greeting", "description": "Application name" },
    { "key": "server_port", "value": ":1323", "description": "Server listen port" }
  ]
}
```

---

## 4. deploy-info.json

**说明**: 已有文件，控制台调试信息复用（无变更）。

**路径**: `public/deploy-info.json`

**格式**:
```json
{
  "version": "0.1.0",
  "timestamp": "2026-07-18T12:00:00Z",
  "git": "abc1234",
  "apiBaseUrl": "http://localhost:1323"
}
```

**前端消费**: `main.ts` 中 `fetch('/deploy-info.json')` 异步加载，`console.group` 格式化输出。

---

## 5. 端点预设配置契约

**说明**: 子菜单的接口列表完全由配置文件静态驱动，不再支持后端扫描。

### commonEndpoints.ts（修改后）

```typescript
export const commonEndpoints: EndpointDef[] = [
  {
    id: 'common-version',
    name: '系统版本',
    method: 'GET',
    path: '/common/version',
    description: '返回后端版本、构建时间与 Go 版本',
  },
  // changelog 已移至测试模块的表格展示
  {
    id: 'common-setting',
    name: '系统配置',
    method: 'GET',
    path: '/common/setting',
    description: '返回系统配置项的键值与描述',
  },
]
```

### testEndpoints.ts（由 demoEndpoints.ts 重命名）

```typescript
export const testEndpoints: EndpointDef[] = [
  // welcome 端点已移除，changelog 由 ChangelogTable 组件直接调用 api.fetchChangelog()
]
```

### modules.ts（修改后）

```typescript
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
```
