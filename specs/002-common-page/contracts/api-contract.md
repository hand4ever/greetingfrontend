# API Contract: Common 系统信息页

**Feature**: `002-common-page` | **Date**: 2026-07-14

## Backend ↔ Frontend Contract

所有请求经集中式客户端 `src/services/api.ts`(`apiClient` + `unwrap`)。后端统一响应信封:HTTP 恒为 200,以 `code` 区分成功/失败(`code === 0` 成功;非 0 如 `100001` 为业务错误,客户端抛 `ApiError`)。基址由 `VITE_API_BASE_URL` 配置,默认 `http://localhost:1323`。

### GET /common/version
- **Request**: 无请求体/查询参数。
- **Response (200, `code === 0`)**:
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": {
      "version": "1.0.0",
      "build_time": "2026-07-14T08:00:00Z",
      "go_version": "go1.23.0"
    }
  }
  ```
- **Frontend type**: `VersionInfo { version: string; buildTime: string; goVersion: string }`

### GET /common/changelog
- **Request**: 无请求体/查询参数。
- **Response (200, `code === 0`)**:
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": [
      { "date": "2026-07-14", "content": "初始版本发布" },
      { "date": "2026-07-10", "content": "新增 common 路由" }
    ]
  }
  ```
- **Frontend type**: `ChangelogEntry[]` where `ChangelogEntry { date: string; content: string }`

### GET /common/setting
- **Request**: 无请求体/查询参数。
- **Response (200, `code === 0`)**:
  ```json
  {
    "code": 0,
    "message": "ok",
    "data": [
      { "key": "app_name", "value": "greeting", "description": "Application name" },
      { "key": "server_port", "value": 1323, "description": "Server listen port" },
      { "key": "db_type", "value": "sqlite", "description": "Database type" }
    ]
  }
  ```
- **Frontend type**: `SettingItem[]` where `SettingItem { key: string; value: string | number; description: string }`

### Error Contract
- **Business error** (`code !== 0`): 客户端抛 `ApiError`,`CommonView` 在错误区展示消息。
- **Network / timeout**: 请求失败,错误区展示连接/超时信息;「重新加载」可重试。
- 静默失败被禁止(Principle II)。
