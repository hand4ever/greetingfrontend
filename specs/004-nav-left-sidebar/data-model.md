# Data Model: 顶部导航改为垂直左侧边栏

**Feature**: 004-nav-left-sidebar | **Date**: 2026-07-14

## 数据影响评估

本功能为纯前端骨架/布局调整,**不涉及任何新数据实体、新字段、新接口或后端契约变更**(符合 Constitution 原则 I / VI,假设 A5)。

- 导航入口本身不是数据实体:三个入口(系统信息 / Demo 联调 / Common 联调)的标签、顺序、路由(`/common`、`/demo`、`/common/debug`)在 `App.vue` 模板中静态定义,且**与当前一致**(FR-004)。
- 路由表(`router/index.ts`)、视图(`DemoView` / `CommonView` / `CommonDebugView`)、控制器(`useApiDebug` 等)、服务(`api.ts` / `storage.ts`)、配置(`*Endpoints.ts`)均保持不变。
- 页面状态(请求/响应/`savedRequests` 等)不受影响。

## 仅有的结构性变化(非数据)

| 元素 | 变化 | 说明 |
|------|------|------|
| `App.vue` 根容器 | `.app` → `.app-shell`(flex 两栏) | 新增 `.side-nav` + `.content` 结构 |
| `.top-nav` | 改为 `.side-nav`(`flex-direction: column`) | 导航由横排顶部 → 竖排左侧;移除吸顶 `top:0` 规则(改 `sticky` 于边栏) |
| `style.css` 新增 | `.app-shell` / `.side-nav` / `.content` 规则 | 边栏固定宽 + 内容 `flex:1` 稳定宽度 |

**结论**: 无数据模型变更,无迁移需求,无 schema 版本变更。
