# 任务(Tasks): 管理后台导航二级菜单重构

**输入(Input)**: Design documents from `/specs/009-common-subnav-layout/`

**前置条件(Prerequisites)**: plan.md、spec.md、research.md、data-model.md、contracts/

**组织(Organization)**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## 格式(Format): `[ID] [P?] [Story] 描述(Description)`

- **[P]**: 可并行执行 (不同文件，无依赖)
- **[Story]**: 属于哪个用户故事（如 US1、US2、US3）
- 描述中包含具体文件路径

## 路径约定(Path Conventions)

- **项目**: Vue 3 单体前端，`src/`、`tests/` 在仓库根目录

---

## 阶段(Phase) 1: 初始化(Setup)（共享基础设施）

**目的(Purpose)**: 确认开发环境可用，无阻塞性问题

- [X] T001 确认 `npm run dev` 正常启动，`npm run type-check` 通过，`npm run lint` 通过
- [X] T002 确认 greeting 后端运行在 `http://localhost:1323`，`GET /common/changelog` 返回正确数据

---

## 阶段(Phase) 2: 基础设施(Foundational)（阻塞性前置）

**目的(Purpose)**: 类型定义和 API 客户端变更，所有用户故事依赖

**⚠️ 关键**: 此阶段完成前，不得开始任何用户故事

- [X] T003 [P] 在 `src/types/api.ts` 中新增 `ChangelogEntry` 类型 `{ date: string; content: string }`，移除 `EndpointKind = 'welcome'` 及 `EndpointDef.welcomeMessage?` 字段
- [X] T004 [P] 在 `src/config/modules.ts` 中新增 `SubmenuItem` 接口 `{ id, name, endpointId, path }`，扩展 `ModuleDef` 增加 `children: SubmenuItem[]` 字段，重命名模块：`demo`→`test`（名称改为"测试"），`common`→`common`（名称改为"通用信息"），定义子菜单列表
- [X] T005 [P] 在 `src/config/commonEndpoints.ts` 中移除 `common-changelog` 端点定义，仅保留 `common-version` 和 `common-setting`
- [X] T006 [P] 在 `src/config/demoEndpoints.ts` 中移除 `welcome` 端点定义，将文件重命名为 `src/config/testEndpoints.ts`（可通过 `git mv` 操作），更新文件名注释
- [X] T007 [P] 在 `src/services/api.ts` 中新增 `fetchChangelog(): Promise<ChangelogEntry[]>` 函数（调用 `GET /common/changelog` 并 `unwrap`），移除 `scanBackendApis()` 函数
- [X] T008 [P] 在 `src/services/storage.ts` 中移除 `SavedRequest` 接口及 `getSavedRequests()`、`saveRequest()`、`deleteSavedRequest()` 相关函数

**检查点(Checkpoint)**: 类型和 API 基础设施就绪 - 可开始并行实现用户故事

---

## 阶段(Phase) 3: 用户故事(US1) - 所有模块统一二级子菜单展开/折叠 (优先级(Priority): P1) 🎯 MVP

**目标(Goal)**: 左侧导航栏中每个一级模块显示子菜单列表，支持点击展开/折叠，手风琴模式（同时仅展开一项）

**独立测试(Independent Test)**: 打开管理后台，确认导航栏显示「测试」和「通用信息」两个一级菜单，每个下方默认折叠，点击展开子菜单，点击其他模块时自动折叠

**关联需求**: FR-001、FR-002、FR-004、FR-005、FR-006

### 用户故事(US1) 的测试

> 注意：先写测试，确保实现前测试失败

- [X] T009 [P] [US1] 在 `tests/components/AdminSidebar.spec.ts` 中编写 AdminSidebar 子菜单渲染测试（验证一级菜单可点击展开/折叠，子菜单项正确显示）
- [X] T010 [P] [US1] 在 `tests/composables/useSidebar.spec.ts` 中编写 useSidebar composable 测试（验证 expandedModuleId 状态管理、手风琴切换逻辑）

### 用户故事(US1) 的实现

