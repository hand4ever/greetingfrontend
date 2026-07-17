# 快速开始与验证(Quickstart): QA 部署时配置后端 API 基址

**功能(Feature)**: 008-qa-api-url-config | **日期(Date)**: 2026-07-17
**关联规格**: [spec.md](./spec.md) | **数据模型**: [data-model.md](./data-model.md)

---

## 前置条件

- 已执行 `npm install`
- 已配置 SSH 免密登录 `ubuntu@111.229.4.203`
- QA 主机 nginx 已就绪（80 端口静态托管 `/var/www/greeting`）
- QA 后端 greeting 服务在 `111.229.4.203:1323` 运行中

---

## 场景 1: 验证 API 基址已正确注入（P1 / SC-001）

**步骤**:
1. 执行 `make deployqa`
2. 浏览器访问 `http://111.229.4.203/`
3. 打开浏览器开发者工具 → 网络(Network)面板
4. 执行任意调用后端 API 的操作（如查看 Demo 列表）
5. 在网络面板中检查 API 请求的目标地址

**预期结果**:
- 所有 API 请求的目标地址均为 `http://111.229.4.203:1323`
- 无任何请求发往 `http://localhost:1323`
- API 请求正常返回数据（后端运行时）

---

## 场景 2: 验证本地开发不受影响（P2 / SC-002）

**步骤**:
1. 在未设置 `VITE_API_BASE_URL` 的终端中运行 `npm run dev`
2. 浏览器访问本地开发页面
3. 执行调用后端 API 的操作
4. 在网络面板中检查 API 请求目标

**预期结果**:
- API 请求目标为 `http://localhost:1323`（默认值）

**步骤（覆盖场景）**:
1. 终端设置 `export VITE_API_BASE_URL=http://custom:3000`
2. 运行 `npm run dev`
3. 检查 API 请求目标

**预期结果**:
- API 请求目标为 `http://custom:3000`（环境变量覆盖）

---

## 场景 3: 验证 deploy-info.json 包含 apiBaseUrl（P3 / SC-003）

**步骤**:
1. 执行 `make deployqa`
2. 访问 `http://111.229.4.203/deploy-info.json`

**预期结果**:
- 返回 JSON 包含 `apiBaseUrl` 字段
- 值为 `http://111.229.4.203:1323`

---

## 验收汇总

| 检查点 | 对应场景 | 通过标准 |
|--------|----------|----------|
| API 请求目标正确 | 场景 1 | 100% 请求发往 QA 后端 |
| 本地开发不受影响 | 场景 2 | 默认 `localhost:1323`，可覆盖 |
| deploy-info 可追溯 | 场景 3 | `apiBaseUrl` 字段存在且值正确 |
