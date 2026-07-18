# 技术研究(Research): 管理后台导航二级菜单重构

**日期(Date)**: 2026-07-18 | **关联(Related)**: [plan.md](./plan.md)

## 研究项 1: 二级子菜单导航架构

**决策(Decision)**: 扩展 `ModuleDef` 接口，增加 `children: SubmenuItem[]` 字段，在 `AdminSidebar.vue` 中渲染手风琴式嵌套菜单。

**理由(Rationale)**:
- `modules.ts` 已作为路由和导航的单一数据源，扩展该接口是最小改动路径
- 手风琴模式（`ref<string | null>` 记录当前展开的模块 ID）只需一个响应式变量，无需引入额外状态管理库
- sb-admin-2 模板 CSS 已包含 `.collapse` 和 Bootstrap accordion 样式类，可直接复用过渡动画

**考虑过的替代方案(Alternatives Considered)**:
- **Pinia store 管理展开状态**: 过度设计，单页面 SPA 中用 `ref` 即可，不需要全局 store
- **每个子菜单路由独立**: 路由上可行，但会导致模块切换时失去当前位置感知
- **使用 Vue `<Transition>` 自定义动画**: 增加复杂度，sb-admin-2 内置动画已满足需求

**实现要点**:
```typescript
// ModuleDef 扩展
interface ModuleDef {
  id: string
  name: string
  icon: string
  path: string
  children: SubmenuItem[]  // NEW
}

interface SubmenuItem {
  id: string          // 对应 EndpointDef.id
  name: string        // 子菜单显示名
  endpointId: string  // 关联的端点 ID
  path: string        // /module/endpoint 格式
}
```

---

## 研究项 2: 更新日志表格组件设计

**决策(Decision)**: 创建独立组件 `ChangelogTable.vue`，`onMounted` 时自动调用 `GET /common/changelog`，使用纯 CSS 实现美化表格。

**理由(Rationale)**:
- 与调试面板（需要用户手动发送）模式不同，changelog 是纯数据展示页
- 独立组件便于单独测试和样式隔离
- 纯 CSS 美化（斑马条纹、hover、圆角、阴影）无需第三方表格库，符合 YAGNI 原则
- 后端接口已验证可用，返回 6 条 `{ date, content }` 记录

**考虑过的替代方案(Alternatives Considered)**:
- **使用 Element Plus / Vuetify 表格组件**: 引入重量级 UI 库，违反极简原则，且与 sb-admin-2 模板冲突
- **在现有 DemoView 内嵌表格**: 混合两种页面模式（调试面板+数据表格）会导致代码复杂化
- **使用 AG Grid / VxeTable**: 功能过剩，changelog 数据无需排序/筛选/分页

**接口验证结果** (`curl http://localhost:1323/common/changelog`):
```json
{
  "code": 0,
  "data": [
    { "date": "2026-07-15", "content": "Migrate to MySQL-only database architecture" },
    { "date": "2026-07-15", "content": "Add MySQL CRUD endpoints (/demo/usr)" },
    ...
  ],
  "trace_id": "...",
  "cost": "12.875µs"
}
```

---

## 研究项 3: 控制台调试信息输出

**决策(Decision)**: 在 `main.ts` 中异步加载 `deploy-info.json`，通过 `console.group` + `console.log` 格式化输出。

**理由(Rationale)**:
- `deploy-info.json` 在之前功能中已包含 `version`、`timestamp`、`git` 字段，可直接复用
- `console.group` 提供清晰的分组展示，不干扰其他控制台输出
- 异步加载 + try/catch 确保文件加载失败不阻塞应用渲染
- 输出时机选择在 `createApp().mount()` 之后，确保 DOM 优先渲染

**考虑过的替代方案(Alternatives Considered)**:
- **Vite `define` 注入构建时变量**: 仅在 build 时有效，dev 模式下 `npm run dev` 无法获取到版本信息
- **在 `App.vue` 的 `onMounted` 中输出**: 输出时机会晚于模块渲染，但影响微小；`main.ts` 更早执行，更符合"页面加载后立即可见"的要求

---

## 研究项 4: 扫描/保存/清除功能移除

**决策(Decision)**: 从 `useApiDebug.ts` 中移除 `scan()`、`saveCurrent()`、`clearEndpoint()` 及其相关状态（`savedRequests`、`scanning`、`scanError`、`newEndpointIds`），从视图中移除对应 UI 元素。

