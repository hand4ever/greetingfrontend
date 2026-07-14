# Data Model: Demo 接口联调页面

**Feature**: `001-demo-api-console` | **Date**: 2026-07-14

> 实体来源于 spec.md 的 Key Entities,字段与校验来自 FR / Edge Cases。

## 1. EndpointDef(预置 demo 端点定义)

描述一个可被联调的默认端点,供界面列表展示与一键填充。

| 字段 | 类型 | 说明 / 校验 |
|------|------|-------------|
| `id` | `string` | 稳定唯一标识(如 `demo-search`) |
| `name` | `string` | 中文展示名(如 "标签搜索") |
| `method` | `'GET' \| 'POST' \| 'PUT' \| 'DELETE'` | HTTP 方法 |
| `path` | `string` | 路径模板,支持 `:param`(如 `/demo/err/debug/:str`) |
| `description` | `string` | 中文说明 |
| `defaultParams` | `Record<string,string[] \| string>` | 默认查询参数(数组表示多值 `?tag=a&tag=b`) |
| `defaultBody` | `unknown` | 默认请求体(JSON 可编辑) |
| `defaultHeaders` | `Record<string,string>` | 默认请求头 |

- 关系:由 `config/demoEndpoints.ts` 提供默认集合;用户在界面内可编辑/新增,编辑结果不写入源码,仅影响当前会话的请求草稿(可选持久化到 localStorage 偏好)。
- 校验:编辑后的 `path` 不得为空;`:param` 必须有对应取值,否则发送前提示。

## 2. RequestConfig(实际发送的请求)

| 字段 | 类型 | 说明 / 校验 |
|------|------|-------------|
| `method` | `HttpMethod` | 同 EndpointDef.method |
| `url` | `string` | 完整路径(已替换 `:param`、拼接查询串),相对基址 |
| `headers` | `Record<string,string>` | 请求头(默认含 `Content-Type: application/json`) |
| `body` | `string` | 原始请求体文本(JSON 文本可编辑) |
| `durationMs` | — | 仅结果侧填充 |

- 校验:发送前若 `body` 非空且 `Content-Type` 为 JSON,需为合法 JSON,否则右面板报"请求体格式错误"(属客户端错误,不发起请求)。

## 3. ApiResult(响应/结果归一化对象)

由 `sendRequest()` 返回,统一成功与失败,供右面板渲染。

| 字段 | 类型 | 说明 |
|------|------|------|
| `ok` | `boolean` | `true`=HTTP 2xx 且 `code === 0` |
| `status` | `number` | HTTP 状态码(网络错误时为 0) |
| `statusText` | `string` | HTTP 状态文本 |
| `headers` | `Record<string,string>` | 响应头 |
| `body` | `unknown` | 解析后的 `data`,或原始文本(非 JSON 时) |
| `rawBody` | `string` | 原始响应文本(便于展示/复制) |
| `durationMs` | `number` | 耗时(ms) |
| `error` | `ApiErrorInfo \| null` | 见下;成功为 `null` |

### ApiErrorInfo

| 字段 | 类型 | 说明 |
|------|------|------|
| `type` | `'network' \| 'http' \| 'business' \| 'client'` | 错误类别 |
| `code` | `number?` | 业务错误码(后端 `code`),网络错误用 `ERR_CODE_NETWORK` |
| `message` | `string` | 用户可见中文/原文消息 |
| `traceId` | `string?` | 后端 `trace_id`(排错用) |
| `statusText` | `string?` | HTTP 错误状态文本 |

- 状态转换:
  - 网络失败 → `type:'network'`, `ok:false`, `status:0`
  - HTTP 非 2xx → `type:'http'`, `ok:false`, 携带 `status/statusText`
  - HTTP 2xx 且 `code != 0` → `type:'business'`, `ok:false`, 携带 `code/message/traceId`
  - 成功 → `ok:true`, `error:null`

## 4. SavedRequest(已保存请求,存于 localStorage)

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | `string` | uuid/时间戳 |
| `name` | `string` | 用户命名 |
| `method` | `HttpMethod` | |
| `url` | `string` | |
| `headers` | `Record<string,string>` | |
| `body` | `string` | |
| `createdAt` | `string` | ISO 时间 |

- 存储键:`greeting.savedRequests`;包裹 `{ schemaVersion, items: SavedRequest[] }`。
- 校验:名称不可空;载入即回填请求编辑器,可立即发送。

## 5. Preferences(界面偏好,存于 localStorage)

| 字段 | 类型 | 说明 |
|------|------|------|
| `lastSelectedEndpointId` | `string?` | 最近选中端点 |
| `theme` | `'light' \| 'dark'` | 简洁清新主题(默认 light) |

- 存储键:`greeting.preferences`;包裹 `{ schemaVersion, ... }`。

## 关系总览

```
EndpointDef ──(选中/编辑)──> RequestConfig ──sendRequest()──> ApiResult
        │                                                  │
        │                                          ApiErrorInfo (内嵌)
        └──(保存)──> SavedRequest ──(载入)──> RequestConfig
Preferences 仅影响 UI 展示,不参与请求构成
```

## 校验规则汇总(对应 FR)

- FR-003/FR-007:EndpointDef 可编辑、`RequestConfig` 可手动构造任意方法/路径。
- FR-006:任何错误类别均归入 `ApiResult.error` 并在右侧展示。
- FR-009:仅 `services/` 发起 HTTP;`ApiResult` 由 `sendRequest` 产出。
- FR-010:`SavedRequest`/`Preferences` 仅存 localStorage,且经 `storage.ts` 命名空间/版本化。
- FR-011:左=`RequestConfig` 编辑器,右=`ApiResult` 展示,同屏分栏。