- [X] T011 [US1] 在 `src/composables/useSidebar.ts` 中新增 `expandedModuleId: Ref<string | null>` 状态，新增 `toggleModule(id: string)` 方法（手风琴逻辑：点击同一模块折叠，点击其他模块切换展开），保持现有 `isCollapsed` 逻辑不变
- [X] T012 [US1] 在 `src/router/index.ts` 中重构路由生成：为每个 `ModuleDef.children` 生成嵌套子路由，使用 `<router-view>` 嵌套渲染（父模块路由重定向到第一个子菜单），子路由 `meta` 中存储 `endpointId` 和 `title`
- [X] T013 [US1] 在 `src/components/AdminSidebar.vue` 中重构导航模板：渲染一级菜单为可点击按钮（非 `<router-link>`），点击触发 `toggleModule`，展开时显示 `<ul>` 子菜单列表（子项为 `<router-link>`），绑定 `expandedModuleId` 和当前路由高亮
- [X] T014 [US1] 在 `src/style.css` 中新增子菜单样式：子项缩进、展开/折叠过渡动画（≤ 300ms）、当前选中项高亮、子菜单项 hover 效果
- [X] T015 [US1] 在 `src/components/AdminTopbar.vue` 中更新顶栏面包屑或标题显示新的模块名称（测试、通用信息），如顶栏无模块名展示则跳过

**检查点(Checkpoint)**: 导航栏二级菜单展开/折叠可用，URL 切换正确，手风琴模式正常

---

## 阶段(Phase) 4: 用户故事(US2 + US5) - 调试面板子页面 & 移除扫描接口功能 (优先级(Priority): P1 + P2)

> **说明**: US2（调试面板加载）和 US5（移除扫描接口）操作相同视图文件，合并为同一阶段以减少文件冲突。US5 不需要新增代码，仅做减法。

**目标(Goal)**: 点击子菜单后在右侧显示对应接口的调试面板（预填方法、路径），发送请求正常；所有页面不存在扫描、保存、清除按钮

**独立测试(Independent Test)**: 点击「系统版本」→ 右侧显示调试面板，方法预填 GET，路径 /common/version，点击发送返回数据；确认无扫描/保存/清除按钮

**关联需求**: FR-003、FR-007、FR-008

### 用户故事(US2+US5) 的测试

- [X] T016 [P] [US2] 在 `tests/components/CommonDebugView.spec.ts` 中编写 CommonDebugView 测试（验证子页面模式：预填参数正确、发送请求正常、无扫描/保存/清除按钮）
- [X] T017 [P] [US5] 在 `tests/composables/useApiDebug.spec.ts` 中编写 useApiDebug 测试（验证 scan/saveCurrent/clearEndpoint 方法已移除，savedRequests/scanning 状态已移除）

### 用户故事(US2+US5) 的实现

- [X] T018 [US5] 在 `src/composables/useApiDebug.ts` 中移除以下内容：`scan()` 方法、`saveCurrent()` 方法、`loadSaved()` 方法、`removeSaved()` 方法、`clearEndpoint()` 方法；`savedRequests` / `scanning` / `scanError` / `newEndpointIds` 状态；`welcome` kind 特殊处理逻辑
- [X] T019 [US2] 在 `src/composables/useCommonDebug.ts` 中更新：移除 `scan`、`saveCurrent`、`loadSaved`、`removeSaved`、`clearEndpoint` 的解构导出，适配新的端点列表（仅 version、setting）
- [X] T020 [US2] 在 `src/composables/useDemoDebug.ts` 中更新：移除 `scan` 等解构导出，移除 welcome 默认选中逻辑（`selectEndpoint('welcome')`），文件准备重命名为 `useTestDebug.ts`
- [X] T021 [US2] 在 `src/views/CommonDebugView.vue` 中重构：移除接口列表（`endpoint-list`）、扫描按钮、保存请求区域、清除选择按钮，保留调试面板核心（方法、URL、请求头、请求体、发送按钮、响应区），改为通过路由 `meta.endpointId` 接收当前端点并自动选中
- [X] T022 [US2] 在 `src/views/DemoView.vue` 中重构：移除接口列表、扫描按钮、保存请求区域、清除选择按钮、welcome 默认选中逻辑，改为通过路由 `meta.endpointId` 自动选中端点，文件重命名为 `src/views/TestDebugView.vue`
- [X] T023 [US5] 在 `src/type/demo.ts` 中检查并移除无用的 Demo 相关类型（如 `Filter`、`Echo`、`User`、`Sha256Response` 仅在旧调试面板使用），文件重命名为 `src/types/test.ts`

