# 任务(Tasks): QA 运维机器部署(通过 make deployqa 一键部署)

**输入(Input)**: Design documents from `/specs/007-qa-host-deploy/`

**前置条件(Prerequisites)**: plan.md（必需）、spec.md（用户故事必需）、research.md、data-model.md、contracts/deploy-contract.md、quickstart.md

**测试(Tests)**: 本规格未要求 TDD/单元测试;验证以 [quickstart.md](./quickstart.md) 的场景化手动验证为主(场景 1–5),下列 US 阶段任务含"验证"步骤但不创建独立测试文件。

**组织(Organization)**: 任务按用户故事分组,使每个故事可独立实现与验证。

## 格式(Format): `[ID] [P?] [Story] 描述(Description)`

- **[P]**: 可并行执行(不同文件,无依赖)
- **[Story]**: 所属用户故事(US1/US2/US3)
- 描述含具体文件路径

---

## 阶段(Phase) 1: 初始化(Setup)(共享基础设施)

**目的(Purpose)**: 建立 `make deployqa` 部署入口载体(Makefile)与构建依赖目标。

- [x] T001 在仓库根创建 `Makefile`(英文注释,符合宪法原则 V),定义部署变量 `QA_HOST := 111.229.4.203`、`QA_USER := ubuntu`、`QA_REMOTE_ROOT := /var/www/greeting`,并声明 `.PHONY: build deployqa`(依据 plan.md 项目结构 / research R4)。
- [x] T002 在 `Makefile` 实现 `build` 目标(调用 `npm run build`,作为 `deployqa` 依赖,自动构建并通过门禁)与 `deployqa` 目标骨架(依赖 `build`,作为 `make deployqa` 唯一入口;契约 C1)。

**检查点(Checkpoint)**: `Makefile` 与 `make deployqa` 入口就位,可进入基础设施准备。

---

## 阶段(Phase) 2: 基础设施(Foundational)(阻塞性前置)

**目的(Purpose)**: 任何用户故事验证前,必须完成的远程一次性环境准备(宪法原则 I:远程状态不入仓,仅作环境前置)。

**⚠️ 关键**: 此阶段完成前,不得开始 US1 的可访问性验证。

- [ ] T003 [P] 一次性准备远程 QA 主机(`111.229.4.203`,用户 `ubuntu` + sudo):安装 `nginx` 与 `rsync`(`sudo apt-get install -y nginx rsync`);写入 `/etc/nginx/sites-available/greeting`(`root /var/www/greeting; listen 80; server_name _;`),软链至 `sites-enabled`,移除默认 `default` 站点避免 80 端口冲突;创建 `/var/www/greeting`;`sudo nginx -t && sudo systemctl reload nginx`;确认 80 端口(安全组/ufw)可达(依据 research.md R1/R3/R6、契约 C2)。

**检查点(Checkpoint)**: 远程主机已能以 80 端口静态托管 `/var/www/greeting`;可开始 US1 部署实现。

---

## 阶段(Phase) 3: 用户故事(User Story) 1 - 部署 Dist 到 QA 主机并可访问 (优先级(Priority): P1) 🎯 MVP

**目标(Goal)**: `make deployqa` 自动 `npm run build` 并经 SSH 推送 `dist` 到 QA 主机刷新,浏览器访问 `http://111.229.4.203` 返回本次构建页面(无 404),与本地 dev 隔离。

**独立测试(Independent Test)**: 运行 `make deployqa` 后,`curl -I http://111.229.4.203/` 返回 200 且页面引用资源均 200;远程 `/var/www/greeting/assets` 文件哈希与本地 `dist/assets` 一致(对应 quickstart 场景 1、2;契约 C5)。

### 用户故事 1 的实现(`Makefile` 的 `deployqa` 目标)

- [x] T004 [US1] 在 `Makefile` 的 `deployqa` 实现"部署前校验":检查仓库内 `dist/` 存在且非空(即使 `build` 刚跑过也兜底),缺失/为空则以明确英文错误打印并**非零退出**,不推送残留(FR-004;边界情况)。
- [x] T005 [US1] 在 `Makefile` 的 `deployqa` 实现传输:经本机已配置 SSH(用户 `ubuntu`)以 `rsync -az --delete dist/ ubuntu@111.229.4.203:/var/www/greeting/` 推送,`--delete` 保证远程无旧文件残留(FR-001/FR-003/FR-005;research.md R2)。
- [x] T006 [US1] 在 `Makefile` 的 `deployqa` 实现远程权限修正:传输后通过 `ssh ubuntu@... sudo` 将 `/var/www/greeting` 归属置为 `www-data:www-data`、目录 `755`、文件 `644`,避免全局可写(边界情况;research.md R3)。
- [x] T007 [US1] 在 `Makefile` 的 `deployqa` 实现错误处理:`build`/`rsync`/SSH 任一非零退出时,`make` 自然非零退出并打印可定位英文错误,禁止静默部分成功(FR-006)。

