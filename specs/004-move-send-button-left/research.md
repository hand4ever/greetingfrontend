# Research: 移动发送按钮至左侧并消除页面抖动

**Feature**: 004-move-send-button-left | **Date**: 2026-07-14

## 现状核实(R0)

- 两个联调视图(`DemoView.vue`、`CommonDebugView.vue`)请求面板结构完全一致:顶部为独立 `<div class="actions">` 整行块容纳「发送」按钮,其后依次为接口列表、方法/URL 行、请求头、请求体、保存行、已保存列表。
- 布局栅格(`.layout`)为 `display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; align-items: start`。
- 右侧响应面板空状态显示 `.placeholder` 短文本;响应渲染后显示 `status-bar` + 响应头 + 响应体(`.code-area.readonly`,`max-height: 320px; overflow: auto`)。
- 现有测试 `DemoView.spec.ts` / `CommonDebugView.spec.ts` 含断言「send 在 endpoint 之前(顶部)」,将在本次改造后失效,需更新。

## 决策(R1–R4)

### R1 — 发送按钮靠左(满足 FR-001 / FR-005)

将顶部独立 `.actions` 块合并进「方法 + URL」所在的 `.field.row`,作为该行**最左侧第一个子元素**:

```html
<div class="field row request-actions" data-testid="request-actions">
  <button type="button" data-testid="send" class="primary-btn" :disabled="loading" @click="send">
    {{ loading ? '发送中…' : '发送' }}
  </button>
  <select v-model="method" data-testid="method" class="method-select">…</select>
  <input v-model="url" data-testid="url" class="url-input" placeholder="…" />
</div>
```

- `.field.row` 已为 `display:flex; align-items:center; gap:0.5rem`,`.method-select { flex: 0 0 90px }`、`.url-input { flex: 1; min-width: 0 }`,因此按钮天然左对齐、紧凑,URL 输入占满剩余宽度。
- 原方法行上方的 `<label class="field-label">方法</label>` 随合并移除(下拉自带 GET/POST 语义,无测试依赖该 label)。
- 按钮文案、加载态、`:disabled="loading"` 完全保留 → FR-005 满足。
- 接口列表、请求头、请求体、保存、已保存等控件顺序与功能不变。

### R2 — 右侧占位与最终宽度不变(满足 FR-002 / FR-003)

抖动根因:`.layout` 用 `1fr 1fr`,而 CSS Grid 的 `1fr` 轨道隐含最小尺寸为 `min-content`。当响应体含较长不可断字符串时,右列内容会撑大轨道、挤压左列,导致顶部导航与面板发生横向位移。

修复:

```css
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); /* 原为 1fr 1fr */
  gap: 1.5rem;
  align-items: start;
}
.panel { /* 增加 */ min-width: 0; }
```

- `minmax(0, 1fr)` 使两列最小可为 0,轨道宽度仅由 `1fr` 均分决定 → 左右恒各 50%,不受内容宽窄影响。
- `.panel { min-width: 0 }` 允许面板内部内容(`.code-area` 已有 `word-break: break-all; white-space: pre-wrap`)正常换行收缩,不撑大列。
- `.placeholder` 本就是跨满面板宽度的块级元素,空状态与响应态面板宽度一致 → 占位空间天然被保留(A2/A3)。
- 结果:「空状态 → 加载中 → 响应完成」全程面板宽度恒定,顶部导航与面板零横向位移 → FR-003 满足。

### R3 — 两套控制台一致(满足 FR-004)

`DemoView` 与 `CommonDebugView` 应用完全相同的 R1/R2 改造;二者本就结构一致,改造后同样一致。

### R4 — 测试策略(满足 SC-001~SC-004 的可验证性)

jsdom 不计算真实布局,无法断言像素级「无横向位移」。采用两类可验证代理:

1. **结构断言(组件测)**:新增 `data-testid="request-actions"`;断言该行内 `send` 出现在 `method` 之前(按钮在操作行左侧)。更新失效的「send 在 endpoint 之前」断言。
2. **CSS 契约断言(style.spec.ts 扩展)**:读取 `src/style.css`,断言 `.layout` 的 `grid-template-columns` 含 `minmax(0, 1fr)`(即列宽稳定、不随内容变化),作为 FR-002/FR-003 的静态代理。
3. **回归断言**:既有「发送 → 右侧显示响应 / 业务错误 / 网络错误 / 非法 JSON / 手动构造」测试继续有效(`send`/`method`/`url` 等 `data-testid` 均保留)。

## 风险与边界

- 窄屏(≤820px,`.layout` 变 `1fr` 单列):发送按钮仍左对齐;单列下无横向抖动,边界用例满足。
- 加载态按钮文案由「发送」变「发送中…」宽度略增:URL 输入 `flex:1` 自适应收缩,整行宽度 = 面板宽度固定,无页面级位移。
- 超长响应体:`.code-area.readonly` 内部 `max-height:320px; overflow:auto` 滚动,面板宽度不变。
