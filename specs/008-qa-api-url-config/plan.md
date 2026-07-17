# 实施计划(Implementation Plan): QA 部署时配置后端 API 基址

**分支(Branch)**: `008-qa-api-url-config` | **日期(Date)**: 2026-07-17 | **规格(Spec)**: [spec.md](./spec.md)

**输入(Input)**: Feature specification from `specs/008-qa-api-url-config/spec.md`

## 概述(Summary)

当前 `src/services/api.ts` 已支持通过 `VITE_API_BASE_URL` 环境变量配置 API 基址（默认 `http://localhost:1323`），但 `make deployqa` 未在构建时注入 QA 后端地址，导致 QA 部署后 API 请求仍发往 `localhost:1323`。

本方案仅需修改 Makefile 的 `build` 目标：构建时注入 `VITE_API_BASE_URL=http://111.229.4.203:1323`，并在 `deploy-info.json` 中附加 `apiBaseUrl` 字段。不新增文件、不修改任何 TypeScript/Vue 源码。

## 技术上下文(Technical Context)

**语言/版本(Language/Version)**: TypeScript 5.x (strict mode)

**主要依赖(Primary Dependencies)**: Vue 3 + Vite 6.x（构建时环境变量注入：`import.meta.env.VITE_API_BASE_URL`）

**存储(Storage)**: N/A（无持久化需求）

**测试框架(Testing)**: Vitest + Vue Test Utils

**目标平台(Target Platform)**: 浏览器（通过 nginx 托管静态文件）

**项目类型(Project Type)**: web frontend（单仓库前端项目）

**性能目标(Performance Goals)**: N/A（纯构建时配置，无运行时开销）

**约束(Constraints)**:
- 不得新增文件 —— 仅修改 `Makefile`
- 不得修改任何 `.ts` / `.vue` 源码（现有 `VITE_API_BASE_URL` 读取逻辑已正确）
- 本地 `npm run dev` 行为不受影响（FR-002/FR-003）

**规模/范围(Scale/Scope)**: 单文件修改（`Makefile`），新增 1 个环境变量传递 + 1 个 JSON 字段

## 宪法检查(Constitution Check)

*门禁(GATE): Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 检查项 | 状态 |
|------|--------|------|
| I. 纯前端范围 | 不引入后端/DB/服务端逻辑 | ✅ 仅修改 Makefile |
| II. API 基址可配置 | `VITE_API_BASE_URL` 环境变量注入 | ✅ 本功能即增强此能力 |
| III. Vue 3 + TS + Vite | 不引入新框架/构建工具 | ✅ 仅使用现有 Vite env 机制 |
| IV. 类型安全 | 不新增 TypeScript 代码 | ✅ 无新增 |
| V. 英文注释/commit | commit message 英文 | ✅ 遵守 |
| VI. YAGNI | 最小变更，无过度抽象 | ✅ 仅修改 Makefile |
| VII. 中文 UI | 不涉及 UI 变更 | ✅ N/A |
| VIII. localStorage 辅助 | 不涉及存储 | ✅ N/A |
| IX. 中文交互 | 规格/计划中文 | ✅ 遵守 |

**无违规项。**

## 项目结构(Project Structure)

### 文档(Documentation)（本特性）

```text
specs/008-qa-api-url-config/
├── plan.md              # 本文件
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── quickstart.md        # Phase 1 输出
└── tasks.md             # Phase 2 输出 (/speckit.tasks)
```

### 源代码(Source Code)（变更范围）

```text
Makefile                 # 修改：build 目标注入 VITE_API_BASE_URL
                         # 修改：deployqa 目标的 deploy-info.json 附加 apiBaseUrl
```

**结构决策(Structure Decision)**: 不新增任何文件。现有 `src/services/api.ts` 已正确读取 `VITE_API_BASE_URL`，本功能仅补齐部署侧（Makefile）的环境变量传递。

## 复杂度追踪(Complexity Tracking)

> 无违规，无需记录。
