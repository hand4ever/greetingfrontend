# 部署契约(Deployment Contract): QA 运维机器部署

**功能(Feature)**: 007-qa-host-deploy | **日期(Date)**: 2026-07-17
**关联规格**: [spec.md](./spec.md) | **关联数据模型**: [data-model.md](../data-model.md)

本契约定义"部署"这一对外行为的稳定接口,使开发者调用与 QA 验收都有确定预期。它描述部署的**输入、目标、保证与失败语义**,不含命令实现细节(实现见 tasks / `scripts/deploy-qa.sh`)。

---

## C1. 部署输入契约(Deploy Input Contract)

| 字段 | 值 / 约束 | 来源 |
|------|-----------|------|
| 源目录(Source) | 仓库内 `dist/`(相对仓库根) | FR-001 |
| 前置条件 | `dist/` 存在且非空;否则部署必须中止并报错 | FR-004 |
| 传输通道 | 本机已配置 SSH 至 `111.229.4.203`,用户 `ubuntu`(sudo) | FR-003 |
| 构建门禁 | 部署前建议先过 `type-check`/`lint`/`test`(构建质量) | 原则 IV |

## C2. 部署目标契约(Deploy Target Contract)

| 字段 | 值 / 约束 | 来源 |
|------|-----------|------|
| 目标主机(Host) | `111.229.4.203` | FR-001 |
| 监听端口(Port) | `80`(默认) | FR-002 |
| Web 根目录(Root) | `/var/www/greeting`(固定) | R3(研究) |
| 访问地址(URL) | `http://111.229.4.203` | SC-001 |
| 托管方式 | 纯静态文件(`nginx`),无应用后端 | FR-008 / 原则 I |

## C3. 部署保证契约(Deploy Guarantee Contract)

| 保证 | 语义 | 来源 |
|------|------|------|
| 一致性(Consistency) | 远程文件内容哈希 == 本地 `dist` 内容哈希 | SC-002 |
| 刷新(Refresh) | 每次部署后远程无旧文件残留被引用 | FR-005 |
| 幂等(Idempotency) | 同构建多次部署,远程最终状态一致 | FR-007 |
| 隔离(Isolation) | 远程部署版本不受本地 `npm run dev` 影响 | SC-004 |

## C4. 部署失败语义契约(Deploy Failure Contract)

| 失败场景 | 期望行为 | 来源 |
|----------|----------|------|
| `dist/` 缺失或为空 | 部署中止,明确错误,不推送残留 | FR-004 |
| SSH 连接 / `ubuntu` 鉴权失败 | 明确、可定位错误,非零退出 | FR-006 |
| 80 端口被占用(环境准备阶段) | 明确报告冲突,不静默覆盖 | 边界情况 |
| 远程写入需提权 | 使用已有 `sudo` 完成,产物不留全局可写 | 边界情况 |
| 网络抖动中途失败 | 可重跑,重跑后最终状态与一次性成功一致 | FR-007 |

## C5. 验收检查点(Acceptance Checkpoints)

1. `curl -I http://111.229.4.203/` 返回 `200`,且 `Content-Type` 为 `text/html`。
2. 页面引用的 JS/CSS 资源 `curl -I` 均返回 `200`(无 404)。
3. 远程 `/var/www/greeting` 下文件哈希与本地 `dist/` 关键资源一致。
4. 重复执行部署,上述 1–3 结果稳定不变。
