# UI Contract: Common 系统信息页

**Feature**: `002-common-page` | **Date**: 2026-07-14

## Layout

- **Route**: `/common`(独立路由,经 `vue-router`)。
- **Entry**: 顶部共享导航(`App.vue`)`Demo 联调`(`/demo`) 与 `系统信息`(`/common`) 两个 `router-link`,当前路由项高亮(`.router-link-active`)。
- **Page structure** (`CommonView.vue`):
  1. 标题「系统信息」+ 右上角「重新加载」按钮(loading 时禁用)。
  2. 版本信息卡片:以「键:值」形式展示 版本号 / 构建时间 / Go 版本(标签中文,字段值原样)。
  3. 更新日志区块:列表,每条 `日期  内容`;空数组显示「暂无更新日志」。
  4. 系统配置区块:表格(配置键 / 值 / 描述);空数组显示「暂无配置」;`value` 兼容字符串/数值。
  5. 错误态:任一接口失败时在页面醒目区域展示错误信息,「重新加载」可恢复。

## Language

- 所有用户可见文本为**简体中文**(Principle VII)。
- 后端字段名/键(`build_time`、`go_version`、`app_name`、`server_port` 等)保持原样,仅展示标签翻译。

## Interaction States

| 状态 | 表现 |
|------|------|
| loading | 加载态提示;「重新加载」禁用 |
| ready | 三类信息正常渲染 |
| error | 醒目错误区 + 可点击「重新加载」 |

## Visual Reference (classes)

- `.top-nav` / `.nav-link` / `.nav-link.router-link-active`(导航)
- `.common-view` / `.common-head` / `.reload-btn` / `.kv` / `.changelog` / `.settings`(信息页)
- 复用全局 `.card` / `.error` 风格(见 `src/style.css`)

## Accessibility / Responsiveness

- 常见桌面分辨率下无需横向滚动即可同屏查看三类信息(对应 SC-004)。
- 「重新加载」为原生 `<button>`,具备禁用态。
