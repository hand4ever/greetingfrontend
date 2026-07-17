# Implementation Plan: 后端接口扫描与新增接口调试

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/005-api-scan-debug/spec.md`

## Summary

在现有两个联调页面（Demo 联调、Common 联调）的通用控制器 `useApiDebug` 上扩展「扫描接口」能力：点击「扫描接口」按钮，解析仓库内的 `api.http` 文件（记录后端全部接口，REST Client / IntelliJ HTTP 格式，构建期以 `?raw` 导入），提取其中的请求块（方法 + 路径），与当前页面的预置端点列表比对，自动识别 `api.http` 有而预置列表没有的**新增接口**，在接口列表中以「新」标记高亮展示。点击新增接口与点击预置接口行为一致（自动填充请求编辑区并可立即联调）。扫描失败（文件缺失/解析异常/内容为空）以中文提示降级，不影响原有调试能力。

复用既有 `sendRequest` 执行器与 `EndpointDef` 模型，不引入新抽象层或状态库；解析收敛到一个纯函数 `parseApiHttp(content)`，配合构建期 `?raw` 导入的 `api.http`，不依赖任何后端扫描端点（符合澄清 C1）。

## Technical Context

**Language/Version**: TypeScript 5.7 (strict) + Vue 3.5 (`<script setup>` SFC), Vite 6

**Primary Dependencies**: vue@3.5, vue-router@4, axios@1.7（均属既有生态，无新增依赖）

**Storage**: 后端(greeting,默认 `http://localhost:1323`)为系统来源;扫描结果不缓存(每次点击实时请求);localStorage 仅作辅助,本特性不新增存储需求

**Testing**: Vitest 2 + Vue Test Utils 2（单测/组件测）,`npm run test`

**Target Platform**: 桌面浏览器(Chrome/Edge/Firefox 主流版本)

**Project Type**: 纯前端 SPA(无后端代码,符合 Principle I)

**Performance Goals**: 沿用 `api.ts` 的 10s 超时;扫描结果在返回后立即合并展示(对应 SC-002「5 秒内返回」);新增标记在扫描完成后立即可见(对应 SC-003)

**Constraints**: `strict: true`;组件不得直接发 HTTP(必须经 `services/`);提交信息与代码注释用英文(Principle V);UI 文本简体中文(Principle VII);不得引入后端/服务端代码(Principle I)

**Scale/Scope**: 两个既有视图(DemoView / CommonDebugView)各增扫描按钮 + 新接口标记;通用控制器 `useApiDebug` 新增 `scan()` / `scanning` / `scanError` / `newEndpointIds`;新增类型 `BackendEndpoint` 与服务 `scanBackendApis()`。

## Constitution Check

| # | 宪法原则 | 本计划符合性 | 结果 |
|---|----------|--------------|------|
| I | 纯前端,无后端逻辑 | 仅前端 SPA;扫描与联调均经 greeting 后端 API;无 DB/服务端代码 | ✅ PASS |
| II | 后端 API 契约(集中客户端/可配置基址/错误处理) | 扫描改为构建期 `?raw` 导入并解析 `api.http`,属本地模块导入而非对后端的 HTTP 访问;联调请求仍统一经 `sendRequest`(基址 `VITE_API_BASE_URL`),符合集中客户端约束 | ✅ PASS |
| III | Vue3+TS+Vite(strict) | Vue 3.5 + TS strict + Vite 6;无新增生态依赖 | ✅ PASS |
| IV | 类型安全与测试 | 全程静态类型(禁 `any`);补扫描服务单测 + 两视图扫描组件测 | ✅ PASS |
| V | 提交/注释用英文 | 代码注释与提交信息英文;UI 中文由 Principle VII 规定 | ✅ PASS |
| VI | 简洁(YAGNI) | 复用通用控制器,仅做最小扩展 + 一个服务函数 + 一个类型;不新增抽象层 | ✅ PASS |
| VII | 中文界面 | 新增「扫描接口」按钮、扫描失败提示、「新」标记均为简体中文 | ✅ PASS |
| VIII | localStorage 仅辅助 | 本特性不新增 localStorage 使用;沿用既有存储不影响 | ✅ PASS |

**结论**: 全部门禁通过,无未 justification 的违例。

