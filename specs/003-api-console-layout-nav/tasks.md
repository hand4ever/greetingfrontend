# Tasks: 联调页面布局与导航优化

**Input**: Design documents from `/specs/003-api-console-layout-nav/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/ui-layout.md, quickstart.md

**Tests**: 项目规则要求新功能附带单元/组件测试(coding-style / project-notes),故每个用户故事均包含测试任务。Constitution Principle IV 要求类型安全与测试。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/` at repository root (本仓库为纯前端 SPA)
- 测试位于 `tests/`(Vitest + Vue Test Utils)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 复用仓库既有脚手架;仅需新增 Common 联调预置配置,无项目初始化。

- [ ] T001 [P] Add `commonEndpoints` preset config in `src/config/commonEndpoints.ts` (3 read-only GET interfaces: `/common/version`, `/common/changelog`, `/common/setting`, typed with `EndpointDef` re-used from `src/config/demoEndpoints.ts`)
- [ ] T002 [P] Hoist `EndpointDef` type to a shared location (e.g. export from `src/config/demoEndpoints.ts` or move to `src/types/api.ts`) so `commonEndpoints.ts` can import it without circular/duplicate definitions

**Checkpoint**: 预置配置与共享类型就绪,联调逻辑可参数化。

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 将通用联调控制器参数化,供 Demo 与 Common 复用(对应 research R1)。

- [ ] T003 Extract generic `useApiDebug(endpoints: EndpointDef[])` controller from `src/composables/useDemoDebug.ts` (move all request/send/save logic; keep `sendRequest`/`storage` usage unchanged)
- [ ] T004 [P] Re-export `useDemoDebug = () => useApiDebug(demoEndpoints)` in `src/composables/useDemoDebug.ts` (preserves existing Demo behavior)
- [ ] T005 [P] Add `useCommonDebug = () => useApiDebug(commonEndpoints)` in `src/composables/useCommonDebug.ts`

**Checkpoint**: 通用控制器就绪,Demo 与 Common 均可通过不同预置列表复用,无逻辑重复。

---

## Phase 3: User Story 1 - Demo 联调页发送按钮置顶 (Priority: P1) 🎯 MVP

**Goal**: 将 Demo 联调页「发送」按钮移到请求编辑区最顶部(接口列表之上),其余请求能力不变。

**Independent Test**: 打开 `/demo`,不滚动即可见「发送」按钮在最顶部(接口列表之上);选择接口并发送,右侧正常展示响应;接口列表/方法/URL/请求头/请求体/保存载入均可用。

### Tests for User Story 1

- [ ] T006 [P] [US1] Component test: `data-testid="send"` renders before the endpoint list (`data-testid^="endpoint-"`) in `tests/DemoView.spec.ts`
- [ ] T007 [P] [US1] Component test: selecting an endpoint + clicking send renders status/headers/body in right panel in `tests/DemoView.spec.ts`
- [ ] T008 [P] [US1] Component test: save/load request controls still present and functional in `tests/DemoView.spec.ts`

### Implementation for User Story 1

- [ ] T009 [US1] Move `发送` button (`data-testid="send"`) to the top of the left request panel in `src/views/DemoView.vue` (above endpoint list, method/url, headers, body)
- [ ] T010 [US1] Verify all remaining controls (endpoint list, method, url, headers, body, save/load) remain wired to `useDemoDebug` in `src/views/DemoView.vue`

**Checkpoint**: User Story 1 可独立运行与测试：「发送」置顶且无功能回归。

---

## Phase 4: User Story 2 - Common 新增独立联调页并保留系统信息页 (Priority: P1)

**Goal**: 新增 `/common/debug` 联调路由与顶部「Common 联调」导航项,预置 common 3 个只读接口并允许手动构造;`/common` 系统信息页不变。

**Independent Test**: 点击顶部「Common 联调」进入 `/common/debug`,接口列表预置 version/changelog/setting,发送后右侧展示响应;手动构造任意请求亦可用;系统信息页 `/common` 内容不变。

### Tests for User Story 2

- [ ] T011 [P] [US2] Component test: `App.vue` `.top-nav` contains 3 `router-link` with labels `系统信息`/`Demo 联调`/`Common 联调` and target `/common/debug` in `tests/App.spec.ts`
- [ ] T012 [P] [US2] Router test: `/common/debug` resolves to `CommonDebugView` in `tests/router.spec.ts`
- [ ] T013 [P] [US2] Component test: `CommonDebugView` title is `Common 联调`, endpoint list has 3 common presets, send `version` renders success response in `tests/CommonDebugView.spec.ts`
- [ ] T014 [P] [US2] Component test: `CommonView` (`/common`) still renders 版本信息/更新日志/系统配置 unchanged in `tests/CommonView.spec.ts`

### Implementation for User Story 2

