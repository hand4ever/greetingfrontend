# Quickstart / Validation Guide: 联调页面布局与导航优化

**Feature**: `003-api-console-layout-nav` | **Date**: 2026-07-14

本指南用于端到端验证本特性(对应 spec 的 FR-001~FR-006 与 SC-001~SC-004)。实现细节见 `tasks.md`,布局契约见 `contracts/ui-layout.md`。

## 前置条件

- Node 依赖已安装(`npm install`)。
- greeting 后端运行于 `http://localhost:1323`(或经 `VITE_API_BASE_URL` 覆盖)。
- 桌面浏览器(Chrome/Edge/Firefox 主流版本)。

## 验证场景

### V1. Demo 发送按钮置顶(FR-001 / SC-001)

1. `npm run dev`,打开 `/demo`(自动跳转)。
2. 不滚动请求面板,确认「发送」按钮在可见区域最顶部,且位于接口列表之上。
3. 选择一个接口并点击「发送」,确认右侧展示状态码 / 响应头 / 响应体。
4. 确认接口列表、方法/URL、请求头、请求体、保存/载入仍可用(对应 FR-002)。

### V2. Common 独立联调页(FR-004 / SC-002)

1. 顶部点击「Common 联调」,确认进入 `/common/debug`,标题为「Common 联调」。
2. 确认接口列表预置 3 项:`version` / `changelog` / `setting`。
3. 选择 `version` 并点击「发送」,确认右侧展示版本信息响应(StatusCode 200、响应体含 `data`)。
4. 手动将 URL 改为其他路径并发送,确认仍可按任意请求联调(对应 clarify Q3=A)。
5. 触发错误(如不存在路径或业务错误),确认错误在右侧直接展示。

### V3. 系统信息页保留(FR-003 / SC-003)

1. 顶部点击「系统信息」,确认 `/common` 仍展示版本信息 / 更新日志 / 系统配置,与改造前一致。
2. 确认系统信息内容未因新增联调路由而丢失或被替换。

### V4. 顶部导航固定(FR-005 / FR-006 / SC-004)

1. 在任意页面,于「Demo 联调 / 系统信息 / Common 联调」之间反复切换,确认顶部导航栏无任何位移或跳动,仅激活项高亮变化。
2. 进入内容超过一屏的页面并向下滚动,确认导航栏吸顶不动、始终可见。
3. 从短页面切换到长页面,确认导航栏行高度/位置不重排。

## 自动化校验(开发期门禁)

- `npm run type-check`:TypeScript strict 通过,无 `any`。
- `npm run lint`:ESLint 通过。
- `npm run test`:运行 Vitest 单测/组件测,覆盖:
  - DemoView:「发送」按钮 `data-testid="send"` 渲染在接口列表之前(顶部)。
  - App.vue:`.top-nav` 含 3 个 `router-link`,含「Common 联调」→ `/common/debug`。
  - 路由:`/common/debug` 可解析到 CommonDebugView。
  - CommonDebugView:预置 `commonEndpoints` 数量为 3,发送 `version` 后右侧呈现成功响应。
  - 导航吸顶:`style.css` 中 `.top-nav` 含 `position: sticky; top: 0`(可在组件/样式测试中断言 class 或计算样式)。

## 预期结果

- 以上 4 组手动场景全部通过;`type-check` / `lint` / `test` 门禁全绿,即视为特性端到端可用。
