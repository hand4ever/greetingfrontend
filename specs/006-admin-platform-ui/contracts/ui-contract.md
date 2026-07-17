# UI 契约(UI Contract): 管理后台界面架构(006)

Phase 1 输出。面向前端应用,契约描述外壳的行为与界面约定(非 HTTP API)。

## 1. 路由契约(Route Contract)

| 路径 | 名称(name) | 模块 | 顶部栏标题(meta.title) | 说明 |
|------|-----------|------|------------------------|------|
| `/` | — | — | — | 重定向到 `modules[0].path`(默认 `/demo`) |
| `/demo` | `demo` | Demo 联调 | `Demo 联调` | 渲染 `DemoView`;进入时默认选中 `welcome` 接口 |
| `/common` | `common` | Common 联调 | `Common 联调` | 渲染 `CommonDebugView` |

- 直接访问任意模块路径:外壳加载并定位到该模块(FR-009 / US1 验收 3)。
- 切换模块:仅 `router-view` 内容变更,无整页刷新(FR-003 / 澄清 B)。
- 新增模块:在 `modules.ts` 追加即自动获得路由,无需改 `router/index.ts`(FR-008)。

## 2. 侧边栏契约(Sidebar Contract)

- 数据来源:`modules` 注册表,按数组顺序渲染。
- 每项:`图标(icon)` + `中文名(name)`。
- 当前模块:应用 `router-link-active` / `router-link-exact-active` 类高亮(FR-002 / 澄清 B)。
- 点击:触发路由切换,URL 同步更新。
- 默认不折叠(窄屏折叠为加分项,一期不强制)。

## 3. 顶部栏契约(Topbar Contract)

- 左侧/品牌区:固定平台标题「Greeting 管理后台」(中文,常量)。
- 右侧/当前模块区:动态显示 `route.meta.title`(当前模块中文名)(FR-001 / 澄清 B)。
- 示例:处于 demo 时显示「Demo 联调」;处于 common 时显示「Common 联调」。

## 4. 主内容区契约(Content Area Contract)

- 由 `<router-view />` 渲染当前模块组件。
- demo / common 模块内保留既有联调能力(接口列表、请求编辑、发送、响应、扫描、新增标记)(FR-004/005)。
- 视觉:卡片化内容、浅色背景、合理留白(sb-admin-2 风格,FR-007)。

## 5. 欢迎接口契约(Welcome Endpoint Contract)

- 标识:`id = 'welcome'`,`kind = 'welcome'`。
- 触发:进入 `/demo` 时(若尚无选中接口)自动 `selectEndpoint('welcome')`。
- 行为:`useApiDebug` 命中 `kind === 'welcome'` 时**不发起 HTTP 请求**,在响应区渲染 `welcomeMessage`(合成 `ApiResult`,`ok: true`,`status: 200`)。
- 文案:简体中文欢迎语句(见 `data-model.md` 第 3 节)。
- 不计入 `scan()` 的后端接口扫描与"新增"标记(边界情况)。

## 6. 视觉风格契约(Visual Contract,参照 sb-admin-2)

- 浅色主题:侧边栏浅灰/白底、深色文字;主区白底卡片。
- 卡片化:`panel` / `card` 圆角、轻阴影、分区内边距。
- 留白:模块间距与内边距合理,桌面视口无横向滚动(SC-005)。
- 中文:所有可见文案简体中文(技术字符串除外)(FR-006 / SC-002)。
- 引入官方 sb-admin-2 模板资源(Bootstrap 5 + sb-admin-2.css + 其 HTML/类名结构)以完全参照官方预览页;交互(侧边栏折叠/搜索/用户下拉)用 Vue 实现,不引入 jQuery(见 research.md R2 已更新决策)。

## 7. 无障碍 / 本地化备注

- 侧边栏链接使用 `<router-link>`,原生支持键盘聚焦与 `aria-current`(激活态)。
- 顶部栏模块名通过 `route.meta.title` 取值,避免硬编码重复。