### 用户故事 1 的验证

- [ ] T008 [P] [US1] 运行 `make deployqa` 后,执行 `curl -I http://111.229.4.203/` 与资源 `curl -I`,确认首页 `200`(text/html)且所有 JS/CSS 资源 `200` 无 404(SC-001;契约 C5 检查点 1–2)。
- [ ] T009 [P] [US1] 比对一致性:列出本地 `dist/assets/` 与远程 `ssh ubuntu@... ls /var/www/greeting/assets`,确认文件名/哈希集合一致,无多余旧文件(SC-002;契约 C5 检查点 3)。

**检查点(Checkpoint)**: US1 完整可用——部署成功且 80 端口可访问、内容一致。

---

## 阶段(Phase) 4: 用户故事(User Story) 2 - QA 团队在隔离环境验证 (优先级(Priority): P2)

**目标(Goal)**: QA 能确认所访问版本,并验证远程版本不受本地 `npm run dev` 影响。

**独立测试(Independent Test)**: 部署后修改本地文案并 `npm run dev`,`curl http://111.229.4.203/` 内容保持已部署版本(quickstart 场景 5;SC-004);且部署产物携带可识别的版本信息供 QA 核对。

### 用户故事 2 的实现与验证

- [x] T010 [US2] 在 `Makefile` 的 `deployqa` 增加"部署版本标记":部署前(传输前)生成 `dist/deploy-info.json`(含 `version` 取自 `package.json`、`git` 短哈希、`timestamp`,英文键名),随 `rsync` 一并推送,供 QA 核对"线上即所构建"(支撑 SC-002/SC-004 可追溯性)。
- [ ] T011 [US2] 验证环境隔离:完成一次部署后,本地修改界面文案并 `npm run dev`(不重新 build/部署),`curl http://111.229.4.203/` 确认远程内容保持已部署版本、不反映本地实时改动(SC-004;quickstart 场景 5)。

**检查点(Checkpoint)**: US2 可用——版本可核对且本地 dev 与 QA 环境隔离。

---

## 阶段(Phase) 5: 用户故事(User Story) 3 - 可重复执行的部署(幂等) (优先级(Priority): P3)

**目标(Goal)**: 同一构建多次部署结果一致;中途失败重跑最终状态与一次性成功相同。

**独立测试(Independent Test)**: 连续两次运行 `make deployqa`(同 `dist`),远程文件集合与哈希第二次与第一次完全相同(quickstart 场景 3;FR-007);人为阻断 SSH 后重跑,最终状态一致(quickstart 场景 4;FR-006/FR-007)。

### 用户故事 3 的验证

- [ ] T012 [P] [US3] 验证幂等:连续两次运行 `make deployqa`(同一 `dist`),重复 T008/T009 校验,确认远程文件集合与哈希不变、过程无人工介入(FR-007;quickstart 场景 3)。
- [ ] T013 [P] [US3] 验证失败恢复:人为阻断到 `111.229.4.203` 的 SSH 后运行 `make deployqa`(应非零退出、无残留),恢复后重跑,确认最终状态与一次性成功执行相同(FR-006/FR-007;quickstart 场景 4)。

**检查点(Checkpoint)**: US3 可用——部署可重复、幂等、可失败恢复。

---

## 阶段(Phase) N: 收尾与横切关注点(Polish & Cross-Cutting Concerns)

**目的(Purpose)**: 端到端验证与文档收尾。

- [ ] T014 [P] 执行 [quickstart.md](./quickstart.md) 全部场景(0–5),确认 6 项验收检查点(首页 200、资源无 404、哈希一致、幂等、失败语义、环境隔离)全部通过。
- [ ] T015 [P] 在项目 README(或 `specs/007-qa-host-deploy/quickstart.md` 顶部)补充"QA 部署"说明:前置(SSH 已配置)、命令(`make deployqa`,自动 build + 推送)、访问地址 `http://111.229.4.203`、远程一次性 nginx 准备要点(中文,符合原则 IX)。
- [ ] T016 提交本次运维部署相关改动(英文 commit message,如 `feat(deploy): add Makefile deployqa target (nginx + rsync)`),按逻辑组提交。

---

## 依赖与执行顺序(Dependencies & Execution Order)

### 阶段依赖(Phase Dependencies)

