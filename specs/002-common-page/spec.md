# Feature Specification: Common 系统信息页

**Feature Branch**: `002-common-page`

**Created**: 2026-07-14

**Status**: Draft

**Input**: User description: "扫描后端项目，将 common 路由里的接口参照 demo 的前端页面实现一遍"

## Clarifications

### Session 2026-07-14

- Q: Common 前端实现在规格中如何归属? → A: 独立新特性,新建规格 `002-common-page`;不扩展 `001-demo-api-console`。
- Q: Common 页面与共享顶部导航的边界? → A: 共享顶部导航(`App.vue` 的 `Demo 联调` + `系统信息` 两个 `router-link`)随 `002` 一同落地,在 `002` 规格中描述 `App.vue` 导航改动。
- Q: Common 页面要实现哪些接口? → A: 全部 3 个只读 `GET` 接口(version / changelog / setting),统一在 CommonView 展示。

## User Scenarios & Testing *(mandatory)*

<!--
  用户故事按优先级排序,每个故事可独立测试。
-->

### User Story 1 - 查看系统版本信息 (Priority: P1)

开发者打开 greeting 前端的「系统信息」独立页面,页面以简体中文展示后端 `GET /common/version` 返回的版本信息(版本号、构建时间、Go 版本)。

**Why this priority**: 这是 common 页最基础的能力,直接对应后端 `common` 路由的核心信息,可独立交付价值。

**Independent Test**: 仅实现本故事即可让开发者打开页面看到版本号、构建时间、Go 版本三项信息。

**Acceptance Scenarios**:

1. **Given** 开发者已打开系统信息页面, **When** 页面加载完成, **Then** 页面以简体中文展示版本号、构建时间、Go 版本。
2. **Given** 后端 `GET /common/version` 返回数据, **When** 数据到达, **Then** 三项字段均正确映射并展示(字段名按后端契约 `version` / `build_time` / `go_version`)。

---

### User Story 2 - 查看更新日志 (Priority: P1)

开发者在系统信息页面查看后端 `GET /common/changelog` 返回的更新日志列表,每条包含日期与内容,按时间顺序展示。

**Why this priority**: 与版本信息同为"系统信息"核心内容,可独立交付。

**Independent Test**: 仅实现本故事即可让开发者看到按日期排列的更新日志列表(日期 + 内容)。

**Acceptance Scenarios**:

1. **Given** 页面已加载, **When** changelog 数据返回, **Then** 以列表形式逐条展示,每条含日期与内容。
2. **Given** changelog 为空数组, **When** 数据返回, **Then** 展示"暂无更新日志"之类的友好空态提示。

---

### User Story 3 - 查看系统配置 (Priority: P1)

开发者在系统信息页面查看后端 `GET /common/setting` 返回的配置项列表,每项含键、值、描述,以表格形式展示。

**Why this priority**: 与版本、日志共同构成完整的"系统信息"视图,可独立交付。

**Independent Test**: 仅实现本故事即可让开发者看到配置表格(键 / 值 / 描述)。

**Acceptance Scenarios**:

1. **Given** 页面已加载, **When** setting 数据返回, **Then** 以表格展示每一项(键、值、描述)。
2. **Given** 某配置项的 `value` 为数值(如 `server_port`), **When** 数据返回, **Then** 值被正确展示(前端需兼容字符串与数值)。

---

### User Story 4 - 加载失败时在界面提示错误 (Priority: P2)

当任一接口请求失败(网络错误、超时,或后端业务错误 `code !== 0`)时,页面以醒目方式展示错误信息,不静默失败;并提供「重新加载」入口。

**Why this priority**: 错误可见性是项目宪法(Principle II)的硬性要求,任何请求路径都必须上屏反馈。

**Independent Test**: 模拟某一接口失败,验证错误区出现且「重新加载」可恢复。

**Acceptance Scenarios**:

1. **Given** 页面加载中某接口返回业务错误(`code !== 0`), **When** 响应返回, **Then** 页面以醒目样式展示错误消息,而非空白或静默。
2. **Given** 后端不可达或请求超时, **When** 请求失败, **Then** 页面展示连接/超时错误信息。
3. **Given** 错误已展示, **When** 点击「重新加载」, **Then** 重新发起请求,成功后错误区被正常内容替换。

---

### User Story 5 - 顶部导航在 Demo 与系统信息间切换 (Priority: P3)

开发者通过页面顶部导航,在「Demo 联调」(001)与「系统信息」(002)两个独立页面间切换;当前所在页的导航项高亮。

**Why this priority**: 这是 `002` 规格明确包含的 `App.vue` 共享导航改动,使 common 页可被访问,但非数据本身的核心。

**Independent Test**: 在系统信息页点击「Demo 联调」可跳转,且当前页导航项高亮。

**Acceptance Scenarios**:

1. **Given** 开发者在系统信息页, **When** 点击顶部「Demo 联调」, **Then** 路由跳转到 `/demo`,且「Demo 联调」高亮。
2. **Given** 开发者在 Demo 页, **When** 点击顶部「系统信息」, **Then** 路由跳转到 `/common`,且「系统信息」高亮。

