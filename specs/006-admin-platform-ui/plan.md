# 实施计划(Implementation Plan): 管理后台界面架构(参照 sb-admin-2 风格)

**分支(Branch)**: `006-admin-platform-ui` | **日期(Date)**: 2026-07-17 | **规格(Spec)**: [spec.md](./spec.md)

**输入(Input)**: Feature specification from `/specs/006-admin-platform-ui/spec.md`(含 2026-07-17 澄清会话:默认进 demo 内 welcome 接口、标准导航联动、集中式模块注册表)。

**说明(Note)**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## 概述(Summary)

本特性为前端搭建**管理后台应用外壳**,视觉参照 sb-admin-2(浅色、卡片化、简洁清新),全中文界面。一期仅承载「Demo 联调」与「Common 联调」两个模块,复用既有联调业务逻辑与集中式 API 客户端,不改动后端。

核心交付:
1. **集中式模块注册表** `src/config/modules.ts`:单一 TS 数组(id / 中文名 / 图标 / 路由 / 组件)同时驱动侧边栏与路由;新增模块只改此数组(对应 FR-008、澄清 A)。
2. **应用外壳(布局)**:左侧模块侧边栏(高亮当前模块)+ 顶部栏(动态显示当前模块中文名)+ 主内容区(路由切换,无整页刷新)(FR-001/002/003、澄清 B)。
3. **默认进入 demo,默认展示 welcome 接口**:进入 demo 模块时自动选中其内置 `welcome` 接口(前端静态欢迎语句,不请求后端)(澄清 A、边界情况)。
4. **sb-admin-2 风格视觉**:手写轻量浅色主题 CSS,不引入 Bootstrap/jQuery 依赖(见 research.md 决策)。
5. **深链接**:直接访问模块路由正确加载外壳并定位(FR-009)。

## 技术上下文(Technical Context)

**语言/版本(Language/Version)**: TypeScript 5.x(`strict: true`)、Vue 3.4+、Vite 5

**主要依赖(Primary Dependencies)**: `vue`、`vue-router`、`axios`(经 `src/services/api.ts` 封装);开发依赖 `vitest` + `@vue/test-utils` + `@vitejs/plugin-vue`。**不新增** UI 组件库或 CSS 框架(手写 sb-admin-2 风格 CSS)。

**存储(Storage)**: N/A(本特性无新增持久化;既有"已保存请求"继续走 `src/services/storage.ts` 的 localStorage,符合宪法 Principle VIII)

**测试框架(Testing)**: Vitest + Vue Test Utils(宪法 Principle IV;组件测试覆盖外壳与 welcome 默认行为)

**目标平台(Target Platform)**: 桌面浏览器(Chrome / Edge / Firefox 最新版);窄屏响应式为加分项,不强制(假设)

**项目类型(Project Type)**: web application(前端 SPA)

**性能目标(Performance Goals)**: 无硬 SLA;模块切换为纯客户端路由,感知零延迟;首屏外壳即时渲染

**约束(Constraints)**: 纯前端(宪法 Principle I);API 基址默认 `http://localhost:1323`(可经 `VITE_API_BASE_URL` 覆盖);为保持轻量,**不引入 jQuery/Bootstrap**(见 research.md);中文界面(Principle VII);英文代码与提交信息(Principle V)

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
| VI. Simplicity (YAGNI) | 注册表为最小配置;手写 CSS 而非引 Bootstrap,避免过度依赖 | PASS |
| VII. Chinese-First UI | 模块名/按钮/提示/顶部栏/welcome 全中文 | PASS |
| VIII. Local-First Storage | 无新增持久化;既有 localStorage 经集中 storage 服务 | PASS |

**结论**: 无违规,门禁通过,无需复杂度追踪。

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
├── config/
│   ├── modules.ts          # [新增] 集中式模块注册表 ModuleDef[]
│   ├── demoEndpoints.ts     # [改] 追加 welcome 接口(kind: 'welcome')
│   └── commonEndpoints.ts   # 不变
├── components/
│   ├── AdminSidebar.vue     # [新增] 由注册表渲染的侧边栏,高亮当前模块
│   └── AdminTopbar.vue      # [新增] 平台标题 + 当前模块中文名(读 route.meta)
├── composables/
│   ├── useApiDebug.ts       # [改] 处理 welcome 选择(短路请求,展示欢迎语)
│   ├── useDemoDebug.ts      # 不变(复用)
│   └── useCommonDebug.ts    # 不变(复用)
├── views/
│   ├── DemoView.vue         # [改] 挂载时默认选中 welcome
│   ├── CommonDebugView.vue  # 基本不变(纳入外壳)
│   └── CommonView.vue       # [改/弃] "系统信息"由 Common 联调取代,从注册表与导航移除(路由保留可选,见 research)
├── router/
│   └── index.ts             # [改] 由注册表生成路由;/ 重定向首模块
├── types/
│   └── api.ts               # [改] EndpointDef 增加 kind / welcomeMessage
├── App.vue                  # [改] 作为外壳根:Sidebar + Topbar + router-view
└── style.css                # [改] 追加 sb-admin-2 风格浅色外壳样式
```

**结构决策(Structure Decision)**: 沿用现有 `src/` 分层;新增 `config/modules.ts` 作为唯一模块事实源,`components/` 下抽离 `AdminSidebar` / `AdminTopbar` 两个薄组件(逻辑极简,数据来自注册表与 `route`),`App.vue` 退化为外壳容器。不引入 Pinia 等状态库(遵循 YAGNI,模块切换只需路由状态)。

## 复杂度追踪(Complexity Tracking)

> 宪法检查无违规,本节留空。

| 违规(Violation) | 必要性(Why Needed) | 拒绝更简单方案的原因(Simpler Alternative Rejected Because) |
|-----------|------------|-------------------------------------|
| (无) | — | — |
