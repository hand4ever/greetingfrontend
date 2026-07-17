# 任务(Tasks): 管理后台界面架构(参照 sb-admin-2 风格)

**输入(Input)**: Design documents from `/specs/006-admin-platform-ui/`(plan.md、spec.md、research.md、data-model.md、contracts/ui-contract.md、quickstart.md)

**前置条件(Prerequisites)**: plan.md(必需)、spec.md(用户故事必需)、research.md、data-model.md、contracts/ 均已就绪

**测试(Tests)**: 设计文档(research.md / plan.md)已明确为外壳与 welcome 默认行为补充组件测试,故按项目约定(宪法 Principle IV)纳入组件测试任务。测试先写、实现前失败。

**组织(Organization)**: 任务按用户故事分组,每个故事可独立实现与测试。

## 格式(Format): `[ID] [P?] [Story] 描述(Description)`

- **[P]**: 可并行执行(不同文件,无未完成依赖)
- **[Story]**: 所属用户故事(US1/US2/US3/US4)
- 描述含具体文件路径

---

## 阶段(Phase) 1: 初始化(Setup)(共享基础设施)

**目的(Purpose)**: 确认无需新增依赖,环境基线可用(项目已为 Vite + Vue 3,见 research R2)

- [x] T001 [P] 核对 package.json 与 vite.config.ts,确认 `vue` / `vue-router` 已存在且无需安装 Bootstrap/jQuery 等新依赖(依据 research.md R2)

---

## 阶段(Phase) 2: 基础设施(Foundational)(阻塞性前置)

**目的(Purpose)**: 集中式模块注册表、类型扩展、外壳组件、路由与 welcome 接口——任何用户故事开始前必须完成

**⚠️ 关键**: 此阶段完成前,不得开始任何用户故事

- [x] T002 [P] 在 src/types/api.ts 的 `EndpointDef` 增加可选字段 `kind?: 'api' | 'welcome'`(默认 `'api'`)与 `welcomeMessage?: string`
- [x] T003 [P] 新建 src/config/modules.ts,定义 `ModuleDef` 接口(`id` / `name`(中文) / `icon` / `path` / `component` 懒加载 / `defaultEndpointId?`)与 `modules` 数组:demo(`/demo` → DemoView,defaultEndpointId: 'welcome')、common(`/common` → CommonDebugView)
- [x] T004 在 src/config/demoEndpoints.ts 顶部追加 `welcome` 接口:`kind: 'welcome'`、`welcomeMessage` 为中文欢迎语句、`path: '/'`(占位不真正请求)
- [x] T005 重构 src/router/index.ts:由 `modules` 注册表生成路由记录(`path` / `name: id` / `component` / `meta: { title: name }`),`/` 重定向到 `modules[0].path`
- [x] T006 新建 src/components/AdminSidebar.vue:遍历 `modules` 渲染 `router-link`(图标 + 中文名),当前项由 `router-link-active` 类高亮
- [x] T007 [P] 新建 src/components/AdminTopbar.vue:左侧固定显示平台标题常量「Greeting 管理后台」,右侧动态显示 `route.meta.title`(当前模块中文名)
- [x] T008 重构 src/App.vue:作为外壳根布局,组合 `<AdminSidebar />` + `<AdminTopbar />` + `<router-view />`(主内容区)
- [x] T009 在 src/composables/useApiDebug.ts 的 `selectEndpoint` 处理 `kind === 'welcome'`:短路发送,合成 `ApiResult`(`ok: true`,`status: 200`,`rawBody: welcomeMessage`)写入 `result`;并在 `scan()` 中跳过 `kind === 'welcome'` 的比对
- [x] T010 [P] 在 src/style.css 追加 sb-admin-2 风格浅色外壳样式:侧边栏/顶部栏布局、卡片化内容、合理留白、无横向溢出(依据 contracts/ui-contract.md 第 6 节)
- [x] T011 [P] 删除 src/views/CommonView.vue 及其在路由中的引用(由 Common 联调取代,见 research.md R5),确保 `npm run lint` / `npm run type-check` 通过

**检查点(Checkpoint)**: 注册表、类型、外壳组件、路由、welcome 接口就绪——可开始用户故事

---

## 阶段(Phase) 3: 用户故事(User Story) 1 - 进入管理后台并导航模块 (优先级: P1) 🎯 MVP

**目标(Goal)**: 看到 sb-admin-2 风格外壳(侧边栏 + 顶部栏 + 主内容区),点击模块无整页刷新切换,深链接直达(US1 / FR-001~003 / FR-009 / 澄清 B)