**检查点(Checkpoint)**: 通用信息模块调试面板正常，扫描/保存/清除功能已移除

---

## 阶段(Phase) 5: 用户故事(US3 + US4) - 测试模块 & 更新日志表格 (优先级(Priority): P1)

**目标(Goal)**: 测试模块子菜单展示「更新日志」，点击后自动加载 changelog 数据并以美化表格呈现

**独立测试(Independent Test)**: 点击「更新日志」→ 页面自动加载 changelog 表格（日期 + 内容两列，斑马条纹，hover 高亮，圆角边框，阴影）

**关联需求**: FR-012、FR-013、SC-009、SC-010

### 用户故事(US3+US4) 的测试

- [X] T024 [P] [US4] 在 `tests/components/ChangelogTable.spec.ts` 中编写 ChangelogTable 组件测试（验证：自动请求 changelog 接口、loading/error/empty 状态、表格行列渲染正确、日期降序排列）
- [X] T025 [P] [US3] 在 `tests/components/TestModuleView.spec.ts` 中编写测试模块整体视图测试（验证：子菜单项「更新日志」链接正确、点击后加载 ChangelogTable、无扫描按钮）

### 用户故事(US3+US4) 的实现

- [X] T026 [P] [US4] 创建 `src/views/ChangelogTable.vue`：`<script setup lang="ts">` 组件，`onMounted` 时调用 `fetchChangelog()`，管理 `loading` / `error` / `data` 三种状态，渲染 `<table>` 显示 `date` 和 `content` 两列，按日期降序排列，空数据时显示"暂无更新记录"
- [X] T027 [P] [US3] 在 `src/config/testEndpoints.ts`（由 T006 demoEndpoints.ts 重命名）中更新：移除 `welcome` 端点，保留其他调试端点（`demo-search`、`demo-echo`、`demo-user`、`demo-sha256`）作为可选扩展
- [X] T028 [US4] 在 `src/style.css` 中新增表格美化样式：斑马条纹（`tr:nth-child(even)` 浅灰背景）、行 hover 高亮（`tr:hover` 浅蓝背景）、圆角边框（`border-radius: 8px`）、轻微阴影（`box-shadow`）、表头固定背景色
- [X] T029 [US3] 在 `src/router/index.ts` 中为测试模块 `children` 中的 `changelog` 子路由指定组件为 `ChangelogTable`（而非调试面板组件），设置 `meta.endpointId = 'common-changelog'`
- [X] T030 [US4] 在 `src/services/api.ts` 中为 `fetchChangelog()` 添加错误处理：网络错误抛出 `ApiError`，调用方 `ChangelogTable` 展示友好提示；空数组正常返回但组件展示"暂无更新记录"
- [X] T031 [US3] 在 `src/views/TestDebugView.vue`（由 T022 DemoView 重命名）中确认：不包含 welcome 逻辑，通过路由 meta 驱动端点选择

**检查点(Checkpoint)**: 测试模块「更新日志」可正常展示 changelog 表格，样式美观，错误和空状态处理正确

---

## 阶段(Phase) 6: 用户故事(US6) - 导航栏一级菜单 hover 视觉增强 (优先级(Priority): P2)

**目标(Goal)**: 鼠标悬停一级菜单时背景色变化明显（约 2.5x 亮度提升）

**独立测试(Independent Test)**: 鼠标悬停在一级菜单上，观察背景色变化是否足够明显

**关联需求**: FR-010、SC-007

### 用户故事(US6) 的实现

- [X] T032 [US6] 在 `src/style.css` 中覆盖 `.sidebar .nav-item > .nav-link:hover` 背景色为 `rgba(255, 255, 255, 0.25)`（原值为 ~0.1），同时覆盖二级子菜单项 hover 样式保持一致，确保折叠状态（`.toggled`）下 hover 效果也同步生效
- [X] T033 [P] [US6] 在 `tests/components/AdminSidebar.spec.ts` 中新增 hover 样式验证测试（通过 computed style 校验 hover 背景色对比度提升）

