# 实施计划(Implementation Plan): QA 运维机器部署(Dist 分发到 QA 主机)

**分支(Branch)**: `007-qa-host-deploy` | **日期(Date)**: 2026-07-17 | **规格(Spec)**: [spec.md](./spec.md)

**输入(Input)**: Feature specification from `/specs/007-qa-host-deploy/spec.md`

**说明(Note)**: This template is filled in by the `/speckit.plan` command; its definition describes the execution workflow.

## 概述(Summary)

本事项是把本前端项目已构建的 `dist` 静态产物,通过本机已配置的 SSH(主机 `111.229.4.203`,用户 `ubuntu` + sudo)分发到 QA 运维主机,并在该主机以 **80 端口** 以纯静态文件方式对外提供访问,使 QA 环境与本地 `npm run dev` 开发环境相互隔离。技术方案(详见 [research.md](./research.md)):本地 `npm run build` 产物经 `rsync`(带 `--delete`,幂等刷新)推送到远程固定 Web 根目录,远程以 `nginx` 监听 80 端口托管;提供一键部署入口 `make deployqa`(Makefile)。本事项不向仓库引入后端业务逻辑,符合宪法原则 I。

## 技术上下文(Technical Context)

**语言/版本(Language/Version)**: Node.js(Vite 构建,项目既定)+ Makefile(`make deployqa` 目标,英文注释,Unix `make` 通用构建工具)

**主要依赖(Primary Dependencies)**: Vite(本地构建,既定);本地 OpenSSH 客户端(`scp`/`rsync`);远程 QA 主机安装 `nginx`(静态托管,监听 80)与 `rsync`(接收推送)。具体服务软件选择已在规格 Assumptions 中声明为"实现细节",此处定为 `nginx` + `rsync` 最佳实践组合。

**存储(Storage)**: N/A(静态文件存放于远程主机文件系统固定目录,无数据库/持久化层;符合宪法原则 I)

**测试框架(Testing)**: Vitest + Vue Test Utils(既有,用于构建前门禁 `npm run test`);部署流程本身以手动/脚本化验证为主(见 [quickstart.md](./quickstart.md)),不新增单元测试框架

**目标平台(Target Platform)**: 远程 Ubuntu Linux 主机(`111.229.4.203`,用户 `ubuntu`,具备 sudo),与本地 macOS 开发机解耦

**项目类型(Project Type)**: web frontend + deploy tooling(运维脚本);不新增应用层后端

**性能目标(Performance Goals)**: 无硬性性能指标;合理默认:网络正常时页面与资源在数秒内加载完成(见 SC-001)

**约束(Constraints)**:
- 远程开放端口固定为 **80**(FR-002);访问地址 `http://111.229.4.203`
- 复用本机已配置 SSH(用户 `ubuntu` + sudo),不新增凭证(FR-003)
- 不得向仓库引入后端业务逻辑/数据库/服务端持久化(宪法原则 I)
- 部署脚本内注释、Commit message 使用英文(宪法原则 V);规格/计划/交互叙述使用中文(原则 IX)
- 部署前 `dist` 必须非空,缺失即中止(FR-004);SSH/端口冲突必须明确报错(FR-006)

**规模/范围(Scale/Scope)**: 单台 QA 主机、单一 `dist` 产物;本期不含 CI 自动构建、不含域名绑定、不含多环境矩阵

## 宪法检查(Constitution Check)

*门禁(GATE): Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 检查项 | 结论 |
|------|--------|------|
| I. 纯前端范围 | 部署仅分发静态 `dist`,运维脚本定位为工具而非应用后端;无后端/DB/持久化 | ✅ PASS |
| II. 后端 API 契约 | 本事项不改动任何 API 客户端/契约 | ✅ N/A |
| III. Vue3+TS+Vite 栈 | 本地仍用 Vite 构建;部署入口为 `Makefile`,属生态外运维工具,不引入冲突依赖 | ✅ PASS |
| IV. 类型安全与测试 | 部署前需先过 `type-check`/`lint`/`test` 门禁(`make deployqa` 自动 `npm run build`) | ✅ PASS |
| V. 英文提交/注释 | Makefile 注释与 commit message 用英文 | ✅ PASS |
| VI. 极简(YAGNI) | 部署入口保持最小集(校验→传输→刷新),不抽象多余层 | ✅ PASS |
| VII. 中文界面 | 被部署的应用 UI 为中文;运维文档中文 | ✅ PASS |
| VIII. localStorage | 不涉 localStorage | ✅ N/A |
| IX. 中文优先交互 | 规格/计划/quickstart 叙述中文;交互中文 | ✅ PASS |

**门禁结论(GATE)**: 全部通过,无违规,无需要说明理由的复杂度。可进入 Phase 0。

## 项目结构(Project Structure)

### 文档(Documentation)(本特性)

```text
specs/007-qa-host-deploy/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── deploy-contract.md
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### 源代码(Source Code)(仓库根目录)

```text
Makefile                 # 运维部署入口(make deployqa: 自动 build → 校验 → rsync --delete → 远程刷新)
```

**结构决策(Structure Decision)**: 本事项为纯运维分发,不改动 `src/` 应用代码,仅在仓库根新增 `Makefile`(运维工具,提供 `make deployqa` 一键部署)。远程主机的 `nginx` 配置属一次性环境准备,记录在 [quickstart.md](./quickstart.md) 与 tasks 中,不进入仓库(远程状态不纳入版本控制,遵循原则 I"后端/服务端状态非仓库所有")。

## 复杂度追踪(Complexity Tracking)

> 宪法检查无违规,无需填写。保持最小实现:单个 `Makefile`(`make deployqa`)+ 一次性 nginx 准备。