**独立测试(Independent Test)**: 启动 dev,`/` 重定向 `/demo`;侧边栏两项可见且高亮当前;点击「Common 联调」主内容区切换、URL 更新、无刷新;直接访问 `/common` 正确定位

### 用户故事 1 的测试(先写,实现前失败)

- [x] T012 [P] [US1] 在 tests/component/AdminShell.spec.ts 写外壳测试:`/` 重定向到默认模块、AdminSidebar 渲染 demo/common 两项、AdminTopbar 存在
- [x] T013 [P] [US1] 在 tests/component/AdminSidebar.spec.ts 写侧边栏高亮测试:当前路由对应项带 `router-link-active` 类
- [x] T014 [P] [US1] 在 tests/component/AdminTopbar.spec.ts 写顶部栏动态标题测试:路由为 demo 时显示「Demo 联调」、common 时显示「Common 联调」
- [x] T015 [US1] 在 tests/component/AdminShell.spec.ts 写深链接测试:直接挂载 `/common` 路由,外壳加载并定位到 Common 联调

### 用户故事 1 的实现(基础设施已就绪,主要为集成验证)

- [x] T016 [US1] 启动 `npm run dev` 走查外壳:默认重定向 demo、侧边栏高亮、顶部栏标题动态、模块切换无整页刷新、深链接直达(依据 quickstart.md 场景 1/2/3)

**检查点(Checkpoint)**: 用户故事 1 完整可用,构成可演示最小后台(MVP)

---

## 阶段(Phase) 4: 用户故事(User Story) 2 - 在后台中使用 Demo 联调模块 (优先级: P1)

**目标(Goal)**: demo 模块在新外壳中完整可用,且进入时默认选中并展示 `welcome` 接口(US2 / FR-004 / 澄清 A)

**独立测试(Independent Test)**: 进入 demo,响应区默认显示中文欢迎语;选择其他接口发送,响应正常;点击「扫描接口」标记新增接口,与改造前一致

### 用户故事 2 的测试(先写,实现前失败)

- [x] T017 [P] [US2] 在 tests/component/DemoView.spec.ts 写默认 welcome 测试:挂载 DemoView 后响应区显示 `welcomeMessage` 欢迎语且未发起请求
- [x] T018 [P] [US2] 在 tests/component/DemoView.spec.ts 写联调闭环测试:选择非 welcome 接口并 `send`,响应区正常展示状态码/响应头/响应体

### 用户故事 2 的实现

- [x] T019 [US2] 在 src/views/DemoView.vue 挂载时(`onMounted`)若 `selectedEndpointId` 为空则调用 `selectEndpoint('welcome')`,实现进入 demo 默认展示欢迎语
- [x] T020 [US2] 核对 demo 模块既有能力(接口列表/请求编辑/发送/响应/扫描/新增标记)经 `useDemoDebug` 在新外壳中完整可用,无功能丢失(依据 quickstart.md 场景 4)

**检查点(Checkpoint)**: 用户故事 1、2 均可独立可用

---

## 阶段(Phase) 5: 用户故事(User Story) 3 - 在后台中使用 Common 联调模块 (优先级: P1)

**目标(Goal)**: common 模块(`/common` → CommonDebugView)在新外壳中完整可用,与 demo 体验一致(US3 / FR-005)

**独立测试(Independent Test)**: 在后台内打开 common 模块,完成一次「选择接口 → 发送 → 查看响应」闭环,体验与 demo 一致

### 用户故事 3 的测试(先写,实现前失败)

- [x] T021 [P] [US3] 在 tests/component/CommonDebugView.spec.ts 写联调闭环测试:打开 common 模块,选择接口并 `send`,响应区正常展示

### 用户故事 3 的实现

- [x] T022 [US3] 核对 CommonDebugView 经 `useCommonDebug` 在 `/common` 路由下完整可用,与 demo 模块体验一致(依据 quickstart.md 场景 4 同法)

**检查点(Checkpoint)**: 三个用户故事均可独立使用

---

## 阶段(Phase) 6: 用户故事(User Story) 4 - 简洁清新的中文界面风格 (优先级: P2)

**目标(Goal)**: 整体浅色、卡片化、简洁清新接近 sb-admin-2,所有可见文字简体中文(US4 / FR-006/007 / SC-002/003/005)

**独立测试(Independent Test)**: 视觉走查各页面:无英文界面文案(技术字符串除外)、浅色卡片化、桌面视口无横向滚动

### 用户故事 4 的实现与验证

- [x] T023 [US4] 视觉走查外壳与各模块:浅色主题、卡片化内容、合理留白、无横向滚动(依据 contracts/ui-contract.md 第 6 节 / quickstart.md 场景 6)
- [x] T024 [US4] 在 tests/component 或 tests/unit 补充断言:界面可见文案均为中文(技术字符串 path/method/错误码除外),覆盖侧边栏/顶部栏/按钮

