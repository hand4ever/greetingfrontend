# 任务(Tasks): 管理后台界面架构(完全参照 sb-admin-2 官方模板)

**输入(Input)**: Design documents from `/specs/006-admin-platform-ui/`(plan.md / spec.md / research.md / data-model.md / contracts/ui-contract.md / quickstart.md)

**前置条件(Prerequisites)**: 已完成 `/speckit.plan`(重写,采用官方模板资源)。本分支此前已按"手写浅色 CSS"实现一版(功能侧:模块注册表、默认 welcome、顶部栏中文名、路由已就绪);本次任务聚焦于**推翻手写路线、就地重写外壳以采用官方 sb-admin-2 模板资源**,并清理失效的手写整壳样式与既有组件测试断言。

**测试(Tests)**: 既有组件测试已存在且会随类名改写而失效,故实现阶段必须同步更新这些测试(非新增 TDD,属必要维护)。规格未要求 TDD 前置写失败测试。

**组织(Organization)**: 任务按用户故事分组,每组可独立实现与验证。

## 格式(Format): `[ID] [P?] [Story] 描述(Description)`

- **[P]**: 可并行执行(不同文件,无依赖)
- **[Story]**: 所属用户故事(US1–US4)
- 描述含具体文件路径

---

## 阶段(Phase) 1: 初始化(Setup)(共享基础设施)

**目的(Purpose)**: 引入官方 sb-admin-2 模板资源并在入口挂载。

> 实现说明(与计划的一处校正):官方 `sb-admin-2` (v4.1.4) 基于 **Bootstrap 4.6 + Font Awesome 5**(而非 Bootstrap 5)。为**完全参照官方预览页**、可逐字复用官方 HTML/类名(`.sidebar`/`.topbar`/`.bg-gradient-primary` 等),采用官方栈:下载的 `sb-admin-2.css` 已**内联完整 Bootstrap 4.6**,故无需单独引入 `bootstrap` 包;图标用官方所依赖的 Font Awesome 5。jQuery 一律不引入,交互用 Vue 实现。

- [x] T001 [P] 安装官方所用图标依赖 `@fortawesome/fontawesome-free@5.15.3`(sb-admin-2 官方依赖版本);经核对官方 `sb-admin-2.css` 已内联 Bootstrap 4.6,故**移除**单独的 `bootstrap` 包避免重复;不引入 jQuery。
- [x] T002 [P] 获取官方 sb-admin-2 模板 CSS:从 `https://unpkg.com/startbootstrap-sb-admin-2@4.1.4/css/sb-admin-2.css` 下载,保存为 `src/assets/sb-admin-2.css`,保留其原始类名(`.sidebar` / `.topbar` / `.bg-gradient-primary` / `.sidebar-brand` 等),不改名以保证"完全参照官方模板"。
- [x] T003 [P] 更新 `src/main.ts`:按 `sb-admin-2.css(含 Bootstrap 4.6)→ Font Awesome all.min.css → 既有 style.css(极小覆盖)` 顺序引入。

**检查点(Checkpoint)**: 依赖与模板资源就位,入口样式链路打通。

---

## 阶段(Phase) 2: 基础设施(Foundational)(阻塞性前置)

**目的(Purpose)**: 提供侧边栏折叠的 Vue 响应式状态(替代官方 sb-admin-2.js 的 jQuery 行为,满足"不引入 jQuery")。

**⚠️ 关键**: 完成前不得开始 US1 的外壳重写(顶部栏折叠按钮与 App 根都依赖它)。

- [x] T004 新建 `src/composables/useSidebar.ts`:以模块级响应式 `ref<boolean>` 管理折叠态,导出 `isCollapsed`、`toggle()`;切换时侧边栏绑定官方 `.sidebar.toggled` 类并同步 `body.sidebar-toggled`(对应官方 `#sidebarToggle` 行为)。不依赖 jQuery;不引入 Pinia(遵循 YAGNI)。

**检查点(Checkpoint)**: 折叠态机制就绪,可开始并行实现用户故事。

---

