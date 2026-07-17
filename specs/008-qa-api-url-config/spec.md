# 功能规格说明(Feature Specification): QA 部署时配置后端 API 基址

**功能分支(Feature Branch)**: `008-qa-api-url-config`

**创建日期(Created)**: 2026-07-17

**状态(Status)**: 草稿(Draft)

**输入(Input)**: 用户描述(User description): "调用后端的 http://localhost:1323 改成配置，部署到 QA 的时候，配置成 http://111.229.4.203:1323，以保证部署到 QA 后，请求的后端接口能正常运行。"

## 用户场景与测试(User Scenarios & Testing) *(必填)*

### 用户故事(User Story) 1 - QA 部署后前端能正常调用后端 API (优先级(Priority): P1)

作为 QA 测试人员，当我通过 `make deployqa` 部署前端到 QA 主机后，打开页面进行功能验证时，所有需要调用后端接口的操作（如 API 扫描、调试发送请求等）都能正确请求到 QA 后端（`http://111.229.4.203:1323`），而不是开发环境的 `localhost:1323`。

**优先级理由(Why this priority)**: 这是确保 QA 环境可用的核心需求。如果 API 基址错误，所有依赖后端的功能都无法验证，QA 部署将形同虚设。

**独立测试(Independent Test)**: 执行 `make deployqa` 后，打开浏览器访问 `http://111.229.4.203/`，在页面中执行任意需要调用后端接口的操作（如查看 Demo 列表），使用浏览器开发者工具的网络面板确认请求目标是 `http://111.229.4.203:1323`。

**验收场景(Acceptance Scenarios)**:

1. **假设(Given)** 本地开发时未设置 `VITE_API_BASE_URL` 环境变量，**当(When)** 运行 `npm run dev`，**那么(Then)** 前端 API 请求默认发往 `http://localhost:1323`。
2. **假设(Given)** 已执行 `make deployqa` 完成 QA 部署，**当(When)** 在浏览器访问 `http://111.229.4.203/` 并使用开发者工具查看网络请求，**那么(Then)** 所有 API 请求的目标地址为 `http://111.229.4.203:1323`。
3. **假设(Given)** QA 部署已完成，**当(When)** 在页面中执行调用后端 API 的操作，**那么(Then)** 操作正常返回数据，无跨域或连接拒绝错误。

---

### 用户故事(User Story) 2 - 本地开发不受影响 (优先级(Priority): P2)

作为前端开发者，我在本地开发时，API 请求默认发往 `localhost:1323`，并且不会因为 QA 部署配置的修改而改变本地行为。

**优先级理由(Why this priority)**: 确保开发体验不受影响，避免因部署配置变更破坏本地开发流程。

**独立测试(Independent Test)**: 在未设置 `VITE_API_BASE_URL` 的情况下运行 `npm run dev`，在浏览器中操作，确认 API 请求目标为 `http://localhost:1323`。

**验收场景(Acceptance Scenarios)**:

1. **假设(Given)** 本地环境未设置 `VITE_API_BASE_URL`，**当(When)** 运行 `npm run dev` 并打开页面，**那么(Then)** API 请求的目标地址为 `http://localhost:1323`。
2. **假设(Given)** 本地设置了 `VITE_API_BASE_URL=http://custom:3000`，**当(When)** 运行 `npm run dev` 并打开页面，**那么(Then)** API 请求的目标地址为 `http://custom:3000`（环境变量覆盖默认值）。

---

### 用户故事(User Story) 3 - 构建产物可追溯其 API 基址 (优先级(Priority): P3)

作为 DevOps 人员，在排查 QA 环境问题时，我希望能够快速确认当前部署的前端构建版本使用的是哪个后端地址，而不需要猜测或查看源码。

**优先级理由(Why this priority)**: 辅助排障，属于 nice-to-have。可通过已有的 `deploy-info.json` 附加信息实现。

**独立测试(Independent Test)**: 执行 `make deployqa` 后，访问 `http://111.229.4.203/deploy-info.json`，确认返回的 JSON 中包含 `apiBaseUrl` 字段，其值为 `http://111.229.4.203:1323`。

**验收场景(Acceptance Scenarios)**:

1. **假设(Given)** 已执行 `make deployqa`，**当(When)** 访问 `http://111.229.4.203/deploy-info.json`，**那么(Then)** 返回的 JSON 中包含 `apiBaseUrl` 字段，值为 `http://111.229.4.203:1323`。

---

### 边界情况(Edge Cases)

- 当 QA 主机上 1323 端口后端未启动时，前端应正常展示页面框架，API 调用失败时显示友好的错误提示（与当前本地开发行为一致）。
- 当用户在本地设置 `VITE_API_BASE_URL` 后执行 `npm run build`（非 `make deployqa`），构建产物中的 API 基址应尊重用户设置的环境变量。
- `.env.example` 中的默认值保持为 `http://localhost:1323`，仅通过 `make deployqa` 的构建命令注入 QA 地址。

## 需求(Requirements) *(必填)*

### 功能需求(Functional Requirements)

- **FR-001**: `make deployqa` 必须在构建前端产物时自动设置 `VITE_API_BASE_URL=http://111.229.4.203:1323`，使构建产物中的 API 基址指向 QA 后端。
- **FR-002**: 本地 `npm run dev` 与 `npm run build` 在未设置 `VITE_API_BASE_URL` 的情况下，API 基址必须保持为 `http://localhost:1323`（现有行为）。
- **FR-003**: `VITE_API_BASE_URL` 环境变量必须可在本地开发时被用户覆盖，优先级高于默认值（现有行为，不得退化）。
- **FR-004**: `dist/deploy-info.json` 必须包含 `apiBaseUrl` 字段，记录本次构建使用的 API 基址，供排障追溯。

## 成功标准(Success Criteria) *(必填)*

### 可衡量成果(Measurable Outcomes)

- **SC-001**: 执行 `make deployqa` 后，浏览器中所有 API 请求 100% 发往 `http://111.229.4.203:1323`，无任何请求发往 `localhost:1323`。
- **SC-002**: 本地 `npm run dev` 的 API 请求目标不受 `make deployqa` 变更影响，仍为 `http://localhost:1323`。
- **SC-003**: `deploy-info.json` 中包含 `apiBaseUrl` 字段，值与构建时设置一致。

## 假设(Assumptions)

- QA 后端 greeting 服务在 `111.229.4.203` 的 1323 端口始终运行且可访问。
- `src/services/api.ts` 中已有的 `VITE_API_BASE_URL` 环境变量读取逻辑正确且无需修改。
- Vite 构建时注入的环境变量在浏览器端运行时不可更改，符合安全预期。
- 用户通过 `make deployqa` 部署是本功能的唯一目标路径，不涉及 CI/CD 管道。
