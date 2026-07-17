# 数据模型(Data Model): 管理后台界面架构(006)

Phase 1 输出。本特性为前端布局/视觉,无后端实体;以下为前端侧的关键数据结构。

## 1. 模块注册表(Module Registry)

集中式配置(`src/config/modules.ts`),由侧边栏与路由共享。

```ts
// 模块定义:外壳的唯一事实源
export interface ModuleDef {
  id: string            // 稳定标识,如 'demo' / 'common'
  name: string          // 中文显示名(侧边栏 + 顶部栏),如 'Demo 联调'
  icon: string          // 图标标识(见下方图标约定)
  path: string          // 路由路径,如 '/demo'(不含尾斜杠)
  component: () => Promise<typeof import('*.vue')> // 懒加载组件
  // 可选:默认进入该模块时预选的接口 id(当前仅 demo 用)
  defaultEndpointId?: string
}

export const modules: ModuleDef[] = [
  {
    id: 'demo',
    name: 'Demo 联调',
    icon: 'flask',
    path: '/demo',
    component: () => import('@/views/DemoView.vue'),
    defaultEndpointId: 'welcome',
  },
  {
    id: 'common',
    name: 'Common 联调',
    icon: 'plug',
    path: '/common',
    component: () => import('@/views/CommonDebugView.vue'),
  },
]
```

**约束**:
- `id` 全局唯一;`path` 全局唯一且以为 `/` 开头。
- 新增模块:仅向 `modules` 追加一项,外壳与路由自动包含(FR-008、SC-006)。
- 顺序即侧边栏展示顺序。

**图标约定(icon)**: 使用内联 SVG 或字体图标键名(如 `'flask'`、`'plug'`)。一期采用轻量内联 SVG,避免引入图标字体依赖(符合 YAGNI)。

## 2. 路由与模块关系(Route ↔ Module)

- 每条 `ModuleDef` 生成一条 Vue Router 记录:`{ path, name: id, component, meta: { title: name } }`。
- `/` → `redirect: modules[0].path`(默认进 demo)。
- `route.meta.title` 用于顶部栏动态显示当前模块中文名(澄清 B)。

**状态/转换**: 无业务状态机;导航为单向路由切换,URL ↔ 侧边栏高亮双向一致(澄清 B)。

## 3. EndpointDef 扩展(欢迎接口)

复用 `src/types/api.ts` 的 `EndpointDef`,扩展两个可选字段以承载 welcome:

```ts
export type EndpointKind = 'api' | 'welcome'

export interface EndpointDef {
  id: string
  name: string
  method: HttpMethod
  path: string
  description: string
  defaultParams?: Record<string, string | string[]>
  defaultBody?: unknown
  defaultHeaders?: Record<string, string>
  // [新增] 接口种类:默认 'api';'welcome' 为前端静态欢迎语,不请求后端
  kind?: EndpointKind
  // [新增] welcome 接口展示的欢迎语句(纯前端,无需后端)
  welcomeMessage?: string
}
```

`demoEndpoints.ts` 追加首项:

```ts
{
  id: 'welcome',
  name: '欢迎',
  method: 'GET',
  path: '/',                 // 占位,不会真正请求
  description: '进入 Demo 联调的欢迎语',
  kind: 'welcome',
  welcomeMessage: '欢迎使用 Greeting 管理后台 Demo 联调模块。\n左侧选择接口或手动构造请求,点击「发送」即可联调后端服务。',
}
```

**验证规则**:
- `kind === 'welcome'` 时,`welcomeMessage` 必填;`selectEndpoint` 不发起请求。
- welcome 不进入 `scan()` 的"新增接口"比对(边界情况已声明不计入扫描)。

## 4. 响应模型(ApiResult)复用

welcome 的展示复用既有 `ApiResult`(`src/types/api.ts`),合成如下,直接走响应区渲染管线:

```ts
{
  ok: true,
  status: 200,
  statusText: 'OK',
  headers: {},
  body: null,
  rawBody: welcomeMessage,   // 多行中文欢迎语
  durationMs: 0,
  error: null,
}
```

**理由**: 不新增渲染分支,沿用 `DemoView` 响应面板的 `result.rawBody` 展示。

## 5. 实体关系总览

```text
ModuleDef (modules.ts)
   │ 生成
   ├──> Sidebar 项 (AdminSidebar.vue, 高亮当前)
   ├──> Router 记录 (router/index.ts, meta.title = 中文名)
   └──> Topbar 当前名 (AdminTopbar.vue, 读 route.meta.title)

DemoView
   └── useApiDebug(demoEndpoints)
         └── EndpointDef('welcome', kind:'welcome') → 合成 ApiResult → 响应区
```

无跨模块共享状态(宪法 Principle VI / YAGNI:不引入 Pinia)。