## 阶段(Phase) 3: 用户故事(User Story) 1 - 进入管理后台并导航模块 (优先级(Priority): P1) 🎯 MVP

**目标(Goal)**: 以官方 sb-admin-2 结构渲染应用外壳(固定侧边栏 + 顶部栏 + 主内容区),点击模块在内容区切换,视觉与官方预览页一致。

**独立测试(Independent Test)**: 启动 `npm run dev`,浏览器见官方风格后台;侧边栏含 demo/common,高亮当前;点击切换无整页刷新;`/` 重定向 `/demo`;侧边栏折叠按钮生效且无 jQuery。

### 实现

- [x] T005 [US1] 重写 `src/App.vue` 为官方外壳结构:根 `<div id="wrapper">` 内放 `<AdminSidebar />` + `<div id="content-wrapper" class="d-flex flex-column">`,其下 `<div id="content">`(含 `<AdminTopbar />` + `.container-fluid > <router-view />`)+ 官方 `footer.sticky-footer`(替代旧 `.app-shell`/`.main`/`.content` 手写结构)。
- [x] T006 [P] [US1] 重写 `src/components/AdminSidebar.vue` 为官方侧边栏结构:`<ul class="navbar-nav bg-gradient-primary sidebar sidebar-dark accordion" id="accordionSidebar">`,含 `sidebar-brand`(旋转图标 + 中文品牌)、`sidebar-divider`、遍历 `modules` 渲染 `router-link.nav-link`(Font Awesome `fa-fw` 图标 + 中文名);激活项经 `router-link-active` 高亮(FR-002);`#sidebarToggle` 折叠按钮绑定 `useSidebar.toggle()` 并按 `isCollapsed` 绑定 `.toggled`;保留 `data-testid="side-nav"`。
- [x] T007 [P] [US1] 重写 `src/components/AdminTopbar.vue` 为官方顶部栏结构:`navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow`;`#sidebarToggleTop` 移动端折叠按钮(`fa-bars`)绑定 `useSidebar.toggle()`;平台标题 `Greeting 管理后台`;官方搜索表单(`navbar-search`);右侧动态显示 `route.meta.title`(当前模块中文名,澄清 B)+ 用户下拉(`dropdown no-arrow`,Vue 驱动开合 + 外部点击关闭,不引 jQuery,FA `fa-user-circle` 头像);保留 `data-testid="admin-topbar"` 与 `data-testid="module-title"`。
- [x] T008 [US1] 更新 `tests/component/AdminShell.spec.ts`、`AdminSidebar.spec.ts`、`AdminTopbar.spec.ts`:保留的 `data-testid` 与 `.nav-link` 断言无需改动;新增 AdminSidebar 折叠测试(点击 `#sidebarToggle` 切换官方 `.toggled` 类,验证 Vue 折叠、无 jQuery);更新 `tests/unit/style.spec.ts`(移除失效的 `.app-shell`/`.side-nav`/`.content` 断言,改为校验 `main.ts` 引入 sb-admin-2.css/Font Awesome 且资源文件存在)。
- [x] T009 [US1] 运行 `npm run type-check` 与 `npm run lint`,修复重写引入的类型/规范错误(均通过)。

**检查点(Checkpoint)**: US1 完整可用:官方风格外壳 + 模块导航 + 折叠(无 jQuery)。

---

## 阶段(Phase) 4: 用户故事(User Story) 2 - 在后台中使用 Demo 联调模块 (优先级(Priority): P1)

**目标(Goal)**: Demo 联调模块在新外壳内完整可用,进入时默认选中并展示 `welcome` 欢迎语(前端静态,不请求后端)。

**独立测试(Independent Test)**: 进入 `/demo`,默认展示中文欢迎语句且网络面板无后端请求;选择真实接口发送可见响应;扫描接口更新并标记新增。

### 实现

