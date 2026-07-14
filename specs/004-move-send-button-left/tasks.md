# Tasks: 移动发送按钮至左侧并消除页面抖动

**Input**: Design documents from `/specs/004-move-send-button-left/`

**Prerequisites**: plan.md (✅), spec.md (✅), research.md (✅), data-model.md (✅), contracts/ui-layout.md (✅)

**Tests**: 本规格的成功标准(SC-001~SC-004)要求可验证,且项目规约(project-notes)规定「规格要求测试时,须先写失败测试再实现」。因此下列测试任务须**先写并确认失败**,再实现。

**Organization**: 按用户故事分组(US1=Demo 联调,P1;US2=Common 联调,P2),共享的 CSS 列宽稳定作为基础任务先行。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行(不同文件、无依赖)
- **[Story]**: 所属用户故事(US1 / US2)
- 描述中含精确文件路径

---

## Phase 1: Tests (先写,须失败)

> **NOTE: 先写这些测试,确认它们 FAIL 后再进入实现阶段。**

- [ ] T001 [P] [US1] 在 `tests/unit/DemoView.spec.ts` 新增失败测试:断言存在 `data-testid="request-actions"` 行,且其中 `send` 出现在 `method` 之前(按钮在操作行左侧,FR-001);同时修正原「send 在 endpoint 之前(顶部)」断言(按钮下移后该断言失效)。
- [ ] T002 [P] [US2] 在 `tests/unit/CommonDebugView.spec.ts` 新增失败测试:同上断言 Common 控制台存在 `request-actions` 且 `send` 在 `method` 之前;修正原「send 在 endpoint 之前」断言。
- [ ] T003 [P] 扩展 `tests/unit/style.spec.ts`:断言 `.layout` 的 `grid-template-columns` 含 `minmax(0, 1fr)`(列宽稳定、不随内容变化的静态代理,FR-002/FR-003)。当前 `src/style.css` 为 `1fr 1fr`,故初始失败。

**Checkpoint**: 运行 `npm run test`,上述三项应失败(红)。

---

## Phase 2: Foundational (Shared CSS — US1 & US2 共同依赖)

- [ ] T004 [US1,US2] 修改 `src/style.css`:将 `.layout` 的 `grid-template-columns` 由 `1fr 1fr` 改为 `minmax(0, 1fr) minmax(0, 1fr)`;为 `.panel` 增加 `min-width: 0`(FR-002/FR-003,消除横向抖动根因)。

**Checkpoint**: T003(style 契约测试)此时应通过;两控制台列宽已稳定。

---

## Phase 3: User Story 1 - Demo 联调控制台 (Priority: P1) 🎯 MVP

**Goal**: 「发送」按钮移到请求操作行左侧,且 Demo 联调发送前后无横向抖动。

**Independent Test**: `tests/unit/DemoView.spec.ts` 的 `request-actions`/send-before-method 断言通过;style 契约断言通过;`npm run test` 全绿。

### Implementation for User Story 1

- [ ] T005 [US1] 重构 `src/views/DemoView.vue`:移除顶部独立 `.actions` 整行块,改为与方法/URL 同处一行的 `request-actions` 行,发送按钮置于该行最左(`data-testid="send"` 在 `data-testid="method"` 之前);移除原方法行上方冗余的「方法」label;按钮文案「发送」、加载态「发送中…」、`:disabled="loading"` 保持不变(FR-001/FR-005)。

**Checkpoint**: User Story 1 可独立通过:按钮在左、列宽稳定、发送流程无回归。

---

## Phase 4: User Story 2 - Common 联调控制台 (Priority: P2)

**Goal**: Common 联调与 Demo 联调采用完全相同的按钮位置与列宽稳定策略。

**Independent Test**: `tests/unit/CommonDebugView.spec.ts` 的 `request-actions`/send-before-method 断言通过;表现与 Demo 一致(FR-004)。

### Implementation for User Story 2

- [ ] T006 [US2] 对 `src/views/CommonDebugView.vue` 应用与 T005 完全相同的重构(请求操作行 + 发送按钮最左 + 移除冗余「方法」label),保持两套控制台结构一致(FR-004)。

**Checkpoint**: User Story 1 与 2 均通过,布局一致。

---

## Phase 5: Polish & Cross-Cutting

- [ ] T007 运行 `npm run test`,确认全部测试通过(含 T001/T002/T003 由红转绿)。
- [ ] T008 运行 `npm run type-check` 与 `npm run lint`,确认类型与规范无误。
- [ ] T009 运行 `specs/004-move-send-button-left/quickstart.md` 的 V1–V4 手动验证(发送按钮在左、发送前后无横向抖动、Common 一致、回归通过)。

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Tests)**: 无依赖,可立即开始;须先 FAIL。
- **Phase 2 (Foundational CSS)**: 无前置,但建议在测试(T001–T003)已写并失败后再改,以体现 TDD;T004 完成后 T003 转绿。
- **Phase 3 (US1)**: 依赖 T004(CSS 稳定)以达成 FR-003;T005 完成后 T001 转绿。
- **Phase 4 (US2)**: 依赖 T004;T006 完成后 T002 转绿;与 US1 结构镜像,可视为顺序实现(同一人先后做)。
- **Phase 5 (Polish)**: 依赖全部实现任务完成。

### Within Each Story

- 测试(T001–T003)必须先写并失败。
- CSS 基础(T004)先于视图重构(T005/T006)。
- 视图重构先于对应测试转绿。

### Parallel Opportunities

- T001 / T002 / T003 处于不同测试文件,可并行编写。
- T005(DemoView)与 T006(CommonDebugView)结构相同但改不同文件,可在 T004 后并行(若多人);单人顺序实现亦可。

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1:T001–T003(失败)
2. 完成 Phase 2:T004(style 契约转绿)
3. 完成 Phase 3:T005(Demo 断言转绿)
4. **STOP and VALIDATE**: `npm run test` 中 Demo 相关全绿
5. 继续或先行演示

### Incremental Delivery

1. Setup/Tests + Foundational → 列宽已稳定(无抖动根因消除)
2. US1(Demo)→ 测试独立通过 → 演示 MVP
3. US2(Common)→ 测试独立通过 → 两套一致
4. Polish → 全量测试/类型/规范/手动验证

---

## Notes

- [P] 任务 = 不同文件、无依赖。
- [Story] 标签将任务映射到具体用户故事,便于追溯。
- 每个用户故事应可独立完成并测试。
- 实现前确认测试失败;每完成一个逻辑分组即提交(英文 commit message)。
- 既有「发送 → 响应/错误/手动构造」行为测试因 `data-testid`(send/method/url/response 等)保留而继续有效,无需改动。