- **初始化(Setup)(阶段 1)**: 无依赖,可立即开始。
- **基础设施(Foundational)(阶段 2)**: 依赖阶段 1(部署入口就位);远程 nginx 准备阻塞 US1 的可访问性验证。
- **用户故事(阶段 3+)**: 全部依赖阶段 2 完成(远程 80 端口可托管)。
  - US1 → US2 → US3 建议按优先级串行;US2/US3 主要是"在 US1 目标基础上增量 + 验证",可紧接 US1。
- **收尾(最终阶段)**: 依赖所有用户故事完成。

### 用户故事依赖(User Story Dependencies)

- **US1(P1)**: 阶段 2 完成后即可开始;不依赖其他故事(核心交付)。
- **US2(P2)**: 依赖 US1 目标基础;在 `deployqa` 中增加版本标记 + 隔离验证。
- **US3(P3)**: 依赖 US1 目标基础;做幂等/恢复验证(实现已含于 US1 的 `--delete`/错误处理,本阶段以验证为主)。

### 用户故事内部(Within Each User Story)

- US1 实现按顺序:T004(校验)→ T005(传输)→ T006(权限)→ T007(错误处理),均编辑同一文件 `Makefile`,须顺序提交。
- 验证(T008/T009)在 `make deployqa` 完成后执行。
- US2/US3 实现增量小,以验证任务确认独立可用。

### 并行机会(Parallel Opportunities)

- 阶段 1:T001 与 T002 编辑同一 `Makefile`,须顺序提交,不标 `[P]`。
- 阶段 2:T003 [P](纯远程环境,独立于仓库文件)。
- US1 验证:T008 与 T009 [P](独立 `curl`/比对命令,无文件冲突)。
- US3 验证:T012 与 T013 [P](独立验证场景)。
- 收尾:T014 与 T015 [P](执行验证 vs 写文档,不同文件)。

---

## 并行示例(Parallel Example): 用户故事 1

```bash
# 阶段 1 顺序(同文件 Makefile):
Task: "创建仓库根 Makefile 及部署变量(QA_HOST/QA_USER/QA_REMOTE_ROOT)"
Task: "在 Makefile 实现 build 与 deployqa 目标"

# US1 验证并行(make deployqa 完成后):
Task: "curl -I http://111.229.4.203/ 校验首页与资源 200"
Task: "比对本地 dist/assets 与远程 /var/www/greeting/assets 哈希一致"
```

---

## 实施策略(Implementation Strategy)

### MVP 优先(MVP First)(仅用户故事 1)

1. 完成阶段 1:初始化(Setup)— T001/T002。
2. 完成阶段 2:基础设施 — T003(远程 nginx 准备,阻塞性)。
3. 完成阶段 3:US1 — T004–T007(Makefile 实现)+ T008/T009(验证)。
4. **停止并验证**: 独立测试 US1(`curl` 200 + 哈希一致)。
5. 即可演示"`make deployqa` 部署到 QA 主机并经 80 端口可访问"。

### 增量交付(Incremental Delivery)

1. 初始化 + 远程准备 → 基础就绪。
2. 添加 US1 → 验证可访问(MVP!)。
3. 添加 US2 → 版本标记 + 隔离验证。
4. 添加 US3 → 幂等/恢复验证。
5. 收尾 T014–T016 → 全量 quickstart 通过并提交。

### 并行团队策略(Parallel Team Strategy)

单人即可完成(Makefile 小);若多人:
1. 共同完成阶段 1 + 阶段 2(T003 需远程 sudo 权限者执行)。
2. 之后 US1/US2/US3 可分别由不同人推进(US2/US3 主要增量 + 验证)。

---

## 备注(Notes)

- 本地实现任务(T001/T002/T004–T007/T010)已完成:仓库根 `Makefile` 已创建,`make -n deployqa` 干跑通过(自动 build → 生成 deploy-info.json → 校验 dist → rsync --delete → 远程修正 www-data 权限 → 打印成功)。
- 剩余任务(T003 远程 nginx 一次性准备;T008–T013 部署验证;T014–T016 收尾)需在 QA 主机真实执行:先按 quickstart 场景 0 完成 T003,再本地运行 `make deployqa` 触发 T008–T013 验证。
- [P] 任务 = 不同文件/独立命令,无依赖。
- [Story] 标签将任务映射到用户故事,便于追踪。
- `Makefile` 注释与 commit message 使用英文(宪法原则 V);规格/计划/交互叙述中文(原则 IX)。
- 远程 nginx 配置与 `/var/www/greeting` 状态属环境准备,不入版本控制(宪法原则 I:服务端状态非仓库所有)。
- 避免:模糊任务、同文件冲突、破坏故事独立性的跨故事依赖。