# Implementation Plan: 顶部导航改为垂直左侧边栏

**Branch**: `004-nav-left-sidebar` | **Date**: 2026-07-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/004-nav-left-sidebar/spec.md`

## Summary

对 greeting 前端的整体页面骨架做一处纯布局调整(零后端改动),将顶部导航的三个入口(系统信息 / Demo 联调 / Common 联调)由「顶部横排吸顶」改为「页面最左侧的垂直边栏」,并把主内容区放到右侧:

1. **左侧垂直边栏**:在 `App.vue` 引入两栏骨架——`.app-shell`(flex 行)内含 `.side-nav`(垂直 nav,固定宽度,如 180px)与 `.content`(`<router-view>`)。三个 `.nav-link` 由横排改为竖排。
2. **固定且不抖动**:`.side-nav` 用 `position: sticky; top: ...` 固定,切换页面时其位置/宽度不变;`.content` 为 `flex: 1; min-width: 0`,在「系统信息 / Demo 联调 / Common 联调」之间切换时宽度恒定,页面不发生横向位移(抖动)。
3. **激活态与路由不变**:三个入口的标签、顺序、路由(`/common`、`/demo`、`/common/debug`)与当前一致;当前页面对应入口保持 `router-link-active` 高亮。
4. **响应式**:窄屏(≤820px)下 `.app-shell` 改为 `flex-direction: column`,边栏转为顶部横排(`flex-direction: row`),仍保持切换页面无横向抖动。

现有代码已揭示:`App.vue` 当前为 `<div class="app">` 内含 `.top-nav`(3 个 `.nav-link`)与 `<router-view>`;003 已实现三条路由与吸顶导航。本功能只需重构 `App.vue` 的骨架与 `style.css` 的导航样式,**不新增路由、视图、composable 或端点**。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, vue-router@4(沿用 003,本计划不改路由表)

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;localStorage 仅辅助,符合 Principle VIII

**Testing**: Vitest 2 + Vue Test Utils 2(单测/组件测),`npm run test`

**Target Platform**: 桌面浏览器为主;窄屏(≤820px)单列适配亦需稳定

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 切换页面零横向位移;导航边栏固定不引入滚动抖动

**Constraints**: `strict: true`;提交信息与代码注释英文(Principle V);UI 文本简体中文(Principle VII);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 改 `App.vue` 骨架 + `style.css` 导航样式;更新 `App.spec.ts` 与 `style.spec.ts` 断言;无新文件

## Constitution Check

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端骨架/CSS 调整;请求仍经 greeting 后端;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约 | 复用集中式 `api.ts`/`sendRequest`;不改动 HTTP 路径;错误上抛不变 | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;不引入新依赖 | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);更新/新增组件测与 CSS 契约测覆盖新布局 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 仅改 `App.vue` + `style.css`,不新增抽象层/状态库/组件;沿用现有 `data-testid` | ✅ PASS |
| VII | 中文界面 | 三个导航入口文本(系统信息 / Demo 联调 / Common 联调)保持简体中文 | ✅ PASS |
| VIII | localStorage 仅辅助 | 不涉及;沿用既有 `storage.ts` | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## Project Structure

### Documentation (this feature)

```text
specs/004-nav-left-sidebar/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/
│   └── ui-layout.md     # Phase 1 输出(布局契约)
└── tasks.md             # Phase 2 输出(/speckit.tasks 生成)
```

### Source Code (repository root)

```text
src/
├── App.vue              # 两栏骨架:.app-shell > .side-nav(垂直 nav)+ .content(router-view)
└── style.css            # .app-shell / .side-nav / .content 样式;移除/替换 .top-nav 吸顶规则

# 不变(复用):router/index.ts(三路由)、views/*、composables/*、services/*、config/*
```

**Structure Decision**: 沿用仓库既有结构。仅改 `App.vue` 骨架与 `style.css` 导航样式;三路由与三视图不动,不新增文件。功能目录已更名为 `specs/004-nav-left-sidebar` 以匹配修正后的范围。

## Complexity Tracking

> 无宪法违例,无需 justification。

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (无) | — | — |

## Phase 0 / Phase 1 产出

详见同目录 `research.md`、`data-model.md`、`contracts/ui-layout.md`、`quickstart.md`。