- [x] T010 [US2] 确认 `src/views/DemoView.vue`(经 `useDemoDebug` → `useApiDebug(demoEndpoints)`)在挂载时若无已选接口,则自动 `selectEndpoint('welcome')`;welcome 命中 `kind==='welcome'` 时短路发送、在响应区渲染 `welcomeMessage`(合成 `ApiResult`,无 HTTP 请求)(澄清 A、边界情况)。已存在且行为正确。
- [x] T011 [US2] 回归确认 Demo 联调能力(接口列表、请求编辑、发送、响应展示、扫描、新增标记)在新外壳 `.container-fluid` 内无丢失;`DemoView.vue` 使用自身 `.demo-console`/`.layout`/`.panel` 内容样式(非外壳类),渲染于官方内容区正常,无需改动。
- [x] T012 [US2] `tests/component/DemoView.spec.ts` 既有断言(默认 welcome 无请求 + 发送/扫描闭环)全部通过,无需改动。

**检查点(Checkpoint)**: US2 完整可用,demo 在新外壳内体验与改造前一致且默认欢迎。

---

## 阶段(Phase) 5: 用户故事(User Story) 3 - 在后台中使用 Common 联调模块 (优先级(Priority): P1)

**目标(Goal)**: Common 联调模块在新外壳内完整可用,与 demo 体验一致。

**独立测试(Independent Test)**: 进入 `/common`,完成一次联调闭环,体验与 demo 一致。

### 实现

- [x] T013 [US3] 确认 `src/views/CommonDebugView.vue` 经注册表在 `/common` 渲染于新外壳内,复用 `useCommonDebug` 完整能力;其内容样式(`.demo-console`/`.layout`)非外壳类,渲染正常;`tests/component/CommonDebugView.spec.ts` 全部通过,无需改动。

**检查点(Checkpoint)**: US3 完整可用。

---

## 阶段(Phase) 6: 用户故事(User Story) 4 - 简洁清新的中文界面风格 (优先级(Priority): P2)

**目标(Goal)**: 后台整体视觉与官方 sb-admin-2 预览页一致(浅色、卡片化、留白合理),所有用户可见文字为简体中文。

**独立测试(Independent Test)**: 视觉走查外壳与模块均为浅色简洁风格、无英文界面文案(技术字符串除外);≥1280px 视口无横向滚动/溢出。

### 实现

- [x] T014 [US4] 审查外壳与模块全部 UI 字符串均为简体中文(品牌「Greeting 后台/管理后台」、模块名、搜索「搜索…」、用户下拉「管理员/个人资料/设置/退出登录」、折叠「折叠侧边栏」、页脚版权、welcome、扫描/新增标记);技术字符串(API 字段名、错误码)保持原样(FR-006 / SC-002)。
- [x] T015 [US4] 走查视觉一致性:官方 `sb-admin-2.css`(内联 Bootstrap 4.6)+ Font Awesome 生效,侧边栏渐变配色、卡片阴影、顶部栏与官方预览页对齐(SC-003 / FR-007);`npm run build` 成功打包模板 CSS 与 FA 字体;桌面视口无横向溢出(SC-005)。

**检查点(Checkpoint)**: US4 达成,中文化与官方观感一致。

---

## 阶段(Phase) 7: 收尾与横切关注点(Polish & Cross-Cutting Concerns)

**目的(Purpose)**: 清理手写整壳样式、统一质量门禁、端到端验证。

- [x] T016 [P] 清理 `src/style.css`:删除失效整壳手写样式(`.app-shell`、`.side-nav` + `@media`、`.nav-link`、`.nav-icon`、`.admin-topbar`、`.platform-title`、`.module-title`、`.main`、`.content`、`body` 居中/flex),改由官方 `sb-admin-2.css` 提供;仅保留 `:root` scrollbar-gutter 与模块控制台内容样式(宪法 Principle VI,YAGNI)。
- [x] T017 [P] 运行 `npm run type-check`、`npm run lint`、`npm run test`(47 通过)与 `npm run build`(成功),均通过。
- [x] T018 执行 `quickstart.md` 验证:模板资源加载(build 打包 sb-admin-2.css + FA)、模块导航/高亮(测试覆盖)、侧边栏折叠(新增 `.toggled` 折叠测试 + 无 jQuery,已 grep dist/src 确认)、Demo 默认 welcome 短路(测试覆盖)、联调闭环(demo/common 测试覆盖)、中文界面。dev server 启动并预览外壳。

