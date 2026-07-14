# Research: Common 系统信息页

**Feature**: `002-common-page` | **Date**: 2026-07-14

## Scope of Research

本特性已在早前一轮原型中实现并回滚(`git` 工作区已恢复干净),其后端契约与前端架构均已验证。因此本次研究无阻塞性未知项(无 `NEEDS CLARIFICATION` 残留),重点在于将已确认的事实与决策落档,供 Phase 1 设计直接引用。

## Decisions

### D1 — 复用 demo 的「types → services → composable → view」分层架构
- **Decision**: common 页沿用与 `DemoView` 完全相同的四层结构,新增 `types/common.ts`、`services/common.ts`、`composables/useCommon.ts`、`views/CommonView.vue`,与 demo 文件并列。
- **Rationale**: 规格澄清 Q1 选定独立新特性(不扩展 001),但二者共享同一套宪法约束(集中式 API、中文界面、类型安全)。复用既有分层可零额外认知成本落地,符合 Principle VI(YAGNI)。
- **Alternatives considered**: 把 common 并入 `useDemoDebug` 复用——被否决,因澄清 Q1 明确要求独立规格/分支,且 common 是只读展示、demo 是联调控制台,关注点不同。

### D2 — 后端接口契约(已复核)
- **Decision**: 以 `greeting/handler/common.go` 为权威来源:
  - `GET /common/version` → `{ "version": string, "build_time": string, "go_version": string }`
  - `GET /common/changelog` → `[ { "date": string, "content": string } ]`
  - `GET /common/setting` → `[ { "key": string, "value": string|number, "description": string } ]`
- **Rationale**: 字段名须保持后端契约原样,仅展示标签中文化(Principle VII)。
- **Alternatives considered**: 前端自定义字段名——被否决,违反 Principle II/Principle VII 的"后端契约原样、仅展示翻译"。

### D3 — `setting.value` 类型兼容
- **Decision**: `SettingItem.value` 类型定义为 `string | number`;渲染时统一经 `String(value)` 输出,避免数值(如 `server_port`)丢失或被误判。
- **Rationale**: `handler/common.go` 中 `server_port` 来自 `cfg.Server.Port`(数值),其余为字符串,后端未做归一化。
- **Alternatives considered**: 强制 `string` 并在服务层转换——被否决,因会丢失类型信息且需假定后端行为;保持联合类型更忠实契约。

### D4 — 三接口并发拉取
- **Decision**: `useCommon` 在 `onMounted` 中以 `Promise.all([getVersion(), getChangelog(), getSettings()])` 并发请求;三者独立、无依赖,任一失败则整体进入错误态并展示,「重新加载」重试全部。
- **Rationale**: 三个接口互不依赖,并发降低首屏等待;统一错误态简化 UI(对应 FR-007、FR-008)。
- **Alternatives considered**: 顺序/各自独立加载——并发更简洁且满足 SC-002 的即时渲染目标。

### D5 — 共享顶部导航归属
- **Decision**: `App.vue` 顶部导航(`Demo 联调` / `系统信息` 两个 `router-link`,当前项高亮)随本特性落地,在规格 FR-011 描述。
- **Rationale**: 规格澄清 Q2 选定 A;common 页需入口才能被访问,导航是跨 001/002 的共享布局,统一归入 002 最省事。
- **Alternatives considered**: 导航留在 001 或后续统一处理——被否决(澄清 Q2-B/C 未选)。

## Open Questions

无。所有契约与边界已在 `/speckit.clarify` 阶段确定。
