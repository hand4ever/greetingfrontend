# 实施计划(Implementation Plan): 管理后台导航二级菜单重构

**分支(Branch)**: `009-common-subnav-layout` | **日期(Date)**: 2026-07-18 | **规格(Spec)**: [spec.md](./spec.md)

**输入(Input)**: Feature specification from `/specs/009-common-subnav-layout/spec.md`

## 概述(Summary)

将管理后台从"平铺导航 + 页面内接口选择"模式重构为"统一二级菜单"模式。核心变更包括：

1. **导航架构升级**：左侧导航栏增加二级子菜单展开/折叠，手风琴模式（同时仅展开一项）
2. **模块重命名**：Demo 联调 → 测试，Common 联调 → 通用信息
3. **接口子菜单化**：通用信息模块展示「系统版本」「系统配置」两项调试面板；测试模块展示「更新日志」数据表格
4. **欢迎页改造**：原静态欢迎语替换为自动请求 `GET /common/changelog` 并以美化表格展示 `{ date, content }` 数组
5. **功能精简**：移除扫描接口、保存请求、手动构造请求按钮，全部由配置文件驱动
6. **视觉增强**：一级菜单 hover 背景色明显加深；表格包含斑马条纹、hover 高亮、圆角边框、阴影
7. **调试信息**：控制台输出项目名称、版本号、构建时间

## 技术上下文(Technical Context)

**语言/版本(Language/Version)**: TypeScript 5.7.3 (strict: true)

**主要依赖(Primary Dependencies)**: Vue 3.5.13 (`<script setup>` SFC), Vue Router 4.6.4, Vite 6.0.7, axios 1.7.9, sb-admin-2 CSS 模板

**存储(Storage)**: 无新增持久化；localStorage 仅保留 UI 偏好（移除保存请求功能及其数据）

**测试框架(Testing)**: Vitest 2.1.8 + Vue Test Utils 2.4.6 + jsdom 25.0.1

**目标平台(Target Platform)**: 现代浏览器（Chrome/Edge/Firefox/Safari 最新两个大版本）

**项目类型(Project Type)**: Web 前端 SPA（Vue 3 管理后台）

**性能目标(Performance Goals)**:
- 子菜单展开/折叠动画 ≤ 300ms
- 调试面板切换 ≤ 1s
- changelog 表格加载 ≤ 2s
- 100 条 changelog 数据内渲染流畅（≥ 30fps）

**约束(Constraints)**:
- 只能是前端代码，不得包含后端/数据库逻辑
- 所有 API 访问必须通过 `src/services/api.ts` 集中式客户端
- API 基址通过 `VITE_API_BASE_URL` 环境变量配置，默认 `http://localhost:1323`
- 禁止使用 `any` 类型
- UI 文本必须使用简体中文
- commit message 和代码注释必须使用英文

**规模/范围(Scale/Scope)**: 2 个一级模块（通用信息、测试），3 个子页面（系统版本、系统配置、更新日志），约 8 个预设端点

## 宪法检查(Constitution Check)

*门禁(GATE): Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 状态 | 说明 |
|------|------|------|
| I. 纯前端范围 | ✅ PASS | 所有功能均为前端展示层，API 数据来自 greeting 后端 |
| II. 后端 API 契约 | ✅ PASS | 所有请求通过 `src/services/api.ts` 集中式客户端，基址可配置 |
| III. Vue 3 + TS + Vite | ✅ PASS | 使用 Vue 3 `<script setup>` SFC + TypeScript strict + Vite |
| IV. 类型安全与测试 | ✅ PASS | 需新增类型定义（ChangelogEntry），需编写组件测试 |
| V. 英文提交与注释 | ✅ PASS | 将在实现阶段遵守 |
| VI. 极简(YAGNI) | ✅ PASS | 复用现有 `useApiDebug`、`modules.ts` 注册表，不引入新抽象层 |
| VII. 中文 UI | ✅ PASS | 所有菜单、按钮、提示使用简体中文 |
| VIII. localStorage | ✅ PASS | 仅移除保存请求的 localStorage 数据，不新增存储需求 |
| IX. 中文交互 | ✅ PASS | 规格/计划文档使用中文，实施阶段说明使用中文 |

**门禁结论**: 全部通过，无违规项，可进入 Phase 0。

## 项目结构(Project Structure)

### 文档(Documentation)（本特性）

```text
specs/009-common-subnav-layout/
├── spec.md              # 功能规格说明
├── plan.md              # 本文件（实施计划）
├── research.md          # Phase 0 输出（技术研究）
├── data-model.md        # Phase 1 输出（数据模型）
├── quickstart.md        # Phase 1 输出（快速验证指南）
├── contracts/           # Phase 1 输出（接口契约）
└── tasks.md             # Phase 2 输出（任务清单，由 /speckit.tasks 生成）
```

### 源代码(Source Code)（仓库根目录）

```text
src/
├── main.ts                        # 入口文件（修改：控制台调试信息输出）
├── App.vue                        # 根组件（修改：布局结构调整）
├── style.css                      # 全局样式（新增：表格美化、hover 增强）
├── components/
│   ├── AdminSidebar.vue           # 侧边栏（修改：二级菜单展开/折叠、hover 增强）
│   └── AdminTopbar.vue            # 顶栏（修改：模块名更新）
├── composables/
│   ├── useApiDebug.ts             # 调试面板逻辑（修改：移除 welcome/scan/save/clear 逻辑）
│   ├── useCommonDebug.ts          # Common 调试控制器（修改：适配新子页面）
│   ├── useDemoDebug.ts            # Demo 调试控制器（修改：改为测试模块）
│   └── useSidebar.ts             # 侧边栏折叠（修改：新增子菜单状态管理）
├── config/
│   ├── modules.ts                 # 模块注册表（修改：重命名、增加子菜单字段、移除 endOfDay 逻辑）
│   ├── commonEndpoints.ts         # Common 端点（修改：移除 changelog，仅保留 version、setting）
│   └── demoEndpoints.ts           # Demo 端点（修改：重命名为 test，welcome 改为 changelog）
├── router/
│   └── index.ts                   # 路由（修改：子页面路由生成）
├── services/
│   ├── api.ts                     # API 客户端（新增：fetchChangelog 函数）
│   └── storage.ts                 # 存储工具（修改：移除保存请求相关字段）
├── types/
│   ├── api.ts                     # 类型定义（修改：新增 ChangelogEntry，移除 welcome 相关）
│   └── demo.ts                    # Demo 类型（修改：重命名为 test.ts）
└── views/
    ├── CommonDebugView.vue        # Common 调试页（修改：适配子页面模式）
    ├── DemoView.vue               # Demo 页（重构：改为测试模块页，包含更新日志表格）
    └── ChangelogTable.vue         # 新增：更新日志表格组件

tests/
└── ...                            # 对应新增/修改的测试文件
```

**结构决策(Structure Decision)**: 选择 Option 1（Single project），因为本仓库已是纯前端单项目。核心改动集中在配置层（modules.ts/endpoints）和视图层，composable 层只做减法（移除废弃功能）。

## 复杂度追踪(Complexity Tracking)

> 无违规项，无需填写。
