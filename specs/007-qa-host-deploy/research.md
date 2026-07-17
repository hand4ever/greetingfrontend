# 研究(Research): QA 运维机器部署

**功能(Feature)**: 007-qa-host-deploy | **日期(Date)**: 2026-07-17
**关联规格**: [spec.md](./spec.md) | **关联计划**: [plan.md](./plan.md)

本阶段解决规格中留作"实现细节"的技术选型,使其可被 tasks 阶段直接落地。规格未留任何 `[NEEDS CLARIFICATION]` 标记,以下均为"合理默认 + 最佳实践"决策。

---

## R1. 远程静态托管软件

- **Decision**: 使用 `nginx` 在 QA 主机上以静态文件服务器方式托管 `dist`,监听 **80 端口**,`server_name _`(默认站点,IP 直访)。
- **Rationale**:
  - `nginx` 是 Ubuntu 上静态托管、监听 80 端口的事实标准,资源占用低、配置简单、社区资料充分。
  - 纯静态托管不引入任何应用层后端逻辑,与宪法原则 I(纯前端范围)完全一致。
  - 通过 `sites-available`/`sites-enabled` 管理站点,`sudo nginx -t` 校验、`sudo systemctl reload nginx` 生效,流程可脚本化、可重复。
- **Alternatives considered**:
  - `python3 -m http.server`:零配置但默认无 80 端口权限、无健壮性、不适合常驻,放弃。
  - `Caddy`:自动 HTTPS,但本期 IP 直访无域名、无需证书,过度引入,放弃。
  - 应用框架(Express 等)静态中间件:引入 Node 运行时与后端进程,违背原则 I,放弃。

## R2. 本地到远程的传输工具

- **Decision**: 使用 `rsync`(经 SSH)推送 `dist/` 到远程 Web 根目录,带 `-a`(归档/保权限)、`--delete`(删除远程多余文件,满足 FR-005 无残留)、`-z`(压缩)。
- **Rationale**:
  - `--delete` 保证"远程目录被刷新为本次构建内容,旧文件不再被引用"(FR-005),天然幂等(FR-007)。
  - 增量传输,重复部署仅传差异,效率高且可断点续传(应对边界情况"网络抖动失败后可重跑")。
  - 基于已配置的 SSH(用户 `ubuntu`),无需额外凭证(FR-003)。
- **Alternatives considered**:
  - `scp -r`:简单但无 `--delete`,旧文件残留需额外清理步骤,幂等性弱,放弃作为主选。
  - `sftp` 脚本:需自行处理删除逻辑,复杂,放弃。
- **前置依赖**: 远程需安装 `rsync`(Ubuntu 通常默认已装;quickstart 含安装检查)。

## R3. 远程 Web 根目录与权限

- **Decision**: 固定目录 `/var/www/greeting` 作为站点根;`nginx` 以 `www-data` 用户运行;部署脚本以 `ubuntu`(sudo)写入该目录,传输后将归属调整为 `www-data:www-data`,目录 `755`、文件 `644`(避免全局可写,满足边界情况"不留宽松权限")。
- **Rationale**: `/var/www` 是 `nginx` 约定根,子目录隔离本项目,避免污染默认 `/var/www/html`。固定路径满足"可重复刷新"且便于 `nginx` 配置稳定。
- **Alternatives considered**:
  - `/var/www/html`(默认根):可用,但与主机既有默认站点混用,隔离性差,放弃。
  - 用户家目录 `~/greeting`:需改 `nginx` 以 `ubuntu` 读权限运行或放宽 home 权限,安全与习惯差,放弃。

## R4. 部署入口形态与可重复性

- **Decision**: 仓库根新增 `Makefile`,以 `make deployqa` 作为唯一部署入口(英文注释,符合原则 V)。`deployqa` 目标依赖 `build` 目标(自动 `npm run build`),其内部封装:`dist` 存在性校验 → 生成 `dist/deploy-info.json`(版本可追溯)→ `rsync --delete` 推送 → 远程 `sudo` 修正归属/权限 → 输出明确成功/失败信息。任何一步失败即非零退出并打印可定位错误(FR-004/FR-006)。
- **Rationale**: `make` 是跨平台开发者熟悉的通用构建工具,无需引入 `scripts/*.sh` 与 `package.json` 双重入口;单一 `Makefile` 即实现"一键 `make deployqa` 完成构建到部署"(SC-003),且幂等(FR-007)。Makefile 注释英文(原则 V)。
- **Alternatives considered**:
  - 直接文档化手工命令:不可重复、易出错,放弃。
  - 独立 `scripts/deploy-qa.sh` + `npm run deploy:qa`:可行,但增加脚本与 npm 双入口,与 `make deployqa` 重复;本期用户明确要求 `make deployqa` 单一入口,遵循 YAGNI(原则 VI)采用 Makefile。

## R5. 原子性与一致性(边界情况)

- **Decision**: 采用"先传临时目录再更名"的近似原子策略可选;但 QA 场景下 `rsync --delete` 直接写入 Web 根已足够(窗口极短、静态资源相互独立)。传输后通过比对关键资源文件名/哈希确认一致性(SC-002)。
- **Rationale**: QA 环境对"零停机切换"无强需求,避免过度设计;哈希校验已能验证"线上即所构建"。
- **Alternatives considered**: 双目录 + 符号链接切换:更原子但增加复杂度,违反 YAGNI,本期不做。

## R6. 一次性环境准备(不在仓库内)

- **Decision**: `nginx` 安装、`/etc/nginx/sites-available/greeting` 配置、启用站点、放行 80 端口(安全组/ufw)作为**一次性**远程准备,记录于 [quickstart.md](./quickstart.md) 与 tasks,状态存于远程主机、不纳入版本控制(原则 I:服务端状态非仓库所有)。
- **Rationale**: 环境准备只需执行一次,重复执行脚本不应重复安装/重写配置(脚本仅做幂等传输)。

---

**研究结论**: 全部实现细节已定点——`nginx`(80 端口静态托管)+ `rsync --delete`(幂等传输)+ 固定根 `/var/www/greeting` + `scripts/deploy-qa.sh`(英文注释、可重复)。无遗留 `[NEEDS CLARIFICATION]`。可进入 Phase 1 设计。
