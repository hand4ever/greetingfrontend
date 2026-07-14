# Tasks: 顶部导航改为垂直左侧边栏

**Input**: Design documents from `/specs/004-nav-left-sidebar/`

**Prerequisites**: plan.md (✅), spec.md (✅), research.md (✅), data-model.md (✅), contracts/ui-layout.md (✅)

**Tests**: 本规格成功标准(SC-001~SC-004)要求可验证,且项目规约规定「规格要求测试时,须先写失败测试再实现」。下列测试任务须**先写并确认失败**,再实现。

**Organization**: 按用户故事分组(US1=左侧边栏+无抖动,P1;US2=可达+激活态,P2)。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行(不同文件、无依赖)
- **[Story]**: 所属用户故事(US1 / US2)

---

## Phase 1: Tests (先写,须失败)

> **NOTE: 先写这些测试,确认它们 FAIL 后再进入实现阶段。**

- [X] T001 [P] [US1] 改写 `tests/unit/App.spec.ts`:移除对 `.top-nav` 的断言,改为断言存在 `data-testid="side-nav"` 且含 3 个 `.nav-link`(系统信息/Demo 联调/Common 联调 竖排)。当前实现为 `.top-nav` 横排,故初始失败。
- [X] T002 [P] [US2] 在 `tests/unit/App.spec.ts` 新增/修正激活态与可达性断言:点击某入口后路由正确切换,且对应入口含 `router-link-active`(沿用既有激活思路,针对 `.side-nav` 适配)。
- [X] T003 [P] 扩展 `tests/unit/style.spec.ts`:断言 `.app-shell` 为 flex 两栏;`.side-nav` 为 `flex-direction: column` 且 `position: sticky`(边栏竖排+固定);`.content` 为 `flex: 1`(内容宽度稳定,FR-003 代理)。当前为 `.top-nav` 规则,故初始失败。

**Checkpoint**: 运行 `npm run test`,上述三项应失败(红)。

---

## Phase 2: Foundational (App 骨架 + 导航样式,US1 & US2 共同依赖)

- [X] T004 [US1,US2] 重构 `src/App.vue`:根容器由 `.app` 改为 `.app-shell`(flex 两栏),内含 `.side-nav`(`data-testid="side-nav"`,3 个 `.nav-link`)与 `.content`(`<router-view>`);标签/路由/顺序与当前一致(FR-001/FR-004)。
- [X] T005 [US1,US2] 更新 `src/style.css`:新增 `.app-shell` / `.side-nav` / `.content` 规则;`.side-nav` 固定宽度(如 180px)+ `position: sticky`(FR-002);`.content { flex: 1; min-width: 0 }`(FR-003);移除/替换原 `.top-nav` 吸顶规则;补充 ≤820px 响应式(边栏转顶部横排)。

**Checkpoint**: T003(style 契约)此时应通过;边栏竖排+固定+内容稳定机制就位。

---

## Phase 3: User Story 1 - 左侧垂直边栏 + 无抖动 (Priority: P1) 🎯 MVP

**Goal**: 三个顶部导航入口变为最左侧垂直边栏,切换页面无横向抖动。

**Independent Test**: `tests/unit/App.spec.ts` 的 `.side-nav`/3 链接断言通过;`style.spec.ts` 的 flex/column/sticky/flex:1 断言通过。

### Implementation for User Story 1

- [X] T006 [US1] 确认 US1 相关测试(T001/T003)由红转绿;导航为左侧竖排且内容宽度稳定。

**Checkpoint**: User Story 1 可独立通过:边栏在左、固定、切换无抖动。

---

## Phase 4: User Story 2 - 入口可达 + 激活态 (Priority: P2)

**Goal**: 三个入口均可进入正确路由且当前页面对应入口高亮,与改造前一致。

**Independent Test**: `tests/unit/App.spec.ts` 的路由切换 + `router-link-active` 断言通过。

