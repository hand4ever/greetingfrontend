# Quickstart: 移动发送按钮至左侧并消除页面抖动

**Feature**: 004-move-send-button-left | **Date**: 2026-07-14

## 验证场景

### V1 — 发送按钮在请求操作行左侧(Demo 联调,US1 / C1)

1. `npm run dev`,打开 `http://localhost:5173/#/demo`。
2. 观察请求面板最上方:应为一行「[发送] [方法▾] [URL 输入]」,「发送」在最左。
3. 点击任一预设接口 → 右侧出现响应;确认「发送」仍在操作行左侧、未变成顶部整行块。

### V2 — 发送前后无横向抖动(Demo 联调,US1 / C2)

1. 在 V1 页面,发送请求前观察顶部导航与左右面板的水平位置。
2. 点击「发送」并等待响应渲染(可对比成功/业务错误/网络错误多种结果)。
3. 确认顶部导航、左面板、右面板的水平位置与发送前完全一致,无横向位移。

### V3 — Common 联调一致(US2 / C3)

1. 打开 `http://localhost:5173/#/common/debug`。
2. 重复 V1 / V2:发送按钮在左侧、响应占位保留、无横向抖动,表现与 Demo 联调一致。

### V4 — 回归(NFR / SC-004)

1. 运行 `npm run test`,确认既有发送/响应/错误/手动构造测试仍通过。
2. 运行 `npm run type-check` 与 `npm run lint`,确认类型与规范无误。

## 关键改动速查

- `src/views/DemoView.vue` / `src/views/CommonDebugView.vue`:`.actions` 整行块并入方法/URL 行,加 `data-testid="request-actions"`,发送按钮置于最左。
- `src/style.css`:`.layout` `1fr 1fr` → `minmax(0, 1fr) minmax(0, 1fr)`;`.panel` 加 `min-width: 0`。
