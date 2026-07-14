# Data Model: 联调页面布局与导航优化

**Feature**: `003-api-console-layout-nav` | **Date**: 2026-07-14

本特性不引入新的持久化数据;所有数据模型均复用现有定义。以下仅记录被本特性引用或新增的实体,以便实现与测试对齐。

## 复用实体(既有,定义位置供参考)

### EndpointDef(预置接口定义)

- 当前定义:`src/config/demoEndpoints.ts`(`EndpointDef` 接口)。本特性需将其提升为共享类型(或在该文件内导出供 `commonEndpoints` 复用)。
- 字段:`id: string`、`name: string`、`method: HttpMethod`、`path: string`、`description: string`、`defaultParams?`、`defaultBody?`、`defaultHeaders?`。
- 校验规则:无额外校验;由控制器在 `selectEndpoint` 时映射到请求表单。

### RequestConfig(待发请求)

- 定义:`src/types/api.ts`。字段:`method: HttpMethod`、`url: string`、`headers?`、`body?`。
- 校验规则:`useApiDebug.validateBody` 在 Content-Type 含 `application/json` 时要求 `body` 为合法 JSON,否则返回客户端错误文案。

### ApiResult(响应结果)

- 定义:`src/types/api.ts`。字段:`ok`、`status`、`statusText`、`headers`、`body`、`rawBody`、`durationMs`、`error: ApiErrorInfo | null`。
- 错误分类(`ApiErrorType`):`network` / `http` / `business` / `client`,统一在右侧面板渲染(沿用 Demo)。

### SavedRequest(已保存请求,localStorage 辅助)

- 定义:`src/services/storage.ts`。字段:`id`、`name`、`method`、`url`、`headers`、`body`。
- 约束:仅辅助复用,命名空间 `greeting.`、schema 版本化;非后端数据来源(Principle VIII)。

## 新增实体

### CommonEndpointPreset(common 预置接口集合)

- 载体:新增 `src/config/commonEndpoints.ts`,导出 `commonEndpoints: EndpointDef[]`。
- 内容:3 个只读 GET 接口(对应 greeting `common` 路由):
  - `version`:`GET /common/version` — 版本信息
  - `changelog`:`GET /common/changelog` — 更新日志
  - `setting`:`GET /common/setting` — 系统配置
- 关系:被 `CommonDebugView` 经 `useCommonDebug` → `useApiDebug(commonEndpoints)` 消费;与 `demoEndpoints` 同构,仅 `path`/文案不同。
- 状态/生命周期:静态前端配置,无运行时状态变化。

## 视图级"实体"(非数据,仅布局契约)

- **顶部导航项(NavItem)**:`{ label: string; to: string }`,共 3 项:`Demo 联调 → /demo`、`系统信息 → /common`、`Common 联调 → /common/debug`。详见 `contracts/ui-layout.md`。
- **Demo 请求面板顺序**:发送按钮 → 接口列表 → 方法/URL → 请求头 → 请求体 → 保存(详见 UI 契约)。