### Implementation for User Story 2

- [X] T007 [US2] 确认 US2 相关测试(T002)由红转绿;三页面可达且激活态正确。

**Checkpoint**: User Story 1 与 2 均通过,布局与行为一致。

---

## Phase 5: Polish & Cross-Cutting

- [X] T008 运行 `npm run test`,确认全部测试通过(T001/T002/T003 由红转绿)。
- [X] T009 运行 `npm run type-check` 与 `npm run lint`,确认类型与规范无误。
- [X] T010 运行 `specs/004-nav-left-sidebar/quickstart.md` 的 V1–V4 手动验证(边栏在左、滚动固定、切换无抖动、三页面可达、回归通过)。

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Tests)**: 无依赖,可立即开始;须先 FAIL。
- **Phase 2 (App 骨架 + 样式)**: 建议在测试(T001–T003)已写并失败后再改,体现 TDD;T004/T005 完成后 T001/T003 转绿。
- **Phase 3 (US1)**: 依赖 T004/T005。
- **Phase 4 (US2)**: 依赖 T004/T005(路由/激活态沿用既有逻辑,仅需测试适配)。
- **Phase 5 (Polish)**: 依赖全部实现任务完成。

### Within Each Story

- 测试(T001–T003)必须先写并失败。
- App 骨架(T004)先于样式(T005)或并行(同文件/同次改动)。
- 视图/路由不变,仅测试适配。

### Parallel Opportunities

- T001 / T002 / T003 处于不同测试关注点(结构/激活/样式),可并行编写。
- T004(App.vue)与 T005(style.css)改动耦合,建议顺序或同人完成。

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1:T001–T003(失败)
2. 完成 Phase 2:T004 + T005(契约转绿)
3. 完成 Phase 3:T006(Demo 相关断言转绿)
4. **STOP and VALIDATE**: `npm run test` 中导航/布局相关全绿
5. 继续或先行演示

### Incremental Delivery

1. Tests + Foundational → 边栏竖排+固定+内容稳定机制就位
2. US1 → 测试独立通过 → 演示 MVP
3. US2 → 测试独立通过 → 三页面可达+激活
4. Polish → 全量测试/类型/规范/手动验证

---

## Notes

- [P] 任务 = 不同文件、无依赖。
- [Story] 标签将任务映射到具体用户故事,便于追溯。
- 每个用户故事应可独立完成并测试。
- 实现前确认测试失败;每完成一个逻辑分组即提交(英文 commit message)。
- 既有各视图(Demo/Common 联调发送与响应、系统信息展示)测试因路由/视图未变而继续有效,无需改动。
- 原 004 误实现(提交 `17258fd` 已 revert)不在范围内。

---

## Post-Plan Addition (FR-006 / SC-005 — 右侧响应块宽度稳定)

> 规格在 clarify 阶段补充了 FR-006 / SC-005:联调面板最右侧响应块在「占位态 vs 发送后结果态」须保持同一宽度。原 tasks 计划未含此项,补充如下并已实现(提交 `f30d504`)。

- [X] T011 [US1] 定位根因:`.layout { grid-template-columns: 1fr 1fr }` 的 `auto` 最小值使轨道按内容最小宽度扩张,左栏接口列表(长 method+path、无换行)挤窄右栏,且右栏自身在两态内容量不同→宽度变化(Chrome headless 实测:占位 58px / 结果 114px)。
- [X] T012 [US1] 修复 `src/style.css`:`.layout` 改为 `minmax(0, 1fr) minmax(0, 1fr)`;实测各态右栏恒为 240px 且等于左栏。影响 Demo 与 Common 联调两视图(共用该规则)。
- [X] T013 [US1] `tests/unit/style.spec.ts` 新增 CSS 契约测试:断言 `.layout` 含 `minmax(0, 1fr)` 且不含 `1fr 1fr`;`npm run test` 全绿(37/37)。
