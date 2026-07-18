# 数据模型(Data Model): 管理后台导航二级菜单重构

**日期(Date)**: 2026-07-18 | **关联(Related)**: [spec.md](./spec.md) | [research.md](./research.md)

## 实体定义

### Module（模块）

一级导航菜单项，驱动左侧导航和路由。

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | `string` | ✅ | 模块唯一标识，如 `"test"`、`"common"` |
| `name` | `string` | ✅ | 中文显示名，如 `"测试"`、`"通用信息"` |
| `icon` | `string` | ✅ | 图标键名，映射到 Font Awesome class，如 `"flask"` |
| `path` | `string` | ✅ | 路由前缀，如 `"/test"`、`"/common"` |
| `children` | `SubmenuItem[]` | ✅ | 子菜单项列表（新增字段） |

**约束**:
- `id` 唯一
- `path` 以 `/` 开头
- `children` 至少包含 1 项
- 模块默认重定向到 `children[0].path`

### SubmenuItem（子菜单项）

模块下的二级菜单项。

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | `string` | ✅ | 子菜单项唯一标识 |
| `name` | `string` | ✅ | 中文显示名，如 `"系统版本"`、`"更新日志"` |
| `endpointId` | `string` | ✅ | 关联的 EndpointDef.id |
| `path` | `string` | ✅ | 完整路由路径，如 `"/test/changelog"` |

**约束**:
- `endpointId` 必须在对应模块的端点预设中存在
- `path` 必须以父模块 `path` 为前缀

### EndpointDef（端点预设，已有类型，修改）

定义接口的默认调试信息。**修改点**：移除 `kind: 'welcome'` 和 `welcomeMessage?` 字段。

| 字段 | 类型 | 必填 | 修改 | 说明 |
|------|------|------|------|------|
| `id` | `string` | ✅ | — | 端点唯一标识 |
| `name` | `string` | ✅ | — | 中文显示名 |
| `method` | `HttpMethod` | ✅ | — | HTTP 方法 |
| `path` | `string` | ✅ | — | 请求路径 |
| `description` | `string` | ✅ | — | 功能描述 |
| `defaultParams` | `Record<string, string \| string[]>` | ❌ | — | 默认路径/查询参数 |
| `defaultBody` | `string` | ❌ | — | 默认请求体 |
| `defaultHeaders` | `Record<string, string>` | ❌ | — | 默认请求头 |
| ~~`kind`~~ | ~~`'api' \| 'welcome'`~~ | ❌ | 移除 | — |
| ~~`welcomeMessage`~~ | ~~`string`~~ | ❌ | 移除 | — |

### ChangelogEntry（更新日志条目，新增）

来自 `GET /common/changelog` 的单条更新记录。

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `date` | `string` | ✅ | 日期，格式 `"YYYY-MM-DD"` |
| `content` | `string` | ✅ | 更新内容描述 |

**来源**: `GET /common/changelog` 返回 `ApiEnvelope<ChangelogEntry[]>`

### DeployInfo（部署信息，已有类型）

前端构建元数据，用于控制台调试输出。来源 `deploy-info.json`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `version` | `string` | 应用版本号 |
| `timestamp` | `string` | 构建时间戳 |
| `git` | `string?` | Git commit hash |
| `apiBaseUrl` | `string` | API 基址 |

## 实体关系

```
Module (1) ──< (N) SubmenuItem ── references ──> EndpointDef
                                                       │
                          GET /common/changelog ──> ChangelogEntry[]
```

## 状态转换

### 子菜单展开状态（仅内存，不持久化）

```
                   点击同一模块
    COLLAPSED ──────────────────────> EXPANDED
       ^                                  │
       │                                  │ 点击其他模块
       │ 再次点击                        │ (手风琴)
       └──────────────────────────────────┘
```

- 初始状态: 所有模块 COLLAPSED
- 直接 URL 访问: 根据 `route.path` 自动设置对应模块为 EXPANDED
- 页面刷新: 重置所有模块为 COLLAPSED（路由恢复后自动展开当前模块）

## 移除的实体/字段

| 实体/字段 | 原因 |
|-----------|------|
| `SavedRequest` (storage.ts) | 不再支持保存请求功能 |
| `EndpointKind = 'welcome'` | 欢迎页改为 changelog 表格展示 |
| `EndpointDef.welcomeMessage` | 随 `kind: 'welcome'` 一同移除 |
| 扫描发现的 `BackendEndpoint[]` | 不再支持接口扫描 |
| `scanBackendApis()` 函数 | 不再支持接口扫描 |
