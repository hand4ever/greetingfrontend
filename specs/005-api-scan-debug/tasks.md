---
description: "Task list for 后端接口扫描与新增接口调试 (005-api-scan-debug)"
---

# Tasks: 后端接口扫描与新增接口调试

**Input**: Design documents from `/specs/005-api-scan-debug/` (plan.md, spec.md)

**Prerequisites**: plan.md (required), spec.md (required)

**Tests**: 本特性新增 `api.http` 解析服务(纯函数 `parseApiHttp`),需补单测(解析层)与组件测(两视图扫描交互),保障 `npm run test` 质量门。

**Organization**: 任务按用户故事组织(US1 扫描发现 / US2 联调新增 / US3 失败降级),均为同一特性的不同切面,可顺序实现。

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: 可并行(不同文件,无未完成依赖)
- **[Story]**: 用户故事标签 [US1]–[US3]
- 路径使用项目相对路径

## Path Conventions

- 源码:`src/`(已有 `@/` 别名);服务:`src/services/`;组合式:`src/composables/`;视图:`src/views/`;类型:`src/types/`
- 测试:`tests/unit/`

---

## Phase 1: Foundational (Types & Service)

**Purpose**: 扫描的数据契约与服务函数,所有用户故事依赖

- [X] T001 [P] 在 `src/types/api.ts` 新增 `BackendEndpoint` 接口(method / path / description? / name?),供扫描结果使用
- [X] T002 [P] 在 `src/services/api.ts` 新增 `scanBackendApis(): Promise<BackendEndpoint[]>`,调用 `apiClient.get('/common/apis')` 经 `unwrap` 返回;依赖 T001

**Checkpoint**: 类型与服务函数就位 → 可开始组合式与视图

---

## Phase 1.5: Rework per Clarification C1 (api.http 解析,替代后端 /common/apis)

**Purpose**: 澄清 C1 将扫描来源由「后端 `GET /common/apis`」改为「仓库内 `api.http`(构建期 `?raw` 导入 + 纯函数解析)」。下列任务替换原 T002 的 `scanBackendApis`,并相应调整 `scan()` 与测试,移除对后端扫描端点的依赖。

- [ ] T002b [P] 新增 `src/assets/api.http`:以 REST Client / IntelliJ HTTP 格式记录后端全部接口(`### 名称` 分隔,`METHOD URL` 请求行,剥离基址/变量);并新增 `src/services/apiScan.ts` 的纯函数 `parseApiHttp(content): BackendEndpoint[]`(基址/变量剥离、跳过注释与异常块)。依赖 T001
- [ ] T003b [US1] 修改 `src/composables/useApiDebug.ts` 的 `scan()`:改为导入 `api.http` 原始内容并 `parseApiHttp()` 解析(不再调用 `scanBackendApis()`);比对/合并/标记「新」逻辑保持不变。依赖 T002b
- [ ] T005b [US1] 重写 `tests/unit/request.service.spec.ts` 相关测试为 `apiScan.service.spec.ts`(或并入):覆盖 `parseApiHttp` 正常解析、基址剥离、`### 名称` 提取、异常块跳过、空内容。依赖 T002b
- [ ] T006b [US1] `tests/unit/DemoView.spec.ts` / `T007b` `CommonDebugView.spec.ts`:扫描测试改为 mock `parseApiHttp`(或提供 `api.http` 内容),验证「新」标记与失败提示。依赖 T003b
- [ ] T010b [US3] 更新 `scan()` 的 catch 分支错误文案为「接口清单解析失败,请确认 api.http 文件」(替代原「请确认后端服务可用」)。依赖 T003b
- [ ] T014 [P] 从 `src/services/api.ts` 删除已废弃的 `scanBackendApis()`(及其在 `request.service.spec.ts` 中的旧测试),消除与澄清 C1 矛盾的死代码。依赖 T002b/T003b

**Checkpoint**: 扫描完全基于 `api.http`,无任何后端扫描端点依赖

---

## Phase 2: User Story 1 - 扫描后端接口并自动发现新增接口 (Priority: P1) 🎯 MVP

**Goal**: 点击「扫描接口」→ 请求后端 → 比对预置列表 → 新接口以「新」标记展示

**Independent Test**: 实现本阶段即可在任一联调页点击扫描,看到新接口带「新」标记(需 mock `scanBackendApis`)

### Tests for User Story 1

