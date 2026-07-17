# 任务(Tasks): QA 部署时配置后端 API 基址

**输入(Input)**: Design documents from `specs/008-qa-api-url-config/`

**前置条件(Prerequisites)**: plan.md、spec.md、research.md、data-model.md、quickstart.md

**测试(Tests)**: 规格未要求自动化测试，本任务列表不包含测试任务。

**组织(Organization)**: 任务按用户故事分组，便于独立实现和验证。

## 格式(Format): `[ID] [P?] [Story] 描述(Description)`

- **[P]**: 可并行执行
- **[Story]**: 关联用户故事（US1、US2、US3）

---

## 阶段(Phase) 1: 设置(Setup)（基线确认）

**目的(Purpose)**: 确认当前代码基线已具备所需能力，无需新增项目结构。

- [x] T001 读取并确认 `src/services/api.ts` 已通过 `import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:1323'` 读取 API 基址（无需修改）
- [x] T002 读取并确认当前 `Makefile` 中 `build` 目标为 `npm run build`，`deployqa` 目标依赖 `build`

**检查点(Checkpoint)**: 基线确认完成 — `api.ts` 和 `Makefile` 结构已理解，可开始变更。

---

## 阶段(Phase) 2: 基础设施(Foundational)（阻塞性前置）

**目的(Purpose)**: 在 Makefile 中定义 `QA_API_BASE_URL` 变量，供 US1 和 US3 复用。

**⚠️ 关键**: 此阶段完成前，不得开始 US1 或 US3 的实现。

- [x] T003 在 `Makefile` 中 `QA_REMOTE_ROOT` 行之后新增 `QA_API_BASE_URL := http://111.229.4.203:1323` 变量定义

**检查点(Checkpoint)**: `QA_API_BASE_URL` 变量已定义 — US1 和 US3 可并行实现。

---

## 阶段(Phase) 3: 用户故事 1 - QA 部署后前端能正常调用后端 API (优先级(Priority): P1) 🎯 MVP

**目标(Goal)**: `make deployqa` 构建时自动注入 QA 后端地址，使部署产物中的 API 请求发往 `http://111.229.4.203:1323`。

**独立测试(Independent Test)**: 执行 `make deployqa` 后，浏览器访问 `http://111.229.4.203/`，在开发者工具网络面板中确认 API 请求目标为 `http://111.229.4.203:1323`。

### 用户故事 1 的实现

- [x] T004 [US1] 修改 `Makefile` 的 `build` 目标：将 `npm run build` 改为 `VITE_API_BASE_URL=$(QA_API_BASE_URL) npm run build`，使 Vite 构建时将 QA 后端地址内联到产物中
- [x] T005 [US1] 执行 `make deployqa`，部署到 QA 主机后使用 `curl -s http://111.229.4.203/` 验证页面可访问，并通过浏览器开发者工具确认 API 请求目标

**检查点(Checkpoint)**: US1 完成 — QA 部署的 API 请求全部发往 QA 后端。

---

## 阶段(Phase) 4: 用户故事 2 - 本地开发不受影响 (优先级(Priority): P2)

**目标(Goal)**: 确认 `npm run dev` 和本地 `npm run build` 不受 Makefile 变更影响。

**独立测试(Independent Test)**: 在未设置 `VITE_API_BASE_URL` 的终端运行 `npm run dev`，确认 API 请求仍发往 `http://localhost:1323`。

### 用户故事 2 的验证

> **说明**: US2 为纯验证阶段，无需修改任何代码。Makefile 的环境变量仅在 `make` 进程内生效，不会泄漏到 `npm run dev`。

- [x] T006 [P] [US2] 在未设置 `VITE_API_BASE_URL` 的终端中运行 `npm run dev`，打开浏览器开发者工具网络面板，确认 API 请求目标为 `http://localhost:1323`
- [x] T007 [P] [US2] 在终端执行 `export VITE_API_BASE_URL=http://custom:3000` 后运行 `npm run dev`，确认 API 请求目标为 `http://custom:3000`（验证环境变量覆盖能力未退化）

**检查点(Checkpoint)**: US2 完成 — 本地开发行为未受任何影响。

---

## 阶段(Phase) 5: 用户故事 3 - 构建产物可追溯其 API 基址 (优先级(Priority): P3)

**目标(Goal)**: `deploy-info.json` 包含 `apiBaseUrl` 字段，便于排障时快速确认当前部署使用的后端地址。

**独立测试(Independent Test)**: 执行 `make deployqa` 后访问 `http://111.229.4.203/deploy-info.json`，确认 JSON 包含 `apiBaseUrl: "http://111.229.4.203:1323"`。

### 用户故事 3 的实现

