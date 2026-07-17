# 技术调研(Research): QA 部署时配置后端 API 基址

**功能(Feature)**: 008-qa-api-url-config | **日期(Date)**: 2026-07-17

## R1. 环境变量注入方式

- **Decision**: 在 Makefile 的 `build` 目标中通过命令行环境变量前缀注入：`VITE_API_BASE_URL=http://111.229.4.203:1323 npm run build`。
- **Rationale**: Vite 的 `import.meta.env.VITE_*` 在构建时（`vite build`）从进程环境变量中读取前缀为 `VITE_` 的变量并内联到产物中。在 `npm run build` 前设置环境变量是 Vite 官方推荐的构建时配置方式，无需新增 `.env.production` 文件或自定义构建模式。
- **Alternatives considered**:
  - 新增 `.env.production` 文件（`VITE_API_BASE_URL=http://111.229.4.203:1323`）：缺点是硬编码了所有 `production` 模式的构建，若项目未来区分 staging/production 会冲突；且不符合 YAGNI（原则 VI），当前仅 QA 部署需要。
  - 使用 Vite 构建模式 `--mode qa` + `.env.qa` 文件：引入新模式需管理额外 env 文件，过度抽象，拒绝。
  - 在 `src/services/api.ts` 中运行时检测 `window.location` 判断环境：不可靠，安全性差（客户端可控），且违反 Vite 构建时注入的最佳实践。

## R2. `deploy-info.json` 的 `apiBaseUrl` 字段

- **Decision**: 在 Makefile 生成 `deploy-info.json` 时（`printf` 命令），直接从 Makefile 变量 `QA_API_BASE_URL` 取值写入 `apiBaseUrl` 字段。同时新增 Makefile 变量 `QA_API_BASE_URL := http://111.229.4.203:1323` 以便集中管理（与 `build` 目标复用同一值）。
- **Rationale**: Makefile 变量确保 `build` 注入的 URL 与 `deploy-info.json` 写入的 `apiBaseUrl` 始终一致，避免硬编码重复。`deploy-info.json` 随 rsync 推送到远程，浏览器可访问 `/deploy-info.json` 供 QA/DevOps 核对。
- **Alternatives considered**:
  - 构建时由 Node 脚本读取 `import.meta.env` 并写入 JSON：需新增脚本文件，违反最小变更原则。
  - 不写入 `apiBaseUrl`：P3 需求虽低优先级，但实现成本极低（一行 printf 扩展），不应跳过。

## R3. 对本地开发的影响

- **Decision**: 仅在 Makefile 的 `build` 目标中注入 QA 地址，不创建 `.env` / `.env.local` / `.env.production`。Vite 开发服务器（`npm run dev`）不从 Makefile 启动，不受影响。
- **Rationale**: Makefile 的 env 变量仅在 `make` 进程及其子进程（npm run build → vite build）中生效，不会泄漏到用户 shell 或 `npm run dev` 会话。用户仍可通过 shell 设置 `VITE_API_BASE_URL` 覆盖（FR-003）。
- **Alternatives considered**:
  - 无需替代方案；现有隔离机制已充分。

## R4. 不涉及后端跨域配置

- **Decision**: 本功能仅确保前端构建产物中的 API 基址正确。若浏览器跨域策略阻止从 `http://111.229.4.203`（端口 80）请求 `http://111.229.4.203:1323`（不同端口即为跨域），需由后端 greeting 服务在 1323 端口配置 CORS 头。前端不处理 CORS。
- **Rationale**: 跨域是后端/浏览器层面的问题，前端无权干预。若发现问题，应独立提后端侧需求，不阻塞本功能。
