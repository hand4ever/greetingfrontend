---
description: "Task list for Common 系统信息页 (002-common-page)"
---

# Tasks: Common 系统信息页

**Input**: Design documents from `/specs/002-common-page/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Explicitly requested by spec FR-012 ("新功能 MUST 附带组件测试"). Tests are written FIRST and MUST fail before implementation within each story.

**Organization**: Tasks grouped by user story (US1–US5) so each story is independently testable. Shared infrastructure (types / services / composable) is in Foundational phase.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Exact file paths included in descriptions

## Path Conventions

- Single project (frontend SPA): `src/` and `tests/` at repository root (per plan.md Project Structure)

---

## Phase1: Setup (Shared Infrastructure)

**Purpose**: Confirm existing project scaffolding; no new project initialization needed (Vue 3.5 + TS strict + Vite 6 already present from 001).

- [X] T001 [P] Establish baseline by running `npm run type-check` and `npm run lint` to confirm the existing project builds before adding feature files

---

## Phase2: Foundational (Blocking Prerequisites)

**Purpose**: Core types, services, and state controller that ALL user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T002 [P] Create domain types `VersionInfo` / `ChangelogEntry` / `SettingItem` in `src/types/common.ts` per data-model.md (fields mirror backend keys: `version`/`build_time`/`go_version`, `date`/`content`, `key`/`value:string|number`/`description`)
- [X] T003 [P] Create service functions `getVersion` / `getChangelog` / `getSettings` in `src/services/common.ts` via centralized `apiClient` + `unwrap` per contracts/api-contract.md (never call HTTP directly from components)
- [X] T004 [P] Create state controller `src/composables/useCommon.ts` that fetches the three endpoints concurrently via `Promise.all`, exposing `version` / `changelog` / `settings` / `loading` / `error` / `reload()` (state machine: idle→loading→ready|error); surfaces `ApiError` / network failures (FR-007)

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase3: User Story 1 - 查看系统版本信息 (Priority: P1) 🎯 MVP

**Goal**: Open `/common` and see version info (version / build time / Go version) with Chinese labels, fields kept as backend contract.

**Independent Test**: Open `/common` → version card shows version number, build time, Go version with Chinese labels; backend keys rendered verbatim.

### Tests for User Story 1 (write FIRST, ensure FAIL before implementation)

> **NOTE**: Write these tests FIRST, ensure they FAIL before implementation.

- [X] T005 [US1] Write component test for version render in `tests/unit/CommonView.spec.ts` (mount CommonView, assert version/build_time/go_version shown with Chinese labels) — must FAIL (view not yet created)

### Implementation for User Story 1

- [X] T006 [US1] Implement version card section in `src/views/CommonView.vue` using `useCommon().version` (Chinese labels, verbatim backend field values)
- [X] T007 [US1] Register `/common` route in `src/router/index.ts` (import `CommonView`, add route `{ path: '/common', name: 'common', component: CommonView }`)

**Checkpoint**: User Story 1 fully functional — `/common` shows version info independently.

---

## Phase4: User Story 2 - 查看更新日志 (Priority: P1)

**Goal**: Show changelog list (date + content) from `getChangelog`; empty array shows friendly empty state.

**Independent Test**: Changelog list renders each entry with date + content; empty array shows "暂无更新日志".

### Tests for User Story 2 (write FIRST, ensure FAIL before implementation)

- [X] T008 [US2] Extend `tests/unit/CommonView.spec.ts` with changelog render test and empty-state test (assert "暂无更新日志" when list empty) — must FAIL before implementation

### Implementation for User Story 2

- [X] T009 [P] [US2] Add changelog list section to `src/views/CommonView.vue` rendering `{date, content}` per entry
- [X] T010 [US2] Add empty-state handling for changelog in `src/views/CommonView.vue` (show "暂无更新日志" when array empty)

**Checkpoint**: User Stories 1 AND 2 both work independently.

---

## Phase5: User Story 3 - 查看系统配置 (Priority: P1)

**Goal**: Show settings table (key / value / description) from `getSettings`; `value` compatible with string or number; empty array shows empty state.

**Independent Test**: Settings table renders each item; numeric `value` (e.g. `server_port`) displayed correctly; empty array shows "暂无配置".

### Tests for User Story 3 (write FIRST, ensure FAIL before implementation)

- [X] T011 [US3] Extend `tests/unit/CommonView.spec.ts` with settings render test (incl. numeric value via `String()`) and empty-state test (assert "暂无配置") — must FAIL before implementation

### Implementation for User Story 3

- [X] T012 [P] [US3] Add settings table section to `src/views/CommonView.vue` rendering `{key, value, description}`; render `value` via `String(value)` to support `string | number`
- [X] T013 [US3] Add empty-state handling for settings in `src/views/CommonView.vue` (show "暂无配置" when array empty)

**Checkpoint**: User Stories 1, 2, AND 3 all work independently.

---

## Phase6: User Story 4 - 加载失败时在界面提示错误 (Priority: P2)

**Goal**: When any request fails (network/timeout or `code !== 0`), show a prominent error and provide a "重新加载" control that recovers.

**Independent Test**: Stop backend → error shown prominently; click "重新加载" after restart → error replaced by normal content.

### Tests for User Story 4 (write FIRST, ensure FAIL before implementation)

- [X] T014 [US4] Extend `tests/unit/CommonView.spec.ts` with error-display test and reload-recovery test (mock failure → error visible; click reload → content rendered) — must FAIL before implementation

### Implementation for User Story 4

- [X] T015 [US4] Implement error state UI in `src/views/CommonView.vue` (prominent region showing `ApiError` message / network error; never silent)
- [X] T016 [US4] Implement reload button + loading-disable behavior in `src/views/CommonView.vue` (call `useCommon().reload()`; disable button while loading)

**Checkpoint**: Error visibility and recovery verified independently.

---

## Phase7: User Story 5 - 顶部导航在 Demo 与系统信息间切换 (Priority: P3)

**Goal**: Add shared top nav in `App.vue` linking `Demo 联调` (`/demo`) and `系统信息` (`/common`); active route highlighted.

**Independent Test**: On `/common`, click "Demo 联调" → routes to `/demo` and highlights; on `/demo`, click "系统信息" → routes to `/common` and highlights.

### Implementation for User Story 5

- [X] T017 [P] [US5] Add shared top nav (`Demo 联调` / `系统信息` `router-link`s) to `src/App.vue`, wrapping `<router-view />`
- [X] T018 [P] [US5] Add nav + common-view styles (`.top-nav` / `.nav-link` / `.nav-link.router-link-active` / `.common-view` / `.common-head` / `.reload-btn` / `.kv` / `.changelog` / `.settings`) to `src/style.css`

**Checkpoint**: Navigation between 001 and 002 pages works; active link highlighted.

---

## Phase8: Polish & Cross-Cutting Concerns

**Purpose**: Final verification across all stories.

- [X] T019 [P] Run `npm run lint` and `npm run type-check` (full project, no errors; Principle V comments English, strict mode)
- [X] T020 [P] Run `npm run test` (all suites, including `tests/unit/CommonView.spec.ts`)
- [X] T021 [P] Execute `quickstart.md` Scenario A/B/C validation (normal render, error+reload, empty states)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase1)**: No dependencies — can start immediately
- **Foundational (Phase2)**: Depends on Setup — BLOCKS all user stories (T002–T004)
- **User Stories (Phase3+)**: All depend on Foundational completion
  - Stories proceed in priority order (US1 → US2 → US3 → US4 → US5); US2–US5 extend the same `CommonView.vue` / `CommonView.spec.ts`, so they are sequential within the file but each remains independently testable
- **Polish (Phase8)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: After Foundational — no dependency on other stories (MVP)
- **US2 (P1)**: After Foundational — extends CommonView, independently testable
- **US3 (P1)**: After Foundational — extends CommonView, independently testable
- **US4 (P2)**: After Foundational — extends CommonView error/reload, independently testable
- **US5 (P3)**: After Foundational — edits `App.vue` / `style.css` only, independent of view content

### Within Each User Story

- Tests MUST be written and FAIL before implementation (TDD per FR-012)
- Foundational types/services/composable before view
- View section before its test passes
- Story complete before moving to next priority

### Parallel Opportunities

- T001 (Setup) and all Foundational tasks T002/T003/T004 touch different files → can run in parallel
- T017/T018 (US5) edit `App.vue` and `style.css` (different files) → can run in parallel
- Polish T019/T020/T021 are independent verification steps → can run in parallel
- US1–US4 view/test edits share `CommonView.vue` / `CommonView.spec.ts`, so they are sequential per file (not parallel-safe)

---

## Parallel Example: Foundational Phase

```bash
# All foundational tasks touch different files — run together:
Task: "Create domain types in src/types/common.ts"
Task: "Create service functions in src/services/common.ts"
Task: "Create state controller in src/composables/useCommon.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase1: Setup (baseline)
2. Complete Phase2: Foundational (T002–T004) — CRITICAL, blocks all stories
3. Complete Phase3: US1 (write T005 test → fail → T006/T007 → pass)
4. **STOP and VALIDATE**: Open `/common`, confirm version info renders (MVP!)
5. Continue to remaining stories

### Incremental Delivery

1. Setup + Foundational → foundation ready
2. US1 (version) → test independently → MVP demoable
3. US2 (changelog) → test independently
4. US3 (settings) → test independently
5. US4 (error + reload) → test independently
6. US5 (top nav) → test independently
7. Polish → full verification

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together (T001–T004)
2. Once Foundational done:
   - Developer A: US1 → US2 → US3 (sequential, same view file)
   - Developer B: US5 (nav, independent files)
   - US4 can follow after US1–US3 (shares view file)
3. Stories integrate into one `CommonView` page

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story independently completable and testable
- Verify tests fail before implementing (TDD, FR-012)
- Commit after each task or logical group (Principle: commit frequently)
- Stop at any checkpoint to validate story independently
- All HTTP access via `src/services/common.ts` (centralized); components never call fetch/axios directly (Principle II)
- User-facing text Chinese; code comments & commits English (Principle V / VII)