## `api.http` 解析方案（澄清 C1）

扫描来源为仓库内的 `src/assets/api.http`（REST Client / IntelliJ HTTP Client 格式），构建期以 Vite `?raw` 导入为字符串：

```ts
import apiHttpRaw from '@/assets/api.http?raw'
```

纯函数 `parseApiHttp(content: string): BackendEndpoint[]` 负责解析，规则：

- 以 `### 名称` 分隔每个请求块；`###` 后的文本作为该接口的 `name`（缺省时回退到 `path`）。
- 在请求块内匹配首行请求：`^(GET|POST|PUT|DELETE)\s+(\S+)`，提取 `method` 与原始 URL。
- 剥离 URL 中的基址或变量，仅保留路径：
  - `http://localhost:1323/demo/search` → `/demo/search`；
  - `{{baseUrl}}/demo/search` → `/demo/search`；
  - 已为相对路径（如 `/demo/search`）则保持原样。
- 跳过异常块：方法不在 `HttpMethod` 内、URL 无法解析出路径、或以 `//`/`#`（非 `###`）开头的注释行。
- `description` 缺省时由前端用「扫描发现的接口」兜底（与既有 `toEndpointDef` 逻辑一致）。

解析结果为 `BackendEndpoint[]`，比对键为 `${method} ${path}`；`api.http` 有而预置列表无者标记为「新」。示例 `api.http` 中 `POST /demo/user` 与 `POST /common/feedback` 不在预置列表内，将作为两页的「新增接口」被识别。

> 注：本方案不依赖后端提供扫描端点；若后续后端新增 `GET /common/apis`，可另行评估是否叠加，但本特性当前范围仅基于 `api.http`。

## Project Structure

### Documentation (this feature)

```text
specs/005-api-scan-debug/
├── plan.md              # 本文件
├── spec.md              # 规格(已存在)
├── checklists/          # 质量清单(已存在)
└── tasks.md             # 任务列表(本命令生成)
```

### Source Code (repository root)

```text
src/
├── assets/api.http            # 扫描来源:后端接口清单(REST Client / IntelliJ HTTP 格式)
├── types/api.ts              # BackendEndpoint 类型(保留,现源自 api.http 解析)
├── services/apiScan.ts        # 新增 parseApiHttp(content): 纯函数解析 api.http
├── composables/useApiDebug.ts # 新增 scan/scanning/scanError/newEndpointIds 状态与方法(改为解析 api.http)
├── views/DemoView.vue        # 新增「扫描接口」按钮、扫描错误提示、新接口标记
├── views/CommonDebugView.vue # 同上(复用相同控制器)
└── style.css                 # 新增「新」标记与扫描错误样式
```

### Tests

```text
tests/unit/
├── apiScan.service.spec.ts    # 新增:parseApiHttp 正常/异常/基址剥离单测
├── DemoView.spec.ts           # 扩展:扫描成功标记新接口 / 扫描失败提示
└── CommonDebugView.spec.ts    # 扩展:扫描成功标记新接口 / 扫描失败提示
```

## Complexity Tracking

*无宪法违例,无需 justification。*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (无) | — | — |

## Design Artifacts (Phase 0 / Phase 1)

本计划的设计产物（由 `/speckit.plan` 生成，澄清 C1 后对齐 `api.http` 方案）：

- `research.md` — 解析加载机制、解析文法、基址剥离、测试策略等决策（R1–R5）。
- `data-model.md` — `BackendEndpoint` / `EndpointDef` / `ScanResult` 实体、校验规则与状态机。
- `contracts/api-http-format.md` — `api.http` 解析器输入契约（REST Client 子集文法）。
- `contracts/ui-contract.md` — 扫描 UI 的中文界面契约（按钮/标记/错误文案）。
- `quickstart.md` — 端到端验证场景（单元/组件/手动）与质量门。

**Post-Design Constitution Check**: 与上文门禁一致,无新增违例 —— 扫描为构建期 `?raw` 导入 + 纯函数解析,不发起对后端的 HTTP（Principle II 仅约束后端 API 访问）;纯前端无后端逻辑（Principle I）;`?raw` 导入确定性可测（Principle IV）;UI 文案中文（Principle VII）;解析收敛于单一服务函数（Principle VI, YAGNI）。
