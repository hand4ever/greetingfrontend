# Research: 顶部导航改为垂直左侧边栏

**Feature**: 004-nav-left-sidebar | **Date**: 2026-07-14

## 现状核实(R0)

- `App.vue` 当前结构:`<div class="app">` 内含 `.top-nav`(3 个 `.nav-link`:系统信息 `/common`、Demo 联调 `/demo`、Common 联调 `/common/debug`)+ `<router-view>`。
- `.top-nav` 样式:`display: flex; gap: 0.5rem; position: sticky; top: 0; z-index: 10`(003 吸顶)。
- `.app` 样式:`width: 100%; max-width: 1100px; padding: 2rem 1.5rem`(整体居中)。
- 003 已实现三条路由与吸顶导航;视图(DemoView / CommonView / CommonDebugView)与控制器均不变。

## 决策(R1–R4)

### R1 — 两栏骨架(App.vue,FR-001)

将 `App.vue` 根由 `.app` 改为两栏 flex 骨架:

```html
<div class="app-shell">
  <nav class="side-nav" data-testid="side-nav">
    <RouterLink to="/common" class="nav-link">系统信息</RouterLink>
    <RouterLink to="/demo" class="nav-link">Demo 联调</RouterLink>
    <RouterLink to="/common/debug" class="nav-link">Common 联调</RouterLink>
  </nav>
  <main class="content">
    <RouterView />
  </main>
</div>
```

- 三个 `.nav-link` 由横排(`.top-nav` 内)改为竖排(`.side-nav` 内 `flex-direction: column`),满足 FR-001。
- 文本、路由、`router-link-active` 高亮逻辑完全保留,满足 FR-004。

### R2 — 边栏固定 + 内容区稳定宽度(满足 FR-002 / FR-003,消除抖动)

```css
.app-shell {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}
.side-nav {
  flex: 0 0 180px;        /* 固定宽度,不随内容变化 */
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  position: sticky;       /* 滚动时固定可见 */
  top: 2rem;
}
.content {
  flex: 1;                /* 占据剩余宽度 */
  min-width: 0;           /* 允许内部内容收缩,不撑大列 */
}
```

- `.side-nav` 固定宽度(180px)+ `position: sticky`,切换页面时位置/宽度不变(FR-002)。
- `.content { flex: 1; min-width: 0 }`:无论切换到哪个页面,内容区宽度恒定(由视口减边栏宽决定),故切换页面时**无横向位移/抖动**(FR-003,即"最右侧的占位/最终显示宽度不变")。
- 沿用 `.nav-link` / `.nav-link.router-link-active` 既有样式,仅容器从 `.top-nav` 改为 `.side-nav`。

### R3 — 响应式(边界,FR-003 延续)

```css
@media (max-width: 820px) {
  .app-shell { flex-direction: column; }
  .side-nav {
    flex: none;
    flex-direction: row;
    flex-wrap: wrap;
    position: static;   /* 窄屏不再吸顶固定,随内容流排 */
  }
}
```

- 窄屏下边栏转顶部横排,内容在下方;切换页面仍无横向抖动。

### R4 — 测试策略(满足 SC-001~SC-004 可验证性)

jsdom 不计算真实布局,采用两类可验证代理:

1. **结构断言(组件测)**:`App.spec.ts` 改为断言 `.side-nav`(`data-testid="side-nav"`)存在且含 3 个 `.nav-link`;点击切换后对应入口 `router-link-active`(沿用既有激活态测试思路)。
2. **CSS 契约断言(style.spec.ts)**:断言 `.app-shell` 为 flex、`.side-nav` 为 `flex-direction: column` 且 `position: sticky`(边栏竖排+固定),`.content` 为 `flex: 1`(内容宽度稳定)。作为 FR-001/FR-002/FR-003 的静态代理。
3. **回归断言**:既有各视图(Demo/Common 联调发送与响应、系统信息展示)测试继续有效(路由/视图未变)。

## 风险与边界

- 长页面滚动:`.side-nav` `sticky` 保持可见;内容滚动时边栏不消失。
- 路由直达(如 `#/common/debug`):边栏正常渲染且对应入口高亮。
- 激活态切换:仅高亮变化,边栏与内容区位置/宽度不变。
- 既有 `.top-nav` 选择器在 `style.css` 中移除或替换为 `.side-nav`,避免死规则。
