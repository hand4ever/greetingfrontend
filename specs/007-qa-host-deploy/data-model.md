# 数据模型(Data Model): QA 运维机器部署

**功能(Feature)**: 007-qa-host-deploy | **日期(Date)**: 2026-07-17
**关联规格**: [spec.md](./spec.md) | **关联研究**: [research.md](./research.md)

本事项为前端构建产物的运维分发,**不涉及应用层持久化数据**(符合宪法原则 I)。此处仅描述部署相关的"产物快照"与"环境实体"的概念模型,用于明确验收与一致性校验的边界。

---

## 实体(Entity) 1: 构建产物快照(Dist Artifact Snapshot)

本地 `npm run build` 输出的静态文件集合,是部署的唯一来源。

| 属性(Attribute) | 说明 | 约束/校验 |
|----------------|------|-----------|
| `source_dir` | 本地来源目录,固定为仓库 `dist/` | 部署前必须存在且非空(FR-004) |
| `files[]` | 产物文件清单(HTML/JS/CSS/资源) | 经 Vite 构建,文件名含内容哈希(如 `assets/index.a1b2c3.js`) |
| `content_hash` | 关键资源文件名中的内容哈希集合 | 用于与远程状态比对,确认"线上即所构建"(SC-002) |
| `build_meta` | 构建时间/版本(可来自 `package.json` version 或 git 短哈希) | 用于人工核对本次部署版本 |

**状态(State)**: 仅"已构建 / 未构建(空)"两种;空则部署中止(FR-004)。

---

## 实体(Entity) 2: 远程部署状态(Remote Deploy State)

QA 主机 `/var/www/greeting` 下实际托管的文件集合,由 `nginx` 经 80 端口对外暴露。

| 属性(Attribute) | 说明 | 约束/校验 |
|----------------|------|-----------|
| `host` | 远程主机地址,固定 `111.229.4.203` | FR-001 |
| `port` | 对外端口,固定 `80` | FR-002 |
| `web_root` | 远程站点根,固定 `/var/www/greeting` | R3(研究) |
| `files[]` | 当前托管的文件集合 | 每次部署被刷新为本次 Dist Artifact(FR-005) |
| `permissions` | 目录 `755`、文件 `644`、归属 `www-data:www-data` | 边界:不留全局可写(R3) |
| `access_url` | `http://111.229.4.203` | SC-001 验收入口 |

**状态转换(State Transitions)**:
- `未部署` →(首次 `deploy-qa.sh`)→ `已部署 vN`
- `已部署 vN` →(再次 `deploy-qa.sh`,同/新构建)→ `已部署 vN'`(幂等刷新,FR-007)
- `传输中失败` →(修复后重跑)→ 最终状态与一次性成功一致(FR-006/FR-007)

---

## 实体(Entity) 3: 部署流程(Deploy Procedure)

将 Dist Artifact 推送并使 Remote Deploy State 一致的可重复步骤集合(实现为 `scripts/deploy-qa.sh`)。

| 属性(Attribute) | 说明 |
|----------------|------|
| `transport` | `rsync`(经 SSH,用户 `ubuntu`) |
| `idempotent` | 是(`--delete` 刷新,FR-007) |
| `error_handling` | 任意步骤失败即非零退出并打印可定位错误(FR-006) |
| `precondition` | 本地 `dist` 非空 + SSH 可达 |

---

## 关系(Relationships)

```text
Dist Artifact Snapshot (本地 dist/)
        │  rsync --delete (经 SSH, ubuntu)
        ▼
Remote Deploy State (/var/www/greeting @ 111.229.4.203:80)
        │  nginx 静态托管
        ▼
User 通过 http://111.229.4.203 访问(与本地 npm run dev 隔离)
```

**一致性不变量(Invariant)**: `Remote Deploy State.files` 的内容哈希集合 == `Dist Artifact Snapshot.content_hash`(SC-002)。
