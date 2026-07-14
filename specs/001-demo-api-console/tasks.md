---
description: "Task list for Demo 接口联调页面 (001-demo-api-console)"
---

# Tasks: Demo 接口联调页面

**Input**: Design documents from `/specs/001-demo-api-console/` (plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md)

**Prerequisites**: plan.md (required), spec.md (required), data-model.md (required), contracts/ (required), research.md (required)

**Tests**: 本特性在 plan.md 中已承诺补充测试,且现有 `tests/unit/*` 针对旧实现,重写后必须更新以维持 `npm run test` 质量门。因此**包含测试任务**(非 TDD,而是必要的回归保障)。

**Organization**: 任务按用户故事组织(P1→P4),使每个故事可独立实现与验证。

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: 可并行(不同文件,无未完成依赖)
- **[Story]**: 用户故事标签 [US1]–[US4]
- 路径使用项目相对路径

## Path Conventions

- 源码:`src/`(已有 `@/` 别名);配置:`src/config/`;路由:`src/router/`;服务:`src/services/`;视图:`src/views/`;组合式:`src/composables/`
- 测试:`tests/unit/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 引入仅有的新增依赖并确认基线

- [X] T001 安装 `vue-router@4` 依赖(`npm install vue-router@4`),确认 `npm run type-check` 与 `npm run dev` 基线通过

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 所有用户故事依赖的基础设施,完成前不得开始任何故事

- [X] T002 [P] 在 `src/types/api.ts` 追加 `ApiResult`、`ApiErrorInfo` 类型(见 data-model.md §3),保持既有 `ApiEnvelope` 不变
- [X] T003 [P] 创建 `src/config/demoEndpoints.ts`:预置 4 个默认 demo 端点(`/demo/search`、`/demo/err/debug/:str`、`/demo/user/phone`、`/demo/sha256`),含中文 `name`/`description`、默认参数与方法(见 contracts/demo-api-contract.md)
- [X] T004 [P] 创建 `src/services/storage.ts`:集中式 localStorage 封装,命名空间 `greeting.`,`schemaVersion` 版本化;提供 `savedRequests`(保存/读取/删除)与 `preferences`(读写)
- [X] T005 在 `src/services/api.ts` 实现通用执行器 `sendRequest(cfg): Promise<ApiResult>`:用 `validateStatus: () => true` 不抛非 2xx;以 `performance.now()` 计算 `durationMs`;捕获响应头;归一化网络/HTTP/业务错误(见 research.md R2、data-model.md §3)。依赖 T002
- [X] T006 [P] 创建 `src/router/index.ts`:最小 vue-router,`/` 与 `/demo` 均指向 `DemoView`
- [X] T007 更新 `src/main.ts` 注册 router;更新 `src/App.vue` 改用 `<router-view/>`。依赖 T006
- [X] T008 [P] 删除被取代的 `src/composables/useDemo.ts` 与 `src/services/demo.ts`(已由通用执行器 + `useDemoDebug` 取代);同步删除 `tests/unit/demo.service.spec.ts`

**Checkpoint**: 通用执行器、存储、端点目录、路由就位,旧固定实现已清理 → 可开始用户故事

---

## Phase 3: User Story 1 - 查看接口并发起联调 (Priority: P1) 🎯 MVP

**Goal**: 选端点 → 发送 → 左侧显示请求、右侧显示响应

**Independent Test**: 仅实现本阶段即可完成"选接口 → 发送 → 看请求与响应"闭环,且多次发送左右内容不串扰

### Tests for User Story 1

- [X] T012 [US1] 组件测试 `tests/unit/DemoView.spec.ts`:渲染中文标题与左右分栏;选中端点后左侧填充请求;点击发送后右侧显示状态码/响应体(断言使用 mock 的 `sendRequest`)

### Implementation for User Story 1

- [X] T009 [US1] 创建 `src/composables/useDemoDebug.ts`:状态含端点目录(来自 T003)、`selectedEndpointId`、请求编辑器(`method/url/headers/body`)、`result: ApiResult | null`、`loading`、`error`;动作 `selectEndpoint(id)` 填充编辑器、`send()` 调 `sendRequest` 并写入 `result`。依赖 T002/T003/T005
- [X] T010 [US1] 重写 `src/views/DemoView.vue`:左面板(中文端点列表、方法下拉、URL 输入、请求头键值编辑、请求体文本域、发送按钮);右面板(状态条、状态码·耗时、响应头、响应体)。依赖 T009
- [X] T011 [US1] 在 `DemoView.vue` 与 `src/style.css` 加入简体中文文案与"简洁清新"左右分栏样式(留白、清晰分区、无横向滚动)。依赖 T010

**Checkpoint**: 完成 P1 即可独立联调预置端点

---

## Phase 4: User Story 2 - 错误直接在右侧显示 (Priority: P2)

**Goal**: 网络/HTTP/业务错误在右侧醒目展示,左侧保持可编辑

**Independent Test**: mock `sendRequest` 返回网络/404/业务错误,验证右侧出现错误区且左侧内容不变

### Tests for User Story 2

- [X] T014 [US2] 扩展 `tests/unit/DemoView.spec.ts`:网络错误、HTTP 404、业务 `code != 0` 三种情况下右侧错误区可见且含类型/状态码/消息/`trace_id`;左侧编辑区内容保留

### Implementation for User Story 2

- [X] T013 [US2] 在 `DemoView.vue` 右面板增加醒目错误区,按 `ApiResult.error` 渲染(类型/状态码/消息/`trace_id`/原始响应);`ok=true` 时隐藏。依赖 T010/T011

**Checkpoint**: 错误展示完成,左请求/右响应体验闭合

---

## Phase 5: User Story 3 - 手动构造任意请求 (Priority: P3)

**Goal**: 不依赖预置列表,手动指定方法/路径/请求头/请求体发送任意请求

**Independent Test**: 清空端点选择,手动填 POST + 路径 + JSON 体发送成功;填非法 JSON 体被拦不发

### Tests for User Story 3

- [X] T016 [US3] 扩展 `tests/unit/DemoView.spec.ts`:手动任意方法/路径发送成功;请求体非空且非合法 JSON 时,发送前报"请求体格式错误"且不发起请求

### Implementation for User Story 3

- [X] T015 [US3] 在 `useDemoDebug` 与 `DemoView.vue` 支持脱离端点列表自由编辑方法/路径/请求头/请求体;发送前若 `body` 非空且 `Content-Type` 为 JSON 则校验合法性,非法则置客户端错误(不调用 `sendRequest`)。依赖 T009/T010

**Checkpoint**: 手动联调任意请求可用

---

## Phase 6: User Story 4 - 保存常用请求到本地 (Priority: P4)

**Goal**: 将当前请求存入 localStorage 并可一键载入复用

**Independent Test**: 保存一条请求 → 刷新(或重新挂载)后从本地载入并成功发送

### Tests for User Story 4

- [X] T019 [P] [US4] 新增 `tests/unit/storage.service.spec.ts`:保存/读取 `savedRequests`;命名空间 `greeting.`;`schemaVersion` 不匹配时迁移/回退;preferences 读写

### Implementation for User Story 4

- [X] T017 [US4] 在 `DemoView.vue` 与 `useDemoDebug` 增加"保存"动作:将当前 `RequestConfig` 命名后写入 `storage.ts` 的 `savedRequests`(依赖 T004/T009)
- [X] T018 [US4] 在 `DemoView.vue` 增加"已保存请求"列表与载入动作:选中后回填编辑器并可立即发送。依赖 T017

**Checkpoint**: 本地保存与复用完成,四项故事全部可独立验证

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: 质量门与文档

- [X] T020 [P] 运行 `npm run type-check`、`npm run lint`、`npm run test`、`npm run build`,修复全部失败(质量门,见 quickstart.md)
- [X] T021 更新 `README.md`:补充 `/demo` 路由用法与 `VITE_API_BASE_URL` 配置说明

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖,可立即开始
- **Foundational (Phase 2)**: 依赖 Phase 1(T001 装好 vue-router);阻塞所有用户故事
- **US1 (Phase 3)**: 依赖 Foundational(T002/T003/T005/T009 链;T007 路由)
- **US2 (Phase 4)**: 依赖 US1(T010/T011 视图基础)
- **US3 (Phase 5)**: 依赖 US1
- **US4 (Phase 6)**: 依赖 Foundational 存储(T004)与 US1
- **Polish (Phase 7)**: 依赖所有故事完成

### User Story Dependencies

- **US1 (P1)**: Foundational 完成后即可,无跨故事依赖
- **US2 (P2)**: 依赖 US1 视图;可紧随 US1
- **US3 (P3)**: 依赖 US1;与 US2 可顺序或并行推进
- **US4 (P4)**: 依赖 US1 + 存储;可最后做

### Within Each User Story

- 测试任务(Mock `sendRequest`)可在实现后补;视图依赖组合式(useDemoDebug)
- 模型/类型(Foundational)先于服务,服务先于视图

### Parallel Opportunities

- Foundational 中 T002(类型)、T003(端点目录)、T004(存储)、T006(路由)分属不同文件,可并行
- T012/T014/T016 均改 `DemoView.spec.ts`,不可并行;T019 为独立文件可并行
- US2/US3 在实现上彼此独立,可在 US1 后并行推进

---

## Parallel Example: Foundational

```bash
# 可并行的初始基础设施任务(不同文件,无依赖):
Task: "T002 追加 ApiResult/ApiErrorInfo 类型"   # src/types/api.ts
Task: "T003 创建默认端点目录"                    # src/config/demoEndpoints.ts
Task: "T004 创建 storage.ts"                     # src/services/storage.ts
Task: "T006 创建 router/index.ts"                # src/router/index.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1: 安装 vue-router
2. Phase 2: 通用执行器 + 端点目录 + 存储 + 路由 + 清理旧实现
3. Phase 3 (US1): useDemoDebug + DemoView 左右分栏 + 中文
4. **STOP and VALIDATE**: 选端点→发送→左右显示,满足 SC-001
5. 演示/提交

### Incremental Delivery

1. Setup + Foundational → 基础就位
2. 加 US1 → 验证联调闭环(MVP!)
3. 加 US2 → 错误右显
4. 加 US3 → 手动任意请求
5. 加 US4 → 本地保存复用
6. Polish → 质量门通过

---

## Notes

- 所有 HTTP 仅经 `src/services/`(宪法 Principle II);组件不直接发请求
- 全部用户可见文本为简体中文(Principle VII);代码注释/提交信息英文(Principle V)
- localStorage 仅辅助,经 `storage.ts` 命名空间/版本化(Principle VIII)
- 旧 `useDemo.ts`/`demo.ts` 在 T008 删除,避免死代码(YAGNI)
- 提交:每完成一个故事或逻辑分组后提交
