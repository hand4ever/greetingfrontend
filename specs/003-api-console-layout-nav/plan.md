# Implementation Plan: 联调页面布局与导航优化

**Branch**: `003-api-console-layout-nav` | **Date**: 2026-07-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/003-api-console-layout-nav/spec.md`

## Summary

针对 greeting 前端的三处布局/导航优化,复用现有联调能力,零后端改动:

1. **Demo 发送按钮置顶**:将 `DemoView` 的「发送」按钮从请求面板底部移到最顶部(接口列表之上),其余请求构造能力(接口列表、方法、URL、请求头、请求体、保存/载入)完全保留。
2. **Common 独立联调页**:新增路由 `/common/debug` 与顶部导航第三项「Common 联调」,复用 Demo 联调的通用控制器,预置 common 的 3 个只读接口(version / changelog / setting)并允许手动构造任意请求;系统信息页 `/common` 保持现状。
3. **顶部导航固定**:将 `App.vue` 顶部导航栏改为吸顶(`position: sticky; top: 0`),页面切换与滚动时零位移、零跳动,新增第三项导航后同样成立。

现有代码已揭示:通用执行器 `sendRequest`(`services/api.ts`)与状态控制器 `useDemoDebug`(`composables/useDemoDebug.ts`)完全通用,仅预置端点列表 `demoEndpoints` 被硬编码。因此 Common 联调只需复用同一控制器 + 一份新的 `commonEndpoints` 预置列表,无需重写联调逻辑。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, vue-router@4, axios@1.7(均属 Vue/Vite 生态,符合 Principle III);`vue-router` 已在 002 引入,本计划沿用

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;localStorage 仅作辅助(`storage.ts` 集中、命名空间 `greeting.`、版本化),符合 Principle VIII

**Testing**: Vitest 2 + Vue Test Utils 2(单测/组件测),`npm run test`

**Target Platform**: 桌面浏览器(Chrome/Edge/Firefox 主流版本),无需移动端适配

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 沿用 `api.ts` 的 10s 超时;导航吸顶不引入额外布局抖动;联调响应渲染与 Demo 一致

**Constraints**: `strict: true`;组件不得直接发 HTTP(必须经 `services/`);提交信息与代码注释用英文(Principle V);UI 文本简体中文(Principle VII);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 两个视图(DemoView 改造、新增 CommonDebugView)+ 顶部导航新增一项 + 路由新增一条;预置端点 3 个;无鉴权(演示用途)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端 SPA;Common 联调仍经 greeting 后端 API;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约(集中客户端/可配置基址/错误处理) | 复用集中式 `api.ts` 与通用执行器 `sendRequest`;错误必上抛到 UI;Common 接口按 `code === 0` 信封处理 | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;仅用既有生态依赖 | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);为新增/改造视图与控制器补组件测与单测 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 复用现有通用控制器,仅做最小改造 + 一份预置端点配置;不新增抽象层或状态库 | ✅ PASS |
| VII | 中文界面 | 所有可见 UI 文本(含新增「Common 联调」导航项)为简体中文 | ✅ PASS |
| VIII | localStorage 仅辅助 | 延续 `storage.ts` 集中式、命名空间、版本化管理;不充当后端数据来源 | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## Project Structure

### Documentation (this feature)

```text
specs/003-api-console-layout-nav/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/           # Phase 1 输出(UI/布局契约)
│   └── ui-layout.md
└── tasks.md             # Phase 2 输出(/speckit.tasks 生成,本命令不创建)
```

### Source Code (repository root)

```text
src/
├── App.vue                     # 顶部导航新增「Common 联调」项;导航吸顶
├── router/
│   └── index.ts               # 新增 /common/debug 路由 → CommonDebugView
├── views/
│   ├── DemoView.vue           # 发送按钮移至请求面板最顶部
│   ├── CommonView.vue         # 保持不变(系统信息,/common)
│   └── CommonDebugView.vue    # 新增:Common 联调页,复用通用控制器
├── composables/
│   ├── useDemoDebug.ts        # 改造:通用控制器参数化预置端点(或提取 useApiDebug)
│   └── useCommonDebug.ts      # 新增:复用通用控制器 + commonEndpoints
├── config/
│   ├── demoEndpoints.ts       # 现状
│   └── commonEndpoints.ts     # 新增:version/changelog/setting 预置列表
├── services/
│   └── api.ts                 # 复用 sendRequest(不改)
└── style.css                  # 顶部导航吸顶样式
```

**Structure Decision**: 沿用仓库既有结构。Common 联调通过「复用通用控制器 + 新预置端点配置 + 新视图」实现,不拆分新路由模块或抽象层;顶部导航吸顶仅改 `App.vue` 与 `style.css`。

## Complexity Tracking

> 无宪法违例,无需 justification。

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (无) | — | — |

## Phase 0 / Phase 1 产出

详见同目录 `research.md`、`data-model.md`、`contracts/ui-layout.md`、`quickstart.md`。