**检查点(Checkpoint)**: 风格与中文诉求满足

---

## 阶段(Phase) 7: 收尾与横切关注点(Polish & Cross-Cutting Concerns)

**目的(Purpose)**: 质量门禁与可扩展性验证

- [x] T025 [P] 运行 `npm run type-check`(vue-tsc,strict)与 `npm run lint`(ESLint),修复全部问题
- [x] T026 [P] 运行 `npm run test`(Vitest)确保全部组件/单元测试通过
- [x] T027 执行 quickstart.md 六个验证场景,确认端到端符合契约
- [x] T028 [P] 在 README 或开发说明中补充「新增模块只需在 src/config/modules.ts 追加一项」(FR-008 / SC-006 可扩展性)
- [x] T029 按宪法工作流,每完成一个任务或逻辑组即 `git commit`(提交信息英文)

---

## 依赖与执行顺序(Dependencies & Execution Order)

### 阶段依赖(Phase Dependencies)

- **初始化(Setup)(阶段 1)**: 无依赖,可立即开始
- **基础设施(Foundational)(阶段 2)**: 依赖 T001;阻塞所有用户故事(T002~T011 内部有次序:T002→T004/T009,T003→T005/T006)
- **用户故事(阶段 3~6)**: 全部依赖阶段 2 完成;故事间相互独立,可并行开发
- **收尾(阶段 7)**: 依赖所有目标用户故事完成

### 用户故事依赖(User Story Dependencies)

- **US1(P1)**: 阶段 2 完成后即可开始,不依赖其他故事(MVP)
- **US2(P1)**: 阶段 2 完成(demo 注册表 + welcome 接口 + selectEndpoint 短路)后即可,依赖 T003/T004/T009
- **US3(P1)**: 阶段 2 完成(common 路由指向 CommonDebugView)后即可
- **US4(P2)**: 阶段 2 完成后视觉走查,可与其他故事并行

### 用户故事内部(Within Each User Story)

- 测试先写并在实现前失败(T012~T015、T017~T018、T021、T024)
- 基础设施任务先于故事集成验证
- 当前故事完成后再进入下一优先级

### 并行机会(Parallel Opportunities)

- T001 独立可并行
- T002 与 T003 可并行(不同文件、无互依)
- T010(样式)、T011(删 CommonView)可与 T006/T007 之后的集成并行
- 阶段 2 完成后,US1/US2/US3/US4 可并行推进
- 各故事的组件测试(T012/T013/T014、T017/T018、T021、T024)可在故事内并行编写
- 收尾 T025/T026/T028 可并行

---

## 并行示例(Parallel Example): 用户故事 1

```bash
# 同时编写外壳相关组件测试:
Task T012: tests/component/AdminShell.spec.ts   # 重定向 + 外壳渲染
Task T013: tests/component/AdminSidebar.spec.ts # 高亮
Task T014: tests/component/AdminTopbar.spec.ts  # 动态标题

# 基础设施阶段可并行:
Task T002: src/types/api.ts                     # EndpointDef 扩展
Task T003: src/config/modules.ts                # 模块注册表
```

---

## 实施策略(Implementation Strategy)

### MVP 优先(MVP First)(仅用户故事 1)

1. 完成阶段 1:初始化
2. 完成阶段 2:基础设施(关键,阻塞所有故事)
3. 完成阶段 3:用户故事 1(含外壳测试)
4. **停止并验证**:独立测试用户故事 1(最小可演示后台)
5. 如就绪可演示

### 增量交付(Incremental Delivery)

1. 初始化 + 基础设施 → 注册表/外壳就绪
2. 添加 US1 → 外壳可导航(MVP!)
3. 添加 US2 → demo + 默认 welcome 可用
4. 添加 US3 → common 可用
5. 添加 US4 → 中文清新风格走查
6. 收尾 → 门禁与可扩展性验证

### 并行团队策略(Parallel Team Strategy)

- 单人:按阶段顺序(Setup → Foundational → US1 → US2 → US3 → US4 → Polish)
- 多人:基础设施共完成后,US1/US2/US3/US4 由不同成员并行

---

## 备注(Notes)

- [P] 任务 = 不同文件,无依赖
- [Story] 标签将任务映射到特定用户故事,便于追踪
- 每个用户故事应可独立完成与测试
- 测试先写、实现前失败(宪法 Principle IV + 项目 RULES)
- 每个任务或逻辑组完成后提交(英文提交信息,宪法 Principle V)
- 避免:模糊任务、同文件冲突、破坏故事独立性的跨故事依赖