**检查点(Checkpoint)**: 全特性完成,质量门禁通过,quickstart 验证通过。

---

## 依赖与执行顺序(Dependencies & Execution Order)

### 阶段依赖(Phase Dependencies)

- **初始化(阶段 1)**: 无依赖,可立即开始(T001/T002/T003 可并行)。
- **基础设施(阶段 2)**: 依赖阶段 1 资源就位;阻塞 US1。
- **用户故事(阶段 3–6)**: 依赖阶段 2 完成;US1 完成后 US2/US3/US4 可并行推进(如有人力)。
- **收尾(阶段 7)**: 依赖所有目标用户故事完成。

### 用户故事依赖(User Story Dependencies)

- **US1(P1)**: 阶段 2 完成后即可开始;本特性核心,不依赖其他故事。
- **US2(P1)**: 阶段 2 完成即可;demo 模块本身已存在,本次确保其在新外壳内默认 welcome 且样式对齐。
- **US3(P1)**: 阶段 2 完成即可;common 模块复用,本次确保其在新外壳内渲染。
- **US4(P2)**: 依赖 US1 视觉落地后做走查;与 US2/US3 可并行。

### 用户故事内部(Within Each User Story)

- 先就位模板资源/折叠态(阶段 1–2),再重写外壳(US1)。
- US2/US3 验证既有模块在新外壳内的默认行为与回归。
- 每个故事完成后再进入下一优先级检查点。

### 并行机会(Parallel Opportunities)

- 阶段 1 的 T001/T002/T003 分属不同文件,可并行。
- 阶段 2 后,US1 的 T006/T007(独立组件文件)可并行编写;US2/US3/US4 跨故事可并行。
- 阶段 7 的 T016/T017 清理与质量门禁可在故事全部完成后并行推进。

---

## 并行示例(Parallel Example): 阶段 1 初始化

```bash
# 同时启动(不同文件,无依赖):
Task T001: "在 package.json 新增 bootstrap 并 npm install"
Task T002: "下载官方 sb-admin-2.css 到 src/assets/sb-admin-2.css"
Task T003: "更新 src/main.ts 引入顺序"
```

---

## 实施策略(Implementation Strategy)

### MVP 优先(MVP First)(仅用户故事 1)

1. 完成阶段 1:初始化模板资源。
2. 完成阶段 2:useSidebar 折叠态。
3. 完成阶段 3:US1 外壳重写 + 测试更新 + 质量门禁。
4. **停止并验证**: 独立测试 US1(官方风格外壳 + 导航 + 折叠)。
5. 如就绪则演示。

### 增量交付(Incremental Delivery)

1. 阶段 1+2 → 模板资源与折叠态就绪。
2. 添加 US1 → 独立测试 → 演示(MVP!)。
3. 添加 US2 → 默认 welcome + 联调闭环 → 演示。
4. 添加 US3 → common 联调 → 演示。
5. 添加 US4 → 中文与视觉走查 → 演示。
6. 阶段 7 收尾 → quickstart 全验证。

### 并行团队策略(Parallel Team Strategy)

多名开发者时:

1. 共同完成阶段 1+2。
2. 阶段 2 后:
   - 开发者 A:US1 外壳重写。
   - 开发者 B:US2 Demo 默认 welcome 与回归。
   - 开发者 C:US3 Common 渲染 + US4 中文/视觉走查。
3. 各故事完成并集成,阶段 7 统一收尾。

---

## 备注(Notes)

- [P] 任务 = 不同文件,无依赖。
- [Story] 标签将任务映射到特定用户故事,便于追踪。
- 本分支此前"手写 CSS"版已实现功能侧(注册表/welcome/顶部栏/路由),本次任务核心为**视觉路线推翻**:改用官方模板资源并就地重写外壳,清理失效手写样式与测试断言。
- 每个任务或逻辑组完成后按项目约定提交(英文 commit message)。
- 避免:模糊任务、同文件冲突、破坏故事独立性的跨故事依赖。