**检查点(Checkpoint)**: 一级菜单 hover 背景色变化明显可感知

---

## 阶段(Phase) 7: 用户故事(US7) - 浏览器控制台项目调试信息 (优先级(Priority): P3)

**目标(Goal)**: 页面加载后在控制台输出格式化的项目版本和构建信息

**独立测试(Independent Test)**: 打开 DevTools 控制台，刷新页面后看到分组格式的调试信息

**关联需求**: FR-011、SC-008

### 用户故事(US7) 的实现

- [X] T034 [US7] 在 `src/main.ts` 中添加异步加载 `deploy-info.json` 并 `console.group` 格式化输出的逻辑：在 `createApp(App).use(router).mount('#app')` 之后立即执行，try/catch 包裹，加载失败时输出降级信息（仅显示能获取到的内容），不阻塞应用渲染

**检查点(Checkpoint)**: 控制台可见项目名称、版本号、构建时间

---

## 阶段(Phase) 8: 用户故事(US8) - 未来新增模块自动获得二级菜单支持 (优先级(Priority): P3)

**目标(Goal)**: 验证新增模块只需在 `modules.ts` 中追加配置即可自动获得二级菜单

**独立测试(Independent Test)**: 在 `modules.ts` 中暂增一个测试模块配置，确认导航栏自动渲染

**关联需求**: FR-009、SC-004

### 用户故事(US8) 的实现

- [X] T035 [US8] 在 `src/config/modules.ts` 中确认模块注册逻辑：新模块数组项包含 `children` 字段即可驱动导航栏渲染和路由生成，无需修改 `AdminSidebar.vue` 或 `router/index.ts` 的核心逻辑
- [X] T036 [US8] 在 `tests/components/AdminSidebar.spec.ts` 中新增扩展性测试：传入含 `children` 的多个模块配置，验证所有子菜单正确渲染

**检查点(Checkpoint)**: 新增模块只需配置即可自动渲染

---

## 阶段(Phase) 9: 收尾与横切关注点(Polish & Cross-Cutting Concerns)

**目的(Purpose)**: 影响多个用户故事的改进

- [X] T037 全局验证：执行 `npm run type-check` 确保无类型错误，执行 `npm run lint` 确保无 lint 错误
- [X] T038 [P] 在 `tests/` 中更新所有受重构影响的现有测试（如 `DemoView.spec.ts`、`useApiDebug.spec.ts`），使测试通过
- [X] T039 [P] 执行 quickstart.md 全部 8 个验证场景，确认功能完整
- [X] T040 代码清理：移除未使用的 import、移除废弃的注释、确认无死代码
- [X] T041 提交所有变更：按逻辑组分别 commit（类型定义 → 配置 → 组件 → 样式 → 测试），commit message 使用英文

---

## 依赖与执行顺序(Dependencies & Execution Order)

### 阶段依赖(Phase Dependencies)

- **初始化(Setup)（Phase 1）**: 无依赖 - 可立即开始
- **基础设施(Foundational)（Phase 2）**: 依赖 Setup 完成 - **阻塞所有用户故事**
- **US1 (Phase 3)**: 依赖 Foundational - 导航架构基础，US2-US8 都依赖
- **US2+US5 (Phase 4)**: 依赖 US1（需子菜单路由就绪） - 可与 US1 部分重叠
- **US3+US4 (Phase 5)**: 依赖 US1 + US2（需路由和调试面板模式就绪）
- **US6 (Phase 6)**: 依赖 US1（需导航栏结构就绪） - 可独立于 US2-US5 进行
- **US7 (Phase 7)**: 无硬依赖 - 可独立进行
- **US8 (Phase 8)**: 依赖 US1-US5（需完整架构就绪后验证） - 主要是验证/文档
- **收尾(Phase 9)**: 依赖所有目标用户故事完成

### 用户故事依赖(User Story Dependencies)