**理由(Rationale)**:
- 规格明确要求移除所有扫描、保存、手动构造功能
- 移除方法的同时移除关联的 `ref` 状态，保持代码整洁
- `storage.ts` 中 `SavedRequest` 接口和 `getSavedRequests()`/`saveRequest()`/`deleteSavedRequest()` 同步移除，避免死代码

**影响范围**:
| 文件 | 移除内容 |
|------|----------|
| `useApiDebug.ts` | `scan()`, `saveCurrent()`, `loadSaved()`, `removeSaved()`, `clearEndpoint()` 方法；`savedRequests`, `scanning`, `scanError`, `newEndpointIds` 状态 |
| `api.ts` | `scanBackendApis()` 函数（如果没有其他调用方） |
| `storage.ts` | `SavedRequest` 接口；`getSavedRequests()`, `saveRequest()`, `deleteSavedRequest()` 函数 |
| `DemoView.vue` | 扫描按钮、保存请求区域、清除选择按钮 |
| `CommonDebugView.vue` | 扫描按钮、保存请求区域、清除选择按钮 |

---

## 研究项 5: 一级菜单 hover 视觉增强

**决策(Decision)**: 在 `style.css` 中覆盖 sb-admin-2 默认的 `.sidebar .nav-link:hover` 背景色，使用 `rgba(255,255,255,0.25)` 替代默认的 `rgba(255,255,255,0.1)`。

**理由(Rationale)**:
- sb-admin-2 使用 `bg-gradient-primary`（深蓝色渐变）作为侧边栏背景色
- 默认 hover 背景 `rgba(255,255,255,0.1)` 透明度太低，视觉变化不明显
- 提升到 `0.25` 后，背景亮度对比度提升约 2.5x，满足 "30% 以上对比度提升" 的可衡量要求
- 纯 CSS 覆盖，无需修改模板文件
- 对折叠状态（`.toggled`）下的 hover 也同样生效

**考虑过的替代方案(Alternatives Considered)**:
- **修改 sb-admin-2.css 源文件**: 升级模板时会丢失修改，不推荐
- **使用 CSS 变量 `var(--sb-hover-bg)`**: sb-admin-2 不提供此变量，需额外定义
- **使用 `filter: brightness(1.3)`**: 会影响文字和图标渲染，不推荐

---

## 研究项 6: 子菜单路由生成

**决策(Decision)**: 在路由中为每个模块 `children` 生成子路由，每个子路由指向对应端点预设，通过 `props` 或 composable 参数传递端点 ID。

**理由(Rationale)**:
- Vue Router 原生支持嵌套路由（children），与二级菜单结构天然匹配
- 每个子路由对应独立 URL（如 `/test/changelog`、`/common/version`），支持直接访问和刷新
- 导航守卫 `router.beforeEach` 可处理默认重定向（模块主路径 → 第一个子菜单）
- 子路由的 `meta` 中存储端点 ID，视图组件通过 `route.meta.endpointId` 自动选中对应端点

**路由结构设计**:
```typescript
// Generated from modules.ts
{
  path: '/test',
  redirect: '/test/changelog',
  children: [
    { path: 'changelog', component: ChangelogTable, meta: { title: '更新日志', endpointId: 'common-changelog' } }
  ]
},
{
  path: '/common',
  redirect: '/common/version',
  children: [
    { path: 'version', component: SubDebugView, meta: { title: '系统版本', endpointId: 'common-version' } },
    { path: 'setting', component: SubDebugView, meta: { title: '系统配置', endpointId: 'common-setting' } }
  ]
}
```

---

## 研究项 7: 类型安全与测试策略

**决策(Decision)**: 新增 `ChangelogEntry` 类型，移除 `EndpointKind = 'welcome'`。测试覆盖：AdminSidebar 子菜单交互、ChangelogTable 数据加载、useApiDebug 功能移除验证。

**理由(Rationale)**:
- `ChangelogEntry` 类型确保表格渲染类型安全
- `welcome` kind 移除后，调试面板逻辑更简洁（不再需要 `if kind === 'welcome'` 分支）
- 测试重点在交互变化（子菜单展开/折叠）和新增组件（表格渲染），符合规格的"无回归缺陷"要求
