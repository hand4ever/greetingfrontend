# 实施计划(Implementation Plan): 管理后台界面架构(完全参照 sb-admin-2 官方模板)

**分支(Branch)**: `006-admin-platform-ui` | **日期(Date)**: 2026-07-17 | **规格(Spec)**: [spec.md](./spec.md)

**输入(Input)**: Feature specification from `/specs/006-admin-platform-ui/spec.md`(含 2026-07-17 澄清:默认进 demo 内 welcome 接口、标准导航联动、集中式模块注册表;以及 2026-07-17 模板样式复核:**必须完全参照官方 sb-admin-2 预览页(https://startbootstrap.com/previews/sb-admin-2),采用官方模板资源,不引入 jQuery**)。

**说明(Note)**: This template is filled in by the `/speckit.plan` command.

## 概述(Summary)

本特性为前端搭建**管理后台应用外壳**,**完全参照官方 sb-admin-2 预览页**的样式与 DOM 结构:采用官方模板资源(Bootstrap 5 + `sb-admin-2.css` + 其 HTML/类名结构),全中文界面。一期仅承载「Demo 联调」与「Common 联调」两个模块,复用既有联调业务逻辑与集中式 API 客户端,不改动后端。

> 注:本分支此前已按"手写浅色 CSS"实现一版(已提交)。本次模板样式复核推翻该路线,实现阶段将**就地重写**外壳组件以采用官方模板资源,原手写整壳样式清理。

核心交付:
1. **集中式模块注册表** `src/config/modules.ts`:单一 TS 数组(id / 中文名 / 图标 / 路由 / 组件)同时驱动侧边栏与路由;新增模块只改此数组(对应 FR-008)。
2. **应用外壳(官方模板结构)**:`sb-nav-fixed` + `sb-topnav`(顶部栏:品牌 / 折叠按钮 / 搜索 / 用户下拉)+ `layoutSidenav`(`sb-sidenav` 侧边栏 + `layoutSidenav_content` 主内容区)(FR-001/002/003、澄清 B)。
3. **默认进入 demo,默认展示 welcome 接口**:进入 demo 模块时自动选中其内置 `welcome` 接口(前端静态欢迎语句,不请求后端)(澄清 A、边界情况)。
4. **完全参照官方 sb-admin-2 模板**:引入 `bootstrap`(v5)+ 官方 `sb-admin-2.css` 静态资源;侧边栏折叠/搜索/用户下拉交互用 Vue 实现,**不引入 jQuery**(见 research.md R2 已更新决策)。
5. **深链接**:直接访问模块路由正确加载外壳并定位(FR-009)。

## 技术上下文(Technical Context)

**语言/版本(Language/Version)**: TypeScript 5.x(`strict: true`)、Vue 3.4+、Vite 5

**主要依赖(Primary Dependencies)**: `vue`、`vue-router`、`axios`(经 `src/services/api.ts` 封装);**新增模板资源**:`bootstrap`(v5,提供 CSS 与无 jQuery 的 JS bundle)+ 官方 `sb-admin-2.css`(作为静态资源放入 `src/assets/`)。图标沿用内联 SVG(不新增图标字体依赖,保持 YAGNI 并兼容既有测试)。交互(折叠/下拉)用 Vue 自行实现,**不引入 jQuery**;开发依赖 `vitest` + `@vue/test-utils` + `@vitejs/plugin-vue`。

**存储(Storage)**: N/A(本特性无新增持久化;既有"已保存请求"继续走 `src/services/storage.ts` 的 localStorage,符合宪法 Principle VIII)

**测试框架(Testing)**: Vitest + Vue Test Utils(宪法 Principle IV;组件测试覆盖外壳结构 / welcome 默认行为 / 中文文案 / 侧边栏折叠态)

**目标平台(Target Platform)**: 桌面浏览器(Chrome / Edge / Firefox 最新版);窄屏响应式为加分项,不强制(假设)

**项目类型(Project Type)**: web application(前端 SPA)

**性能目标(Performance Goals)**: 无硬 SLA;模块切换为纯客户端路由,感知零延迟;首屏外壳即时渲染

**约束(Constraints)**: 纯前端(宪法 Principle I);API 基址默认 `http://localhost:1323`(可经 `VITE_API_BASE_URL` 覆盖);**引入 Bootstrap 5 + sb-admin-2.css 模板资源以完全参照官方预览页**,但**不引入 jQuery**(交互用 Vue 实现);中文界面(Principle VII);英文代码与提交信息(Principle V)

**规模/范围(Scale/Scope)**: 一期 2 个模块(demo、common);注册表驱动,后续模块按需追加,不改动外壳布局

## 宪法检查(Constitution Check)

*门禁(GATE): Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 宪法原则 | 评估 | 结论 |
|----------|------|------|
| I. Frontend-Only Scope | 仅布局/视觉/前端静态 welcome,无后端/数据库/服务端持久化 | PASS |
| II. Backend API Contract | 所有真实请求仍经 `src/services/api.ts`;welcome 为前端静态文案,不触发请求 | PASS |
| III. Vue 3 + TS + Vite | 沿用 Vue 3 `<script setup>` SFC + TS + Vite | PASS |
| IV. Type Safety & Testing | `strict: true`;新增外壳与 welcome 行为补组件测试 | PASS |
| V. English Commits/Comments | 提交信息与代码注释英文;UI 文案中文 | PASS |
| VI. Simplicity (YAGNI) | 注册表为最小配置;模板样式以"完全参照官方 sb-admin-2"为优先,故引入 Bootstrap 5 + sb-admin-2.css(仅不引 jQuery),属用户明确诉求的必要复杂度,非违规 | PASS |
| VII. Chinese-First UI | 模块名/按钮/提示/顶部栏/welcome 全中文 | PASS |
| VIII. Local-First Storage | 无新增持久化;既有 localStorage 经集中 storage 服务 | PASS |

**结论**: 无违规,门禁通过(见复杂度追踪说明必要复杂度)。

## 项目结构(Project Structure)

### 文档(Documentation)(本特性)

```text
specs/006-admin-platform-ui/
├── plan.md              # This file
├── research.md          # Phase 0: 设计决策(shell/registry/welcome/style)
├── data-model.md        # Phase 1: Module / EndpointDef 扩展 / ApiResult 复用
├── quickstart.md        # Phase 1: 端到端验证场景
├── contracts/           # Phase 1: UI 契约(路由 / 侧边栏 / 顶部栏 / welcome)
│   └── ui-contract.md
└── tasks.md             # Phase 2 (/speckit.tasks) 输出,非本命令生成
```

### 源代码(Source Code)(仓库根目录)

```text
src/
├── assets/
│   └── sb-admin-2.css       # [新增] 官方 sb-admin-2 模板 CSS(静态资源,从官方仓库获取)
├── config/
│   ├── modules.ts           # [保留] 集中式模块注册表 ModuleDef[]
│   ├── demoEndpoints.ts     # [改] 含 welcome 接口(kind: 'welcome')
│   └── commonEndpoints.ts   # 不变
├── components/
│   ├── AdminSidebar.vue     # [重写] 采用官方 sb-sidenav 结构(sb-sidenav / sb-sidenav-menu / sb-sidenav-footer)
│   └── AdminTopbar.vue      # [重写] 采用官方 sb-topnav 结构(品牌 / 折叠按钮 / 搜索 / 用户下拉)
├── composables/
│   ├── useSidebar.ts        # [新增] 侧边栏折叠态(模块级响应式 ref,替代官方 sb-admin-2.js 的 jQuery 行为)
│   ├── useApiDebug.ts       # [改] 处理 welcome 选择(短路请求,展示欢迎语)
│   ├── useDemoDebug.ts      # 不变(复用)
│   └── useCommonDebug.ts    # 不变(复用)
├── views/
│   ├── DemoView.vue         # [改] 挂载时默认选中 welcome
│   └── CommonDebugView.vue  # 基本不变(纳入外壳)
├── router/
│   └── index.ts             # [改] 由注册表生成路由;/ 重定向首模块
├── types/
│   └── api.ts               # [改] EndpointDef 增加 kind / welcomeMessage
├── App.vue                  # [重写] 外壳根:sb-nav-fixed > sb-topnav + layoutSidenav(sb-sidenav + layoutSidenav_content > router-view)
├── main.ts                  # [改] 引入 bootstrap CSS + 本地 sb-admin-2.css + 既有 style.css(极少量覆盖)
└── style.css                # [改] 仅保留必要的极少量覆盖(废弃原手写整壳样式)
```

**结构决策(Structure Decision)**: 直接采用官方 sb-admin-2 的 DOM 结构与类名(`sb-nav-fixed` / `sb-topnav` / `sb-sidenav` / `layoutSidenav` / `layoutSidenav_nav` / `layoutSidenav_content` 等)。`App.vue` 作为外壳根,组合 `AdminSidebar`(挂在 `layoutSidenav_nav`)与 `AdminTopbar`(挂在 `sb-topnav`),`router-view` 落在 `layoutSidenav_content`。原先手写的 `.app-shell` / `.side-nav` / `.content` 整壳样式废弃,改由官方 `sb-admin-2.css` + Bootstrap 提供,仅保留极少自定义覆盖(如品牌中文标题微调)。`useSidebar` 以模块级响应式 `ref` 管理折叠态,由顶部栏折叠按钮切换 `#layoutSidenav` 上的 `sb-sidenav-toggled` 类,替代官方 `sb-admin-2.js` 的 jQuery 行为。不引入 Pinia 等状态库(遵循 YAGNI,模块切换只需路由状态 + 单一折叠态)。

## 复杂度追踪(Complexity Tracking)

| 违规(Violation) | 必要性(Why Needed) | 拒绝更简单方案的原因(Simpler Alternative Rejected Because) |
|-----------|------------|-------------------------------------|
| 引入 `bootstrap`(v5)+ 官方 `sb-admin-2.css` 模板资源(超出原"手写轻量 CSS、不引入 Bootstrap"决策) | 用户明确要求"完全参照官方 sb-admin-2 预览页",手写灵感式 CSS 与官方观感存在差距,验收会判"不像模板" | 手写仿制(原方案)包体最小但无法满足"完全参照模板"诉求,已在模板样式复核澄清中被推翻;UI 组件库(Element Plus)偏离原生观感且过度 |

## 阶段衔接(Phase Alignment Note)

- 此前本分支已提交"手写 CSS"版实现(外壳组件与组件测试已存在)。本计划对应的实现阶段(`/speckit.tasks` + `/speckit.implement`)将**就地重写** `App.vue` / `AdminSidebar.vue` / `AdminTopbar.vue`,并按新结构更新既有组件测试(类名与折叠态断言对齐官方模板),使其与官方 sb-admin-2 结构/样式一致。
- `bootstrap` 与 `sb-admin-2.css` 为新增依赖/资源;需在实现阶段通过 `npm install bootstrap` 获取,并将官方 `sb-admin-2.css` 复制到 `src/assets/`。
