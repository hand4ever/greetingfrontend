# UI / Layout Contracts: 联调页面布局与导航优化

**Feature**: `003-api-console-layout-nav` | **Date**: 2026-07-14

本特性为纯前端 UI 布局/导航契约。以下契约实现与测试必须对齐。所有可见文本为简体中文(Principle VII)。

## C1. 顶部导航契约(App.vue)

- 容器 `.top-nav` 含 3 个 `router-link`,顺序:
  1. `系统信息` → `/common`
  2. `Demo 联调` → `/demo`
  3. `Common 联调`(新增)→ `/common/debug`
- 激活项(`.router-link-active`)高亮;切换仅改变高亮,不改导航行高度/位置。
- **固定性**:`.top-nav` 吸顶(`position: sticky; top: 0`;带背景色与不透明),页面切换与滚动时相对视口零位移(对应 FR-005/FR-006)。
- 窄屏下导航项可换行,但整行仍吸顶、不位移。

## C2. Demo 联调页契约(DemoView.vue)

- `data-testid="send"` 的「发送」按钮位于请求编辑面板**最顶部**,在接口列表(`data-testid^="endpoint-"`)、方法/URL、请求头、请求体等所有字段**之上**(对应 FR-001、clarify Q2=A)。
- 其余能力保留且位置在发送按钮之下:接口列表、方法/URL、请求头、请求体、保存/载入请求;右侧响应区布局不变(对应 FR-002)。
- 发送后右侧照常展示状态码 / 响应头 / 响应体,错误在响应区直接展示。

## C3. 系统信息页契约(CommonView.vue)

- 保持不变:`/common` 路由,`data-testid="title"` 为「系统信息」;展示版本信息 / 更新日志 / 系统配置三块(对应 FR-003)。
- 不新增联调入口;联调经顶部「Common 联调」导航进入。

## C4. Common 联调页契约(CommonDebugView.vue,新增)

- 路由 `/common/debug`,`data-testid="title"` 为「Common 联调」。
- 与 Demo 联调页同构:顶部「发送」按钮 → 接口列表(预置 common 的 3 个只读接口)→ 方法/URL → 请求头 → 请求体 → 保存/载入;右侧响应区一致(对应 FR-004、clarify Q3=A)。
- 预置接口来自 `commonEndpoints`(`GET /common/version`、`GET /common/changelog`、`GET /common/setting`);仍允许手动构造任意请求(与方法/URL 输入框一致)。
- 错误展示与 Demo 一致(网络/HTTP/业务错误均在右侧醒目展示)。

## C5. 路由契约(router/index.ts)

- 现有:`/` → 重定向 `/demo`;`/demo` → DemoView;`/common` → CommonView。
- 新增:`/common/debug` → CommonDebugView(name: `common-debug`)。
- 现状路由行为不变;系统信息不被移除或替换(对应 FR-003、FR-004)。

## 反契约(禁止项)

- 禁止在组件中直接使用 `fetch`/`axios`(必须经 `services/api.ts` 的 `sendRequest`)。
- 禁止新增后端接口或改动 greeting 后端契约。
- 禁止将「发送」按钮置于接口列表之下(违背 clarify Q2=A)。
- 禁止以页内标签方式合并系统信息与联调(已据 clarify Q1=C 改为独立路由)。
