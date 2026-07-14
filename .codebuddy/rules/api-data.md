---
description: greeting-frontend API 与本地存储规则（集中式客户端、响应信封、localStorage 辅助）
globs:
  - "**/src/services/**"
  - "**/src/composables/**"
  - "**/src/views/**"
  - "**/src/types/**"
alwaysApply: true
---

# API 与数据

## API
- 所有 HTTP 访问必须经过集中式客户端 `src/services/api.ts`；
  **组件与视图禁止直接使用 `fetch` / `axios` 发请求。**
- 后端采用统一响应信封（即使出错也返回 HTTP 200），以 `code` 区分成功/失败：
  - `code === 0` 为成功；非 0（如 `100001`）为业务错误。
  - 客户端在 `code !== 0` 时抛出 `ApiError`，调用方需捕获并在 UI 提示。
- 每条请求路径都必须有错误处理并反馈到 UI，禁止静默失败。
- 新增接口的标准三步：
  1. 在 `src/types/demo.ts`（或对应类型文件）新增 payload 类型；
  2. 在 `src/services/` 新增对应函数（`apiClient` + `unwrap`）；
  3. 在 composable / view 中消费。

## 本地存储
- 后端是数据的唯一权威来源；`localStorage` 仅作辅助（UI 偏好、草稿、缓存、token）。
- `localStorage` 访问必须集中在 `src/services/storage.ts`，组件禁止直接读写。
- 存储键需带命名空间（如 `greeting.`）并做 schema 版本管理，冲突时以后端值为准。
