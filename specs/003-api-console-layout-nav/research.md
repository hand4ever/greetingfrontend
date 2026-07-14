# Research: 联调页面布局与导航优化

**Feature**: `003-api-console-layout-nav` | **Date**: 2026-07-14

本特性为前端布局/导航优化,无未决的架构性未知项;研究聚焦于**如何最大化复用现有联调逻辑**,避免重写。

## R1. Common 联调如何复用 Demo 联调逻辑

- **Decision**: 复用现有的通用状态控制器 `useDemoDebug`(`composables/useDemoDebug.ts`)与通用执行器 `sendRequest`(`services/api.ts`);通过参数化其预置端点列表来支持 Common 联调,不重写联调逻辑。
- **Rationale**: `useDemoDebug` 除硬编码 `demoEndpoints` 外,所有逻辑(构造请求、校验 JSON 体、发送、保存/载入 localStorage、解析响应与错误)均为通用,对任意 greeting 后端接口适用。Common 仅需一份不同的预置端点集合。复制整套控制器(~150 行)违反 YAGNI 与 Principle VI。
- **Alternatives considered**:
  - 复制 `useDemoDebug` 为 `useCommonDebug`(直接拷贝):最快但重复 ~150 行,后续两处逻辑需同步维护,已否决。
  - 提取通用控制器 `useApiDebug(endpoints)`,`useDemoDebug`/`useCommonDebug` 各传不同预置列表:选中。改动最小且消除重复。
- **落地形态**: 将 `useDemoDebug` 重构成通用 `useApiDebug(endpoints: EndpointDef[])`(同文件或独立文件),`useDemoDebug = () => useApiDebug(demoEndpoints)`,新增 `useCommonDebug = () => useApiDebug(commonEndpoints)`。

## R2. Common 预置端点集合的来源与内容

- **Decision**: 新增 `src/config/commonEndpoints.ts`,预置 common 路由的 3 个只读接口:`GET /common/version`、`GET /common/changelog`、`GET /common/setting`;沿用 `EndpointDef` 类型(当前定义于 `src/config/demoEndpoints.ts`,需提升为共享类型或在该文件内导入复用)。
- **Rationale**: 与 Demo 联调体验一致(开箱即用看到可点接口),且保留手动构造任意请求的能力(控制器不限制 URL),符合 clarify Q3=A 的结论。
- **Alternatives considered**:
  - 不在 Common 预置、仅手动构造:削弱"像 demo 那样"的开箱体验,已否决。
  - 仅预置、禁止手动构造:降低灵活性,与 Demo 不符,已否决。

## R3. 顶部导航"保持不动"的实现方式

- **Decision**: 将 `App.vue` 的 `.top-nav`(当前 `display:flex; margin-bottom`)改为 `position: sticky; top: 0; z-index` 并补背景色/底部边界,使其在页面切换与滚动时吸顶固定;`.app` 容器无需改为 fixed 布局。
- **Rationale**: `sticky` 是纯 CSS 方案、零 JS、对现有路由结构与 DOM 影响最小,且天然在路由切换(仅 `<router-view>` 内容变化)时保持不动。当前导航位于 `.app` 内、`<router-view>` 之外,路由切换本不重挂载导航,跳动源于缺少吸顶定位;加 `sticky` 即可消除。
- **Alternatives considered**:
  - `position: fixed` + 为内容加 padding-top:可行但需处理偏移与窄屏换行,复杂度更高,已否决。
  - 拆分独立布局组件包裹 router-view:`YAGNI`,本特性无需,已否决。
- **注意**: 新增第三项「Common 联调」后,窄屏下导航可能换行;`sticky` 仍保证整行吸顶,换行不会导致位移(符合 FR-005/FR-006)。

## R4. 路由与导航项如何组织

- **Decision**: 沿用既有 `vue-router`(`createWebHistory`),新增 `{ path: '/common/debug', name: 'common-debug', component: CommonDebugView }`;`App.vue` 顶部新增第三个 `router-link`「Common 联调」指向 `/common/debug`;`/common` 仍为系统信息页(CommonView 不变)。
- **Rationale**: 符合 clarify Q1=C(独立路由 + 顶部新增第三项)。`vue-router` 已在 002 引入,属 Vue/Vite 生态(Principle III)。

## 结论

所有技术未知项已解决,无 NEEDS CLARIFICATION 遗留。设计可进入 Phase 1(data-model / contracts / quickstart)。