- [ ] T015 [US2] Create `src/views/CommonDebugView.vue` mirroring `DemoView` layout, wired to `useCommonDebug` (top send button + preset common endpoints + manual construction)
- [ ] T016 [US2] Add route `{ path: '/common/debug', name: 'common-debug', component: CommonDebugView }` in `src/router/index.ts`
- [ ] T017 [US2] Add third `router-link` (label `Common 联调`, `to="/common/debug"`) in `src/App.vue`

**Checkpoint**: User Story 1 与 2 均可独立工作;Common 独立联调页可用,系统信息页保留。

---

## Phase 5: User Story 3 - 顶部导航在切换与滚动时保持不动 (Priority: P1)

**Goal**: 顶部导航栏吸顶固定,页面切换与滚动时零位移、零跳动(含新增第三项后)。

**Independent Test**: 在三个导航项间反复切换,导航栏无位移仅高亮变化;长页面滚动时导航栏吸顶不动;短/长页面切换不重排。

### Tests for User Story 3

- [ ] T018 [P] [US3] Style/component test: `.top-nav` has `position: sticky; top: 0` (assert computed style or class) in `tests/App.spec.ts`
- [ ] T019 [P] [US3] Component test: switching routes changes only `.router-link-active` highlight, nav row height/position unchanged in `tests/App.spec.ts`

### Implementation for User Story 3

- [ ] T020 [US3] Make `.top-nav` sticky (`position: sticky; top: 0; z-index`; opaque background + bottom border) in `src/style.css`
- [ ] T021 [US3] Confirm `.app` container layout unaffected and nav stays fixed during scroll/switch in `src/App.vue` / `src/style.css`

**Checkpoint**: 三则用户故事均独立可用,导航吸顶零位移。

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 收尾与跨故事验证。

- [ ] T022 [P] Run `npm run type-check` (vue-tsc strict) and fix any `strict`/type errors across changed files
- [ ] T023 [P] Run `npm run lint` (ESLint) and fix findings
- [ ] T024 [P] Run `npm run test` (Vitest) and ensure all new component/unit tests pass
- [ ] T025 Run `quickstart.md` V1–V4 manual validation against a running backend (`http://localhost:1323`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on T001/T002 (shared type) - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - US1 仅需 Foundational 完成即可(复用 `useDemoDebug`)
  - US2 依赖 Foundational(T005 `useCommonDebug`)以构建 `CommonDebugView`
  - US3 独立,依赖 Foundational 仅因共用 `App.vue`/样式,可与 US1/US2 并行
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: 可于 Foundational 后开始,不依赖其他故事(MVP)
- **US2 (P1)**: 可于 Foundational 后开始;与 US1 共享通用控制器,但可独立测试
- **US3 (P1)**: 可于 Foundational 后开始;改动 `App.vue`/样式,与 US1/US2 并行安全

### Within Each User Story

- Tests written and FAIL before implementation (TDD per project-notes for feature specs)
- 基础配置/类型在前,控制器参数化在中,视图/路由/样式在后
- 每故事完成即独立可测

### Parallel Opportunities

- T001 与 T002 可并行(不同文件)
- Foundational 中 T004/T005 在 T003 后可并行
- 三则用户故事在 Foundational 完成后可并行推进(不同文件/视图)
- 各故事内测试任务均标 [P] 可并行

---

## Parallel Example: User Story 2

```bash
# 同一故事内的并行测试任务:
Task: "T011 App 导航含 3 项 router-link"  (tests/App.spec.ts)
Task: "T012 路由 /common/debug 解析"      (tests/router.spec.ts)
Task: "T013 CommonDebugView 预置+发送"    (tests/CommonDebugView.spec.ts)
Task: "T014 CommonView 系统信息不变"      (tests/CommonView.spec.ts)

# 实现任务(有依赖顺序):
Task: "T015 创建 CommonDebugView.vue"  -> 依赖 T005 (useCommonDebug)
Task: "T016 路由新增 /common/debug"
Task: "T017 App.vue 新增第三项导航"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003–T005) — CRITICAL, blocks all stories
3. Complete Phase 3: User Story 1 (T006–T010)
4. **STOP and VALIDATE**: 手动/组件测试验证「发送」置顶且无回归
5. Demo if ready

### Incremental Delivery

1. Setup + Foundational → 控制器可复用
2. US1 → 发送置顶(可演示 MVP)
3. US2 → Common 独立联调页 + 系统信息保留
4. US3 → 导航吸顶
5. Polish → type-check/lint/test/quickstart 全绿

### Parallel Team Strategy

- 单人/小队:按 MVP 顺序串行推进 US1 → US2 → US3
- 多人:Foundational 后,US1/US2/US3 可由不同成员并行(文件互不冲突)

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (project-notes: 规格要求测试时先写失败测试)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- 反契约见 `contracts/ui-layout.md`(禁止组件内直接 HTTP、禁止新增后端接口、禁止发送按钮置于接口列表之下、禁止页内标签合并)
