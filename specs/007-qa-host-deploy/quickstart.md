# 快速开始与验证(Quickstart): QA 运维机器部署

**功能(Feature)**: 007-qa-host-deploy | **日期(Date)**: 2026-07-17
**关联规格**: [spec.md](./spec.md) | **部署契约**: [contracts/deploy-contract.md](./contracts/deploy-contract.md) | **数据模型**: [data-model.md](./data-model.md)

本文件给出可运行的端到端验证场景,证明"本地 dist 成功分发到 QA 主机并经 80 端口可访问"。实现细节(部署目标内容、nginx 配置正文)见 tasks 与 `Makefile`(`make deployqa`),此处仅列步骤与预期结果。

---

## 场景 0: 前置条件(本地 + 远程一次性准备)

**前置(本地)**:
- 已 `npm install`,可运行 `npm run build`、`npm run test`。
- 本机已配置到 `111.229.4.203` 的 SSH(用户 `ubuntu`),可免密登录(`ssh ubuntu@111.229.4.203` 成功)。
- 无需手动 `npm run build`:`make deployqa` 会自动先 `npm run build` 再推送(`dist` 非空亦会兜底校验)。

**前置(远程一次性,QA 主机,需 sudo)**:
1. 安装 `nginx` 与 `rsync`(若未装):`sudo apt-get update && sudo apt-get install -y nginx rsync`。
2. 写入站点配置 `/etc/nginx/sites-available/greeting`(根 `/var/www/greeting`,`listen 80; server_name _;`),软链到 `sites-enabled`,删掉默认 `default` 站点避免冲突。
3. `sudo mkdir -p /var/www/greeting && sudo nginx -t && sudo systemctl reload nginx`。
4. 确认 80 端口可达(安全组/ufw 放行)。

> 远程状态属环境准备,不纳入版本控制(宪法原则 I)。`make deployqa` 仅做幂等传输,不重复安装/写配置。

---

## 场景 1: 执行部署并验证可访问(P1 / SC-001)

**步骤**:
1. 本地运行一键部署:`make deployqa`(自动 `npm run build` → 校验 `dist` → `rsync --delete` → 远程修正权限)。
2. 预期输出成功信息(传输文件数、远程根路径、`Deploy succeeded: http://111.229.4.203/`)。
3. 浏览器或命令行访问:`curl -I http://111.229.4.203/`

**预期结果**:
- `make` 退出码 `0`,打印明确成功信息。
- `curl -I` 返回 `HTTP/1.1 200 OK`,`Content-Type: text/html`。
- 页面引用的 JS/CSS(`curl -I http://111.229.4.203/assets/...`)均返回 `200`(无 404)。

---

## 场景 2: 一致性校验(线上即所构建 / SC-002)

**步骤**:
1. 本地列出 `dist/assets/` 关键资源文件名(含哈希)。
2. 远程比对:`ssh ubuntu@111.229.4.203 'ls /var/www/greeting/assets'`
3. 可选:查看 `dist/deploy-info.json`(部署时随 `rsync` 推送)核对 `version`/`git`/`timestamp`。

**预期结果**: 远程文件名集合与本地 `dist/` 一致(内容哈希相同),无多余旧文件。

---

## 场景 3: 幂等重复部署(P3 / FR-007)

**步骤**:
1. 连续两次运行 `make deployqa`(同一次 `dist`)。
2. 重复场景 1 的 `curl` 校验与场景 2 的哈希比对。

**预期结果**: 两次部署退出码均为 `0`;远程文件集合与哈希第二次与第一次完全相同;过程中无需要人工介入的交互。

---

## 场景 4: 失败语义校验(边界 / FR-004 / FR-006)

**步骤 A(dist 缺失)**:
1. 临时移走 `dist/`(`mv dist /tmp/dist-bak`)。2. 运行 `make deployqa`。

**预期**: 打印明确错误(如 "`dist/ is missing or empty after build. Aborting.`")并以**非零退出码**结束,远程不被写入残留。

**步骤 B(SSH 不可达)**:
1. 断开/阻断到 `111.229.4.203` 的 SSH。2. 运行 `make deployqa`。

**预期**: `rsync`/`ssh` 打印可定位错误(连接/鉴权失败)并**非零退出**,不静默部分成功。

**恢复**:`mv /tmp/dist-bak dist`(或重新 `make deployqa` 自动 build)。

---

## 场景 5: 环境隔离(SC-004)

**步骤**:
1. 完成一次部署后,本地修改某处界面文案并 `npm run dev`(不重新 build/部署)。
2. `curl http://111.229.4.203/` 查看内容。

**预期**: 远程内容保持已部署版本,**不**反映本地实时改动,证明 QA 环境与本地开发相互隔离。

---

## 验收汇总(对照契约 C5)

| 检查点 | 对应场景 | 通过标准 |
|--------|----------|----------|
| 首页 200 | 场景 1 | `curl -I` 返回 200 + text/html |
| 资源无 404 | 场景 1 | 所有 JS/CSS 资源 200 |
| 哈希一致 | 场景 2 | 远程 == 本地 `dist` |
| 幂等 | 场景 3 | 重复部署结果不变 |
| 失败语义 | 场景 4 | 缺失/不可达均非零退出且无残留 |
| 环境隔离 | 场景 5 | 远程不受本地 dev 影响 |