- [X] T005 [US1] `tests/unit/request.service.spec.ts` 扩展:`scanBackendApis` 返回展开后的接口数组;请求失败时抛出/拒绝
- [X] T006 [US1] `tests/unit/DemoView.spec.ts` 扩展:点击「扫描接口」后,后端返回的新接口出现在列表且带「新」标记;mock `scanBackendApis`
- [X] T007 [US1] `tests/unit/CommonDebugView.spec.ts` 扩展:同 DemoView 的扫描标记测试

### Implementation for User Story 1

- [X] T003 [US1] 在 `src/composables/useApiDebug.ts` 新增 `scanning`、`scanError`、`newEndpointIds: Set<string>` 状态与 `scan()` 方法:`scanBackendApis()` → 过滤有效项 → 映射为 `EndpointDef`(生成稳定 id) → 与预置列表比对(键 `${method} ${path}`)→ 合并预置 + 新接口至 `endpointList`,记录 `newEndpointIds`;失败置 `scanError`。依赖 T001/T002
- [X] T004 [US1] 在 `DemoView.vue` 与 `CommonDebugView.vue` 加入「扫描接口」按钮(与发送按钮同区)、`scanning` 禁用态、`scanError` 中文提示、接口列表「新」标记。依赖 T003

**Checkpoint**: 扫描并标记新接口可用

---

## Phase 3: User Story 2 - 对扫描到的新增接口进行联调 (Priority: P1)

**Goal**: 点击带「新」标记的接口,自动填充请求编辑区并可立即联调,体验与预置接口一致

**Independent Test**: 扫描后点击新接口 → 左侧填充 → 发送 → 右侧展示响应

### Tests for User Story 2

- [X] T009 [US2] `tests/unit/DemoView.spec.ts` 扩展:扫描后点击新接口,左侧 URL 被填充(如 `/demo/brandnew`),点击发送后右侧出现响应

### Implementation for User Story 2

- [X] T008 [US2] 复用 `selectEndpoint` 既有逻辑(基于 `endpointList`,已含合并后的新接口),无需额外实现;在视图确保新接口按钮可点击触发 `selectEndpoint`。依赖 T003

**Checkpoint**: 新接口联调闭环完成

---

## Phase 4: User Story 3 - 扫描失败时的降级处理 (Priority: P2)

**Goal**: 扫描失败(文件缺失/导入失败/解析异常/内容为空)时中文提示,预置列表与手动构造不受影响

**Independent Test**: mock 扫描失败 → 显示「扫描失败」提示,预置接口仍可选可发

### Tests for User Story 3

- [X] T011 [US3] `tests/unit/DemoView.spec.ts` 扩展:扫描失败时显示中文错误提示,预置接口列表仍存在且可点击

### Implementation for User Story 3

- [X] T010 [US3] 在 `useApiDebug.scan()` 的 catch 分支置 `scanError='接口扫描失败,请确认后端服务可用'`;视图渲染 `scanError`(T004 已含)。依赖 T003

**Checkpoint**: 失败降级完成

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: 质量门与样式

- [X] T012 [P] 在 `src/style.css` 新增「新」标记(`.new-badge` / `.endpoint-btn.new`)与扫描错误(`.scan-error`)样式,简洁清新、不破坏既有布局
- [X] T013 [P] 运行 `npm run type-check`、`npm run lint`、`npm run test`、`npm run build`,修复全部失败

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 1)**: 无依赖,可立即开始(T001 类型先于 T002 服务)
- **US1 (Phase 2)**: 依赖 Foundational(T001/T002)与组合式(T003)与视图(T004)
- **US2 (Phase 3)**: 依赖 US1(T003 合并后的 endpointList)
- **US3 (Phase 4)**: 依赖 US1(T003 catch 分支)
- **Polish (Phase 5)**: 依赖所有故事

### Parallel Opportunities

- T001(类型)与 T002(服务)属不同文件,可并行
- T005/T006/T007 测试可并行(不同文件)
- T012/T013 在功能完成后并行

---

## Notes

- 所有 HTTP 仅经 `src/services/`(宪法 Principle II);组件不直接发请求
- 全部用户可见文本为简体中文(Principle VII);代码注释/提交信息英文(Principle V)
- 扫描结果不缓存,每次点击实时请求(YAGNI:不做缓存优化)
- 合并策略:`endpointList = 预置列表 + (后端有而预置无的接口)`;新接口 id 稳定生成(`scan-${method}-${sanitizedPath}`)以保证视图 key 稳定
- 提交:每完成一个阶段后提交
