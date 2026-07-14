# Implementation Plan: Demo 接口联调页面

**Branch**: `001-demo-api-console` | **Date**: 2026-07-14 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-demo-api-console/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## Summary

将现有固定的 `DemoView`(仅展示 4 个写死端点结果的卡片页,英文界面)重构为一个**接口联调控制台**:左侧编辑/选择请求(方法、URL、请求头、请求体),右侧展示响应(状态码、耗时、响应头、响应体),错误(网络/HTTP/业务错误)直接在右侧醒目展示。提供一份前端预置、可编辑/新增的默认 demo 端点集合(`/demo/search`、`/demo/err/debug/:str`、`/demo/user/phone`、`/demo/sha256`),并支持手动构造任意请求。用户可将请求保存到浏览器 localStorage 以便复用。全部界面文本为简体中文,风格简洁清新。

现有代码已揭示真实端点与后端信封格式(`ApiEnvelope`:`code/message/data/trace_id/cost/extra`,后端恒返回 HTTP 200,业务错误以 `code != 0` 表示),这些作为本计划的既定事实,无需再澄清。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, axios@1.7, vue-router@4 (新增,满足 FR-001 独立路由;属 Vue/Vite 生态,符合宪法 Principle III)

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;localStorage 仅作辅助,存"已保存请求"与界面偏好(集中式 `storage.ts`,命名空间 `greeting.`,带 schema 版本),符合 Principle VIII

**Testing**: Vitest 2 + Vue Test Utils 2(单测/组件测),`npm run test`

**Target Platform**: 桌面浏览器(Chrome/Edge/Firefox 主流版本),无需移动端适配

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 请求超时 10s(沿用 `api.ts` 既有配置);错误/响应在返回后立即渲染,感知延迟 < 1s(对应 SC-002);常见桌面分辨率无需横向滚动即可同屏查看左请求/右响应(对应 SC-004)

**Constraints**: `strict: true`;组件不得直接发 HTTP(必须经 `services/`);提交信息与代码注释用英文(Principle V);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 单页;默认端点 4 个 + 手动任意请求;无鉴权(演示用途,见 spec Assumptions)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端 SPA,所有数据经 greeting 后端 API;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约(集中客户端/可配置基址/错误处理) | 沿用集中式 `api.ts`(基址 `VITE_API_BASE_URL`);新增通用执行器仍在 `services/`;错误必上抛到 UI | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;新增 vue-router 属允许生态 | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);为执行器/存储/视图补单测与组件测 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 仅新增满足 FR 的最小结构;router 仅为满足 FR-001 独立路由(见 Complexity Tracking) | ✅ PASS |
| VII | 中文界面 | DemoView 所有可见文本改为简体中文 | ✅ PASS |
| VIII | localStorage 仅辅助 | `storage.ts` 集中、命名空间、版本化;不作为后端数据来源 | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## Project Structure

### Documentation (this feature)

```text
specs/001-demo-api-console/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
├── contracts/           # Phase 1 输出
│   ├── demo-api-contract.md
│   └── ui-contract.md
└── tasks.md             # Phase 2 输出(/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── config/
│   └── demoEndpoints.ts        # 预置默认 demo 端点(可编辑/新增),含中文描述
├── services/
│   ├── api.ts                  # 集中式 axios 客户端(保留);新增通用请求执行器 sendRequest()
│   └── storage.ts              # localStorage 集中式辅助存储(已保存请求/偏好)
├── composables/
│   └── useDemoDebug.ts         # 联调控制台状态:端点列表/请求编辑/发送/结果/错误
├── router/
│   └── index.ts                # 新增:最小 vue-router,/demo 路由(满足 FR-001)
├── views/
│   └── DemoView.vue            # 重写:左请求/右响应,中文,简洁清新
├── types/
│   ├── api.ts                  # ApiEnvelope、ApiResult、ApiError(沿用并扩展)
│   └── demo.ts                 # 端点/请求/响应等领域类型(沿用)
├── App.vue                     # 挂载 router-view(替代直接渲染 DemoView)
├── main.ts                     # 注册 router
└── style.css                   # 简洁清新样式变量(左/右分栏、错误醒目)

tests/unit/
├── DemoView.spec.ts            # 重写:左/右分栏、错误在右、中文文案
├── request.service.spec.ts     # 新增:sendRequest 正常/网络错误/HTTP 错误/业务错误归一化
└── storage.service.spec.ts     # 新增:存储读写、命名空间、版本迁移
```

**Structure Decision**: 在现有 `src/` 上扩展,不新建顶层目录(除新增 `config/`、`router/`)。复用既有 `api.ts`、`types/`,将旧的固定 `useDemo` + `demo.ts` 特定端点函数,演进为通用 `sendRequest` 执行器 + 可配置端点目录 `demoEndpoints.ts`,以同时满足"预置列表"与"手动任意请求"(FR-003、FR-007、FR-008)。旧的 `demo.ts` 特定函数可保留为可选的类型化便捷方法,但联调控制台走通用执行器。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 引入 vue-router 仅为一个页面 | FR-001 明确要求"独立路由",且宪法 Principle III 将 Vue Router 列为预期支撑库,为未来多页预留 | 不引入 router、仅单页直接渲染更简单,但无法满足 FR-001 字面"独立路由"要求;取舍已在 Constitution Check VI 记录 |

*其余结构均为满足 FR 的最小必要项,无额外复杂度。*
