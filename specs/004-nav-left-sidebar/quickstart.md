# Quickstart: 顶部导航改为垂直左侧边栏

**Feature**: 004-nav-left-sidebar | **Date**: 2026-07-14

## 验证场景

### V1 — 导航变为左侧垂直边栏(US1, C1)

1. `npm run dev`,打开 `http://localhost:5173/`。
2. 观察:三个导航入口(系统信息 / Demo 联调 / Common 联调)竖排固定在页面最左侧,而非横排在顶部。
3. 向下滚动页面,确认边栏保持可见(吸顶固定)。

### V2 — 切换页面无横向抖动(US1, C2)

1. 在三个入口间依次点击切换。
2. 确认左侧边栏与主内容区的水平位置、宽度在每次切换前后完全一致,无横向位移。

### V3 — 入口可达 + 激活态(US2, C4)

1. 依次点击三个入口,确认均进入正确路由(`/common`、`/demo`、`/common/debug`),且对应入口高亮。
2. 确认各页面功能正常:系统信息展示、Demo/Common 联调的发送与响应。

### V4 — 回归与规范(NFR, SC-004)

1. 运行 `npm run test`,确认导航/布局测试与各视图回归测试通过。
2. 运行 `npm run type-check` 与 `npm run lint`,确认无误。

## 关键改动速查

- `src/App.vue`:`.app` → `.app-shell`(flex 两栏),内含 `.side-nav`(垂直 nav)+ `.content`(`router-view`)。
- `src/style.css`:新增 `.app-shell` / `.side-nav` / `.content`;`.top-nav` 吸顶规则改为 `.side-nav` 的 `sticky` + 固定宽度。
