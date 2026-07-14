# Research: Demo 接口联调页面

**Feature**: `001-demo-api-console` | **Date**: 2026-07-14

> Phase 0 产出。所有 `NEEDS CLARIFICATION` 均已通过阅读现有代码与项目宪法解决。

## R1. greeting demo 模块的真实端点与响应信封

**Decision**: 采用现有代码已实现的 4 个端点作为预置默认集合,沿用后端 `ApiEnvelope` 信封。

**Rationale**: 现有 `src/services/demo.ts` 与 `src/types/demo.ts` 已调用并建模以下端点,且 `clarify` 阶段确认"前端预置可编辑默认集合"(Q1=A),故直接复用,无需后端发现机制:
- `GET /demo/search?tag=go&tag=web` → `{ tag: string[] }`
- `GET /demo/err/debug/:str` → `{ str: string }`(路径参数,需 `encodeURIComponent`)
- `GET /demo/user/phone` → 固定测试用户 `{ id, phone, name, age, created_at, updated_at }`
- `GET /demo/sha256?text=...` → `{ input, hash }`

后端响应统一为 `ApiEnvelope<T> = { code, message, data, trace_id, cost, extra? }`,**恒返回 HTTP 200**;业务错误由 `code != 0` 表示(现有 `api.ts` 拦截器据此 reject)。

**Alternatives considered**: (a) 后端暴露发现接口 → 需后端改造,违背 Q1 选择;(b) 纯手动无预置 → 首次成本高,已排除。

## R2. 如何在 axios 中同时捕获 HTTP 状态、响应头、耗时与业务错误

**Decision**: 新增通用执行器 `sendRequest(cfg): Promise<ApiResult>`,对成功与各类失败统一归一化,均不"吞掉"错误。

**Rationale**:
- 用 `validateStatus: () => true` 让非 2xx 也不抛异常,以便右面板展示原始 HTTP 错误。
- 用 `performance.now()` 在调用前后差值得到 `durationMs`。
- 取 `response.headers`(axios 经 `axios.defaults.headers` 解析后的纯对象)填入 `ApiResult.headers`。
- 业务错误(`code != 0` 且 HTTP 2xx)归一为 `ok:false, error:{type:'business', code, message, traceId}`;网络错误归一为 `error:{type:'network', message}`;HTTP 错误归一为 `error:{type:'http', status, statusText, message}`。
- 无论成功失败,`ApiResult` 均携带 `status`、`statusText`、`headers`、`body`(原始或解析)、`durationMs`、`ok`。

**Alternatives considered**: 复用现有 `apiClient.get` + `unwrap`(仅成功路径、业务错误直接 reject)→ 无法在右面板区分"网络错误/HTTP 错误/业务错误",不满足 FR-006,故扩展而非替换。

## R3. localStorage 的集中式、命名空间与版本化方案

**Decision**: 新增 `src/services/storage.ts`,统一封装 `localStorage`,键前缀 `greeting.`,并写入带 `schemaVersion` 的 JSON 记录。

**Rationale**:
- 全部读写经 `storage.ts`,组件不直接碰 `localStorage`(符合 Principle VIII)。
- 命名空间:`greeting.savedRequests`、`greeting.preferences` 等。
- 版本化:读取时校验 `schemaVersion`,不匹配则迁移或丢弃并回退默认,保证安全演进。
- 仅存"已保存请求"(方法/URL/请求头/请求体/名称)与"界面偏好"(如最近选中端点),绝不作为后端数据来源。

**Alternatives considered**: 组件内直接 `localStorage.setItem` → 违反 Principle VIII 的集中式与命名空间要求,排除。

## R4. 错误在右侧醒目展示的呈现约定

**Decision**: 右面板顶部固定"状态条"(彩色:绿=成功、红=错误),其下为响应头/响应体;错误时状态条与一段醒目错误区(错误类型/状态码/消息/`trace_id`/原始响应)同处右侧。左面板(请求编辑)保持不变可继续修改。

**Rationale**: 直接对应用户原始诉求"若有错误则直接在右侧显示"与 FR-006;左请求/右响应分栏(FR-011、SC-004)不被错误打断。

## R5. 路由方案(满足 FR-001 独立路由)

**Decision**: 新增最小 `vue-router@4`,`/` 与 `/demo` 均指向 `DemoView`;`App.vue` 改用 `<router-view/>`。

**Rationale**: 见 plan.md Complexity Tracking——仅为满足 FR-001 字面"独立路由",且属 Vue/Vite 生态(Principle III)。

## 结论

所有研究项已闭环,无遗留 `NEEDS CLARIFICATION`。可进入 Phase 1 设计。