- [x] T008 [US3] 修改 `Makefile` 的 `deployqa` 目标中 `printf` 命令：在 JSON 中新增 `apiBaseUrl` 字段，值取自 `$(QA_API_BASE_URL)`
- [x] T009 [US3] 执行 `make deployqa` 部署后，使用 `curl -s http://111.229.4.203/deploy-info.json` 验证返回的 JSON 包含正确的 `apiBaseUrl` 字段

**检查点(Checkpoint)**: US3 完成 — deploy-info.json 可追溯 API 基址。

---

## 阶段(Phase) 6: 收尾与验证(Polish & Final Verification)

**目的(Purpose)**: 运行 quickstart.md 完整验证流程，确保所有场景通过。

- [x] T010 按照 `specs/008-qa-api-url-config/quickstart.md` 依次执行场景 1、2、3，确认全部验收项通过
- [x] T011 执行 `npm run type-check && npm run lint` 确认无类型错误和 lint 警告
- [ ] T012 提交变更：`git add Makefile specs/008-qa-api-url-config/`，commit message 为英文

---

## 依赖与执行顺序(Dependencies & Execution Order)

### 阶段依赖(Phase Dependencies)

```text
Phase 1 (Setup)
    │
    ▼
Phase 2 (Foundational) ── T003: 定义 QA_API_BASE_URL
    │
    ├──────────────────────────┐
    ▼                          ▼
Phase 3 (US1)              Phase 5 (US3)
T004: build 注入          T008: deploy-info 扩展
T005: 部署验证            T009: 验证
    │                          │
    └──────────┬───────────────┘
               ▼
Phase 4 (US2) ── 纯验证，可与 US1/US3 并行
               │
               ▼
Phase 6 (Polish) ── 完整验证 + 提交
```

### 用户故事依赖(User Story Dependencies)

- **US1（P1）**: 依赖 Phase 2（`QA_API_BASE_URL` 变量）— 不依赖其他故事
- **US2（P2）**: 纯验证，不依赖任何代码变更 — 可随时并行执行
- **US3（P3）**: 依赖 Phase 2（`QA_API_BASE_URL` 变量）— 不依赖其他故事

### 并行机会(Parallel Opportunities)

- Phase 1 的 T001 和 T002 可并行（读取不同文件）
- US1（Phase 3）和 US3（Phase 5）在 Phase 2 完成后可并行实现
- US2（Phase 4）不依赖任何代码变更，可与 US1/US3 完全并行执行
- 所有 [P] 标记任务可与同阶段其他任务并行

---

## 并行示例(Parallel Example): Setup + 实现

```bash
# Phase 1: 并行读取基线文件确认：
Task: "读取 src/services/api.ts 确认 VITE_API_BASE_URL 读取逻辑"
Task: "读取 Makefile 确认 build 和 deployqa 目标结构"

# Phase 2 完成后，US1 和 US3 可并行：
Task: "修改 Makefile build 目标注入 VITE_API_BASE_URL (US1)"
Task: "修改 Makefile deployqa 目标扩展 deploy-info.json (US3)"
```

---

## 实施策略(Implementation Strategy)

### MVP 优先(MVP First)（仅用户故事 1）

1. 完成 Phase 1：基线确认
2. 完成 Phase 2：定义 `QA_API_BASE_URL` 变量
3. 完成 Phase 3：US1 — 构建时注入 QA 地址
4. **停止并验证**: `make deployqa` → 浏览器确认 API 请求目标
5. 如就绪则部署/演示

### 增量交付(Incremental Delivery)

1. Setup + Foundational → 基础就绪
2. 添加 US1 → 独立测试 → QA 部署可用（MVP！）
3. 添加 US2 → 验证本地开发无影响 → 确认隔离性
4. 添加 US3 → deploy-info 可追溯 → 提升排障效率
5. 收尾验证 + 提交

### 变更范围

| 文件 | 修改内容 | 关联任务 |
|------|----------|----------|
| `Makefile` | 新增 `QA_API_BASE_URL` 变量（1 行） | T003 |
| `Makefile` | `build` 目标注入环境变量（1 行） | T004 |
| `Makefile` | `deployqa` 目标扩展 `deploy-info.json`（2 行） | T008 |

**总计**: 仅修改 1 个文件，3 处变更，不新增文件。

---

## 备注(Notes)

- [P] 任务 = 不同操作/文件，无依赖
- [Story] 标签映射到对应用户故事
- US2 为零代码变更的纯验证故事（Makefile 的 env 自动隔离）
- 每个任务或逻辑组完成后提交
- 可在任何检查点暂停以独立验证故事
- 避免：过度抽象、新增文件、修改 TypeScript/Vue 源码
