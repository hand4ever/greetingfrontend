# Implementation Plan: Common 系统信息页

**Branch**: `002-common-page` | **Date**: 2026-07-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-common-page/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

扫描 greeting 后端 `common` 路由的 3 个只读 `GET` 接口(`/common/version`、`/common/changelog`、`/common/setting`),参照 demo 前端页面架构(`types → services → composable → view`)实现独立的「系统信息」页面(`/common`):以简体中文展示版本信息、更新日志、系统配置三类内容;任一接口失败时在界面醒目提示并可「重新加载」恢复。同时在本规格内为 `App.vue` 增加共享顶部导航(`Demo 联调` / `系统信息`),使 common 页可被访问。全部 HTTP 经集中式 `api.ts`,错误不静默,并附带组件测试。

后端契约已通过 `handler/common.go` 复核确认:`version` 返回 `{version, build_time, go_version}`;`changelog` 返回 `[{date, content}]`;`setting` 返回 `[{key, value, description}]`,其中 `value` 可能为字符串或数值(如 `server_port`)。这些作为本计划的既定事实,无需再澄清。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, vue-router@4 (已由 001 引入,满足 FR-001 独立路由), axios@1.7 (经集中式 `api.ts`,符合 Principle II)

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;本特性无需 localStorage(系统信息以后端为权威,符合 Principle VIII),不含任何本地持久化写入

**Testing**: Vitest 2 + Vue Test Utils 2(组件测),`npm run test`

**Target Platform**: 桌面浏览器(Chrome/Edge/Firefox 主流版本),无需移动端适配

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 三个接口并发(`Promise.all`);错误/响应返回后立即渲染,感知延迟 < 1s(对应 SC-002);常见桌面分辨率无需横向滚动即可同屏查看三类信息(对应 SC-004)

**Constraints**: `strict: true`;组件不得直接发 HTTP(必须经 `services/`);提交信息与代码注释用英文(Principle V);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 单页 + 共享顶部导航;3 个只读接口;无鉴权(演示用途,见 spec Assumptions)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端 SPA,数据经 greeting 后端 API;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约(集中客户端/可配置基址/错误处理) | 三接口均经集中式 `api.ts`(基址 `VITE_API_BASE_URL`);`code !== 0` 抛 `ApiError` 并上屏 | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;复用既有 vue-router | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);为 CommonView 补组件测 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 仅新增满足 FR 的最小结构;复用 001 的 router,仅为 `/common` 增加一条路由 | ✅ PASS |
| VII | 中文界面 | CommonView 与导航所有可见文本为简体中文 | ✅ PASS |
| VIII | localStorage 仅辅助 | 本特性不写 localStorage,系统信息以后端为权威来源 | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## Project Structure

### Documentation (this feature)

```text
specs/002-common-page/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/           # Phase 1 输出
│   ├── api-contract.md
│   └── ui-contract.md
└── tasks.md             # Phase 2 输出(/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── types/
│   └── common.ts          # VersionInfo / ChangelogEntry / SettingItem 领域类型
├── services/
│   ├── api.ts             # 集中式 axios 客户端(沿用)
│   └── common.ts          # getVersion / getChangelog / getSettings
├── composables/
│   └── useCommon.ts       # 状态:并发拉取三接口、loading/error、reload
├── router/
│   └── index.ts           # 注册 /common 路由(满足 FR-001)
├── views/
│   └── CommonView.vue     # 版本卡片 + 更新日志列表 + 配置表格 + 错误/重载
├── App.vue                 # 新增共享顶部导航(Demo 联调 / 系统信息)
└── style.css              # 导航 + common 视图样式

tests/unit/
└── CommonView.spec.ts     # 渲染 / 错误 / 重载组件测
```

**Structure Decision**: 在现有 `src/` 上扩展,复用 `api.ts`、`types/`、`router/`、`composables/` 分层;新增 common 专属的 `types/common.ts`、`services/common.ts`、`composables/useCommon.ts`、`views/CommonView.vue`,与 demo 的对应文件并列(澄清 Q1-B),保持统一架构。共享顶部导航改动落入 `App.vue`(澄清 Q2-A),使 common 页可达。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*无违例。vue-router 已由 001 引入并复用,本特性仅在其上增加一条 `/common` 路由,无额外复杂度。*
