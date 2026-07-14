# 接口契约:greeting 后端 demo 模块

**Feature**: `001-demo-api-console` | **Date**: 2026-07-14

> 前端与 greeting 后端的契约。基址由 `VITE_API_BASE_URL` 配置,默认 `http://localhost:1323`。

## 响应信封(所有端点统一)

```jsonc
{
  "code": 0,            // 0=成功;非0=业务错误(如 100001)
  "message": "",        // 成功为空,失败时为中文/原文消息
  "data": {},           // 业务负载(见各端点)
  "trace_id": "abc",    // 排错追踪 ID
  "cost": "1ms",        // 服务端耗时
  "extra": ""           // 可选扩展字段
}
```

**重要**:后端恒返回 **HTTP 200**;业务错误通过 `code != 0` 表示。联调控制台须同时呈现 HTTP 状态与信封 `code`,二者任一异常即视为错误(见 `ui-contract.md` 的 `ApiResult`)。

## 预置默认端点(可编辑/新增)

| id | 方法 | 路径 | 默认参数 | data 形状 |
|----|------|------|----------|-----------|
| `demo-search` | GET | `/demo/search` | `tag=go&tag=web`(多值) | `{ "tag": ["go","web"] }` |
| `demo-echo` | GET | `/demo/err/debug/:str` | 路径参数 `str`(需编码) | `{ "str": "..." }` |
| `demo-user` | GET | `/demo/user/phone` | 无 | `{ "id":1,"phone":"...","name":"...","age":25,"created_at":"","updated_at":"" }` |
| `demo-sha256` | GET | `/demo/sha256` | `text=greeting` | `{ "input":"greeting","hash":"..." }` |

> 数组参数序列化:`?tag=go&tag=web`(无括号),由 `api.ts` 的 `paramsSerializer:{indexes:null}` 保证。

## 手动任意请求

除预置端点外,控制台允许手动指定任意 `method`(至少 GET/POST/PUT/DELETE)、`path`、请求头、请求体,直接发往基址。后端无对应路由时由网关/框架返回 404(HTTP 错误,归 `ApiResult.error.type='http'`)。
