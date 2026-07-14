# Implementation Plan: 移动发送按钮至左侧并消除页面抖动

**Branch**: `004-move-send-button-left` | **Date**: 2026-07-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-move-send-button-left/spec.md`

## Summary

对 greeting 前端的联调控制台做一处纯布局调整(零后端改动),解决「发送请求后页面横向抖动」的体感问题,并落实用户在 003 基础上的新诉求——把「发送」按钮从请求面板顶部移到请求操作区的左侧:

1. **发送按钮靠左**:将 `DemoView` / `CommonDebugView` 请求面板顶部独立的 `.actions` 整行块,改为与「方法 + URL」同处一行的**左侧第一个元素**(`请求操作行`),左对齐、紧凑尺寸;按钮文案「发送」、加载态「发送中…」、加载期间禁用行为完全不变。
2. **右侧占位与最终宽度不变**:将 `.layout` 栅格列由 `1fr 1fr` 改为 `minmax(0, 1fr) minmax(0, 1fr)`,并为 `.panel` 增加 `min-width: 0`。这样无论响应体多长、内容多宽,左右两列始终各占 50%,响应面板宽度在「空状态 → 加载中 → 响应完成」全程恒定,顶部导航与面板不发生横向位移(抖动)。
3. **两套控制台一致**:`DemoView` 与 `CommonDebugView` 采用完全相同的结构改造,延续 003 的一致性目标。

现有代码已揭示:两视图的模板结构完全一致(003 时 `CommonDebugView` 即镜像 `DemoView`),通用控制器 `useApiDebug` 与 `sendRequest` 无需改动;本功能只动模板结构与一处全局 CSS。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, vue-router@4, axios@1.7(均属 Vue/Vite 生态,符合 Principle III)

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;localStorage 仅作辅助(`storage.ts` 集中、命名空间 `greeting.`、版本化),符合 Principle VIII

**Testing**: Vitest 2 + Vue Test Utils 2(单测/组件测),`npm run test`

**Target Platform**: 桌面浏览器(Chrome/Edge/Firefox 主流版本);窄屏(≤820px 单列)亦需稳定,无横向抖动

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 布局稳定,发送前后零横向位移;联调响应渲染与 003 一致;不引入运行时布局抖动

**Constraints**: `strict: true`;组件不得直接发 HTTP(必须经 `services/`);提交信息与代码注释用英文(Principle V);UI 文本简体中文(Principle VII);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 两个视图模板微调 + 一处全局 CSS;无新路由、无新端点、无新 composable;改动面小

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端 SPA 模板与 CSS 调整;请求仍经 greeting 后端 API;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约(集中客户端/可配置基址/错误处理) | 复用集中式 `api.ts` 与 `sendRequest`;不改动 HTTP 路径;错误上抛到 UI 不变 | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;不引入新依赖 | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);更新/新增组件测与 CSS 契约测以覆盖新布局 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 仅做最小模板/CSS 改造,不新增抽象层、状态库或组件;沿用现有 `data-testid` | ✅ PASS |
| VII | 中文界面 | 所有可见 UI 文本(「发送」「发送中…」「请求头」等)保持简体中文,文案不变 | ✅ PASS |
| VIII | localStorage 仅辅助 | 不涉及;沿用既有 `storage.ts` 集中式管理 | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## Project Structure

### Documentation (this feature)

```text
specs/004-move-send-button-left/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/
│   └── ui-layout.md     # Phase 1 输出(布局契约)
└── tasks.md             # Phase 2 输出(/speckit.tasks 生成,本命令不创建)
```

### Source Code (repository root)

```text
src/
├── views/
│   ├── DemoView.vue           # 发送按钮并入「请求操作行」左侧;其余结构不变
│   └── CommonDebugView.vue    # 同上,与 DemoView 保持完全一致
└── style.css                  # .layout 栅格改 minmax(0,1fr);.panel 增加 min-width:0

# 不变(复用):composables/useApiDebug.ts、services/api.ts、config/*Endpoints.ts、App.vue、router
```

**Structure Decision**: 沿用仓库既有结构。两视图模板各自做相同的最小改造(合并 `.actions` 进方法/URL 行 + 加 `data-testid="request-actions"`),全局 CSS 一处调整保证列宽稳定;不新增文件、不新增抽象。

## Complexity Tracking

> 无宪法违例,无需 justification。

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (无) | — | — |

## Phase 0 / Phase 1 产出

详见同目录 `research.md`、`data-model.md`、`contracts/ui-layout.md`、`quickstart.md`。