---

### Edge Cases

- 后端不可达 / 请求超时:页面展示连接错误,「重新加载」可重试;不展示半成品或空白。
- 业务错误(`code !== 0`):按宪法要求抛出异常并上屏,不静默吞掉。
- `setting.value` 为数值类型(如端口号):前端兼容字符串 / 数值,正确渲染。
- `changelog` 为空数组:展示空态提示,不报错。
- `setting` 为空数组:表格展示空态提示。
- 加载中:展示 loading 态,禁用「重新加载」避免重复请求。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 提供一个独立的「系统信息」页面(独立路由 `/common`),作为 greeting 前端的一部分。
- **FR-002**: 页面 MUST 以简体中文展示所有用户可见文本(标题、按钮、提示、错误等),符合项目中文界面约定(宪法 Principle VII)。
- **FR-003**: 页面 MUST 经集中式 API 客户端(`src/services/api.ts`)调用 `GET /common/version` 并展示版本号、构建时间、Go 版本(字段名按后端契约 `version` / `build_time` / `go_version`)。
- **FR-004**: 页面 MUST 经集中式 API 客户端调用 `GET /common/changelog` 并展示更新日志列表(每条含 `date` / `content`)。
- **FR-005**: 页面 MUST 经集中式 API 客户端调用 `GET /common/setting` 并展示配置表格(每项含 `key` / `value` / `description`);`value` 兼容字符串与数值。
- **FR-006**: 三个接口请求 MUST 全部经由集中式 API 客户端(`src/services/api.ts`),组件不得直接发起 HTTP 请求(宪法 Principle II)。
- **FR-007**: 每个接口请求 MUST 包含错误处理并反馈到 UI;当 `code !== 0` 或网络失败时抛出异常并展示错误,禁止静默失败(宪法 Principle II)。
- **FR-008**: 页面 MUST 提供「重新加载」入口,可重新发起三个接口请求并刷新展示。
- **FR-009**: 后端返回数据的字段名 MUST 保持后端契约原样(如 `build_time`、`go_version`),仅在展示时翻译为中文标签。
- **FR-010**: 前端 MUST 按"types → services → composable → view"的分层组织实现(参照 demo 页面架构):领域类型放 `src/types/common.ts`,服务函数放 `src/services/common.ts`,状态控制放 `src/composables/useCommon.ts`,视图放 `src/views/CommonView.vue`。
- **FR-011**: `App.vue` MUST 提供共享顶部导航,以 `router-link` 形式串联「Demo 联调」(`/demo`)与「系统信息」(`/common`),并对当前路由高亮。
- **FR-012**: 新功能 MUST 附带组件测试(Vitest + Vue Test Utils),覆盖渲染、错误展示、重新加载恢复等场景(宪法 Principle IV)。

### Key Entities *(include if feature involves data)*

- **版本信息 (VersionInfo)**: `GET /common/version` 的响应,含 `version`(版本号)、`build_time`(构建时间)、`go_version`(Go 版本)。
- **更新日志条目 (ChangelogEntry)**: `GET /common/changelog` 数组元素,含 `date`(日期)、`content`(内容)。
- **配置项 (SettingItem)**: `GET /common/setting` 数组元素,含 `key`(键)、`value`(值,字符串或数值)、`description`(描述)。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 开发者打开 `/common`,在 2 次点击内(进入页面即见)看到版本、更新日志、配置三类信息。
- **SC-002**: 任一接口返回错误时,错误区在响应返回后立即(< 1 秒感知)可见,且「重新加载」可恢复。
- **SC-003**: 100% 的用户可见文本为简体中文;后端字段名保持契约原样。
- **SC-004**: 在常见桌面分辨率下,无需横向滚动即可同时查看版本、日志、配置。
- **SC-005**: 后端 `common` 路由的 3 个接口(version / changelog / setting)均被前端覆盖并可正常展示。

## Assumptions

- greeting 后端 `common` 路由提供 3 个只读 `GET` 接口:`/common/version`、`/common/changelog`、`/common/setting`,基址由 `VITE_API_BASE_URL` 配置,默认 `http://localhost:1323`(见宪法 Principle II)。
- 后端采用统一响应信封(`code` 区分成功/失败,`code === 0` 成功);前端在 `code !== 0` 时抛出 `ApiError` 并上屏(见 `src/services/api.ts`)。
- `setting.value` 可能为字符串或数值(如 `server_port` 为数值);前端展示需兼容两种类型。
- 本特性为 `001-demo-api-console` 之外的独立新特性,但其共享顶部导航改动写入本规格(澄清 Q2-A)。
- 网络连通性与 CORS 由 greeting 后端负责,前端假定接口在配置基址下可达(见宪法 Constraints)。
- localStorage 不用于本特性的数据(系统信息以后端为权威来源,见宪法 Principle VIII);本特性无需持久化。
