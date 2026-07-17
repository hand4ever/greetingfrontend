# 研究(Research): 管理后台界面架构(006)

Phase 0 输出。所有 `NEEDS CLARIFICATION` 均已通过规格澄清与代码探查解决。

## R1. 模块扩展机制:集中式注册表 vs 路由即配置

- **Decision**: 采用**集中式模块注册表** `src/config/modules.ts`(`ModuleDef[]`:`id` / `name`(中文) / `icon` / `path`(路由) / `component`(懒加载))。侧边栏与 Vue Router 路由均由此数组生成。
- **Rationale**: 单一事实源同时驱动导航与路由,新增模块只改一个数组,不触碰外壳布局代码,最契合 FR-008 与 YAGNI(澄清 A 已确认)。
- **Alternatives considered**:
  - 路由即配置(由 Vue Router `routes` 反推侧边栏):需额外 meta 才能拿到中文名/图标,且路由数组本身仍是"另一处配置",并未减少配置点。
  - 独立 `modules.config.ts` + 动态懒加载:本质与集中式注册表相同,但增加动态注册复杂度,一期无必要。

## R2. 视觉风格:完全参照官方 sb-admin-2 模板 vs 手写仿制

- **Decision (已更新,见 Clarifications Session 2026-07-17 模板样式复核)**: **完全参照官方 sb-admin-2 预览页**(https://startbootstrap.com/previews/sb-admin-2)——**引入官方模板资源**:Bootstrap 5 + `sb-admin-2.css` + 其 HTML/类名结构,视觉与官方预览页一致;侧边栏折叠、顶部栏搜索、用户下拉等交互**用 Vue 自行实现,不引入 jQuery**(规避与 Vue 响应式冲突)。
- **Rationale**: 用户明确要求"完全参照官方模板",手写灵感式 CSS 与官方观感存在差距,验收会出现"不像模板"的偏差。采用官方 CSS 资源是最直接对齐诉求的方式;jQuery 与 Vue 响应式冲突,故仅引入 CSS 与 Bootstrap 5 JS(组件交互按需,不引 jQuery)。包体增大属模板预期代价。
- **Alternatives considered**:
  - 手写轻量 CSS 仿制(原决策):包体最小,但无法满足"完全参照模板"诉求,已被推翻。
  - 引入 UI 组件库(Element Plus 等):超出一期"简洁外壳"需求,且偏离 sb-admin-2 原生观感,违反诉求。
- **注意**: 原 `plan.md` 中"不引入 Bootstrap/jQuery""手写 sb-admin-2 风格 CSS"等表述已过时,plan/implement 阶段须以本决策与 spec FR-001/FR-007/SC-003 为准重写。

## R3. 默认欢迎页:独立欢迎页 vs demo 内 welcome 接口

- **Decision**: **不设独立欢迎页**;默认进入 demo 模块,并在 demo 内置一个 `welcome` 接口(前端静态欢迎语句),进入 demo 时自动选中并展示(澄清 A 已确认)。
- **Rationale**: 比独立首页更简洁,复用 demo 现有请求/响应面板,默认展示即欢迎语,无需额外路由与页面;符合 YAGNI。
- **Alternatives considered**:
  - 独立 Dashboard/欢迎页:扩展性更好但一期无内容可填,属过度设计。
  - demo 顶部欢迎横幅:侵入联调面板,不如"默认选中 welcome 接口"自然。

## R4. welcome 接口的接入方式(前端静态,不请求后端)

- **Decision**: 在 `EndpointDef` 增加可选字段 `kind?: 'api' | 'welcome'`(默认 `'api'`)与 `welcomeMessage?: string`。`useApiDebug.selectEndpoint` 命中 `kind === 'welcome'` 时**短路发送**,直接在响应区渲染 `welcomeMessage`(以合成 `ApiResult` 形式,`ok: true`、`status: 200`、`rawBody: welcomeMessage`)。
- **Rationale**: 复用既有响应渲染管线,无需为 welcome 新建分支 UI;welcome 不计入后端扫描范围(边界情况已说明)。
- **Alternatives considered**:
  - 在 DemoView 单独渲染欢迎卡片:需为 welcome 写专属模板分支,与"接口联调"面板割裂。

## R5. "系统信息"页面(CommonView)的去留

- **Decision**: 一期两个模块为「Demo 联调」(/demo → `DemoView`)与「Common 联调」(/common → `CommonDebugView`)。既有 `CommonView`("系统信息")**从侧边栏注册表移除**;其路由可保留为未导航入口或随清理删除(以简单为先,推荐删除其导航,保留文件以避免误删风险,交由 implement 阶段按 lint/type-check 决定)。
- **Rationale**: 规格明确一期仅 demo 与 common 两个模块;CommonView 的"系统信息"非目标模块,留作导航会造成歧义。

## R6. 默认路由与深链接

- **Decision**: `/` 重定向到注册表首项(demo);各模块路由由注册表生成;Vue Router `createWebHistory` 已支持深链接,外壳始终渲染,`router-view` 按路由定位模块(FR-009)。
- **Rationale**: 既满足"默认进 demo",又满足"直接访问模块链接正确加载外壳"(US1 验收场景 3)。

## 技术栈确认(已探查现有代码)

- 路由:`src/router/index.ts` 使用 `createWebHistory`,现有 `/demo`、`/common`、`/common/debug`。
- 外壳:`src/App.vue` 已含简易 `side-nav` + `router-view`,本次将重构为 Sidebar + Topbar 结构。
- 调试逻辑:`useApiDebug(endpoints)` 为通用控制器,`DemoView` / `CommonDebugView` 分别经 `useDemoDebug` / `useCommonDebug` 预载端点。welcome 接入点即此处。
- 端点定义:`src/config/demoEndpoints.ts`(`EndpointDef[]`)、`commonEndpoints.ts`。
- 类型:`src/types/api.ts` 的 `EndpointDef` 将扩展 `kind` / `welcomeMessage`。
