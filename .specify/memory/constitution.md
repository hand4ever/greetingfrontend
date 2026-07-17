<!--
## 同步影响报告(Sync Impact Report)

- 版本变更:1.2.0 → 1.3.0(MINOR:新增原则 IX 中文交互约束;语义保持不变,仅扩展交互/文档语言要求)
- 新增的原则:
  - 核心原则 IX. 中文优先的交互(Chinese-First Interaction)(NON-NEGOTIABLE):面向用户的思考、分析、回答、错误提示、状态报告、规格文档叙述与标题均使用简体中文;不覆盖原则 IV 的英文代码产物要求(注释/commit message/导出类型仍用英文)
- 修改的原则:无
- 移除的原则:无
- 模板要求更新:无(通用模板,与原则 IX 无冲突)
- 后续 TODO:无
-->

# Greeting 前端项目宪法(Constitution)

## 核心原则(Core Principles)

### I. 纯前端范围(Frontend-Only Scope)(NON-NEGOTIABLE)

本仓库是独立后端 API 服务 **greeting**(运行于 1323 端口)的展示层。它**不得**包含后端/业务逻辑、数据库访问或服务端持久化。所有应用数据**必须**仅通过该后端的 HTTP API 获取与提交。(本地仅浏览器状态,如缓存与偏好设置,允许使用——见原则 VIII。)

### II. 后端 API 契约(Backend API Contract)(NON-NEGOTIABLE)

- 应用**只能**通过 **greeting** 后端已文档化的 HTTP API 与之通信。
- 默认 API 基址为 `http://localhost:1323`(开发环境)。
- API 基址**必须**可通过环境变量(`VITE_API_BASE_URL`)配置,未设置时默认 `http://localhost:1323`。
- 所有 API 访问**必须**集中在单一 API 客户端/服务模块(如 `src/services/api.ts`);Vue 组件**不得**直接使用 `fetch`/axios 发起 HTTP 请求。
- 每条请求路径**必须**包含错误处理并将失败反馈到 UI;禁止静默失败。

### III. Vue 3 + TypeScript + Vite 技术栈(Vue 3 + TypeScript + Vite Stack)(NON-NEGOTIABLE)

- 前端**必须**使用 Vue 3(`<script setup>` SFC)、TypeScript 与 Vite 构建。
- TypeScript**必须**以 `strict: true` 配置。
- 支撑库(Pinia、Vue Router、axios 等)**可以**引入,但**必须**保持在 Vue/Vite 生态之内。

### IV. 类型安全与测试(Type Safety and Testing)

- 所有新代码**必须**静态类型化;禁止 `any`,除非有明确理由并加注释说明。
- 新功能**应**配套单元/组件测试(Vitest + Vue Test Utils)。当功能规格要求测试时,**必须**先写测试,且**必须在**实现开始前失败。

### V. 提交信息与代码注释使用英文(English for Commit Messages and Code Comments)(NON-NEGOTIABLE)

- 所有 git 提交信息与代码内注释**必须**使用英文。
- 本规则独立于原则 VII:面向用户的 UI 文案使用中文,但面向开发者的文本(提交信息、注释)仍使用英文。

### VI. 极简(YAGNI / Simplicity)

- 从简开始,避免过度抽象。任何新增复杂度**必须**在计划的「复杂度追踪」一节中论证;无正当理由的复杂度**必须**在评审中被否决。

### VII. 中文优先的用户界面(Chinese-First User Interface)(NON-NEGOTIABLE)

- 所有面向用户的 UI 文本——标签、按钮、菜单、通知以及展示给用户的错误提示——**必须**使用简体中文。
- 后端定义的字符串(API 字段名、错误码、枚举值)**必须**保持 greeting 后端契约原样,仅在展示时翻译为中文。
- 本要求不放松原则 V:提交信息与代码注释仍为英文。

### VIII. 本地优先的辅助存储(Local-First Auxiliary Storage)(localStorage)

- greeting 后端是应用数据的权威来源;前端**必须**以后端响应为准。
- localStorage **仅可**用于辅助性本地状态:UI 偏好(主题/语言)、临时表单草稿、客户端缓存,以及鉴权/会话令牌。
- localStorage **不得**作为后端拥有数据的唯一真相来源;发生冲突时,重新拉取后以后端值为准。
- 对 localStorage 的访问**必须**集中在单一存储辅助/服务模块;组件**不得**直接读写 localStorage。
- 存储值**必须**带命名空间(如 `greeting.`)并做 schema 版本管理,以便安全迁移。

### IX. 中文优先的交互(Chinese-First Interaction)(NON-NEGOTIABLE)

所有面向用户的思考、分析与回答**必须**使用简体中文:

- AI 助手的内部推理、需求/计划分析,以及与用户的交互说明**必须**使用简体中文。
- 错误提示、解释说明、状态报告、验证结论均使用中文。
- 规格文档(spec/plan/tasks 等)的叙述与标题使用中文(遵循模板规范)。
- 本原则仅约束交互与文档语言,**不覆盖**原则 V 的英文代码产物要求:代码注释、commit message、导出函数/类型注释仍**必须**使用英文。

**设计理由(Rationale)**: 中文为团队主要沟通语言,确保开发者无需切换语境即可理解分析、决策与状态;代码产物仍保持英文以契合国际化与模板可复制性(原则 III / V)。

## 约束(Constraints)

- 本仓库不得包含后端或服务端代码。
- CORS 与 API 可用性由 greeting 后端负责;前端**必须**假定 API 在配置的基址下可达。
- localStorage 仅作辅助(见原则 VIII);**不得**成为后端拥有数据的系统真相来源。
- **不得**提交任何密钥。本地覆盖使用 `.env` / `.env.local`(已被 git 忽略);仅非敏感默认值可置于 `.env.example`。

## 开发工作流(Development Workflow)

- 功能遵循规格驱动的流程:
  `/speckit.specify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.implement`。
- 开发服务器:`npm run dev`(Vite;指向 1323 端口的 greeting 后端)。
- 类型检查:`npm run type-check`(vue-tsc);代码检查:`npm run lint`。
- 构建:`npm run build`。
- 每完成一个任务或一组逻辑变更即提交一次。

## 治理(Governance)

- 本宪法凌驾于本仓库所有其他临时实践之上。
- 修订需要文档化变更、语义化版本号递增,以及一份同步影响报告。
- 所有 PR/评审**必须**校验对这些原则的符合性;无法论证的复杂度**必须**被否决。

**版本(Version)**: 1.3.0 | **批准日期(Ratified)**: 2026-07-14 | **最后修订(Last Amended)**: 2026-07-17