```
Setup (Phase 1) → Foundational (Phase 2)
                    ├── US1 (Phase 3) ← 核心导航，几乎所有故事依赖
                    │   ├── US2+US5 (Phase 4) ← 调试面板
                    │   │   └── US3+US4 (Phase 5) ← 测试模块 + 表格
                    │   ├── US6 (Phase 6) ← 可并行
                    │   └── US8 (Phase 8) ← 依赖 US1-US5
                    └── US7 (Phase 7) ← 可并行（与 US1 无冲突）
```

### 用户故事内部(Within Each User Story)

- 测试（如包含）必须先写并在实现前失败
- 配置/类型先于组件
- 组件先于样式
- 核心实现先于错误处理

### 并行机会(Parallel Opportunities)

- Phase 2 全部 6 个任务可并行执行（不同文件）
- Phase 3 的 T009 + T010 测试可并行
- Phase 4 的 T016 + T017 测试可并行
- Phase 5 的 T026 + T027 可并行（不同文件）
- US6 (Phase 6) 可与 US2+US5 (Phase 4) 并行（无相同文件）
- US7 (Phase 7) 可与 US6 (Phase 6) 并行（无相同文件）
- Phase 9 的 T038 + T039 可并行

---

## 并行示例(Parallel Example): 基础设施(Phase 2)

```bash
# 同时执行 Phase 2 全部任务（操作不同文件，无依赖冲突）：
Task: "T003 [P] 在 src/types/api.ts 中新增 ChangelogEntry 类型"
Task: "T004 [P] 在 src/config/modules.ts 中新增 SubmenuItem 接口"
Task: "T005 [P] 在 src/config/commonEndpoints.ts 中移除 changelog"
Task: "T006 [P] 在 src/config/demoEndpoints.ts 中移除 welcome"
Task: "T007 [P] 在 src/services/api.ts 中新增 fetchChangelog"
Task: "T008 [P] 在 src/services/storage.ts 中移除 SavedRequest"
```

## 并行示例(Parallel Example): 用户故事(US4) Table

```bash
# Phase 5 中的并行任务：
Task: "T024 [P] [US4] 在 tests/components/ChangelogTable.spec.ts 中编写测试"
Task: "T025 [P] [US3] 在 tests/components/TestModuleView.spec.ts 中编写测试"
Task: "T026 [P] [US4] 创建 src/views/ChangelogTable.vue"
Task: "T027 [P] [US3] 更新 src/config/testEndpoints.ts"
```

---

## 实施策略(Implementation Strategy)

### MVP 优先(MVP First)（US1 + US2 + US5）

1. 完成 Phase 1: 初始化(Setup)
2. 完成 Phase 2: 基础设施(Foundational)（关键 - 阻塞所有故事）
3. 完成 Phase 3: US1（导航子菜单）→ 🎯 **MVP 核心可用**
4. 完成 Phase 4: US2+US5（调试面板 + 移除旧功能）
5. **停止并验证**: 通用信息模块的「系统版本」「系统配置」调试面板正常
6. 如就绪则部署/演示

### 增量交付(Incremental Delivery)

1. Setup + Foundational → 基础就绪
2. + US1 → 导航栏二级菜单可交互（MVP！）
3. + US2+US5 → 调试面板可正常发送请求
4. + US3+US4 → 更新日志表格展示
5. + US6 → hover 视觉增强
6. + US7 → 控制台调试信息
7. + US8 → 扩展性验证
8. + Polish → 全面验证通过

### 并行团队策略(Parallel Team Strategy)

多名开发者时：

1. 团队共同完成 Setup + Foundational
2. Foundational 完成后：
   - 开发者 A：US1 → US2+US5 → US3+US4（核心功能链）
   - 开发者 B：US7（控制台）+ US6（hover） → US8（扩展性验证）

---

## 备注(Notes)

- [P] 任务 = 不同文件，无依赖
- [Story] 标签将任务映射到特定用户故事，便于追踪
- 每个用户故事应可独立完成和测试
- 实现前验证测试失败
- 每个任务或逻辑组完成后提交
- 可在任何检查点暂停以独立验证故事
- commit message 使用英文，UI 文本使用简体中文
