# UI Layout Contract: 顶部导航改为垂直左侧边栏

**Feature**: 004-nav-left-sidebar | **Date**: 2026-07-14

本契约描述顶部导航改为垂直左侧边栏后的目标布局,供实现与测试对照。

## C1 — 左侧垂直边栏(用户情境:三个导航入口,FR-001)

页面最左侧为垂直排列的导航边栏,包含三个入口:

```text
┌─────────────┬──────────────────────────┐
│ 系统信息     │                          │
│ Demo 联调    │      主内容区            │
│ Common 联调  │   (router-view)          │
│             │                          │
└─────────────┴──────────────────────────┘
```

- 三个入口竖排(`flex-direction: column`),文本与路由:系统信息 `/common`、Demo 联调 `/demo`、Common 联调 `/common/debug`。
- 当前页面对应入口显示 `router-link-active` 高亮。
- 边栏容器 `data-testid="side-nav"`。

## C2 — 边栏固定 + 内容宽度稳定(无抖动,FR-002 / FR-003)

- `.side-nav` 固定宽度(如 180px)且 `position: sticky`,切换页面时位置/宽度不变。
- `.content` 为 `flex: 1; min-width: 0`,在「系统信息 / Demo 联调 / Common 联调」之间切换时宽度恒定 → 无横向位移(抖动)。
- 即"最右侧的占位 / 最终显示宽度保持不变,页面不会抖动"。

## C3 — 响应式边界

- 窄屏(≤820px):`.app-shell` 转 `flex-direction: column`,边栏转顶部横排(`flex-direction: row`),内容在其下;切换页面仍无横向抖动。

## C4 — 行为不变

- 三个入口可达性、激活态高亮、各页面功能(系统信息展示、Demo/Common 联调发送与响应)与改造前一致。
