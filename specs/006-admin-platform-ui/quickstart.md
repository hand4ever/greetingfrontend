# 快速上手验证(Quickstart): 管理后台界面架构(006)

Phase 1 输出。本文档给出可运行的端到端验证场景,证明特性按规格工作。实现细节见 `tasks.md` 与实现阶段;契约见 `contracts/ui-contract.md`,数据结构见 `data-model.md`。

## 前置条件(Prerequisites)

- Node.js 18+(含 npm)。
- 后端(greeting)在 `http://localhost:1323` 运行(或设置 `VITE_API_BASE_URL`)。
- 已安装依赖:`npm install`(含新增的 `bootstrap` 与复制的 `src/assets/sb-admin-2.css`)。
- 本特性分支:`006-admin-platform-ui`。

## 验证场景 1:外壳与模板样式加载(US1 / FR-001 / SC-003)

1. 启动开发服务器:`npm run dev`。
2. 浏览器打开 `http://localhost:5173/`。
3. **预期**:
   - 页面以官方 sb-admin-2 结构渲染:固定顶部栏(`sb-topnav`,深色)+ 左侧固定侧边栏(`sb-sidenav`)+ 主内容区卡片布局。
   - 视觉与 https://startbootstrap.com/previews/sb-admin-2 一致(Bootstrap 5 + sb-admin-2.css 生效,非手写仿制)。
   - `/` 自动重定向到 `/demo`,主内容区展示 demo 模块。
4. **检查模板资源生效**:浏览器开发者工具查看 `<head>` 已加载 `bootstrap` 与 `sb-admin-2.css`;侧边栏容器类名为 `sb-sidenav`(而非旧版 `.side-nav`)。

## 验证场景 2:模块导航与高亮(US1 / FR-002 / FR-003 / 澄清 B)

1. 在侧边栏点击「Common 联调」。
2. **预期**:主内容区切换为 common 模块;地址栏变为 `/common`;无整页刷新;侧边栏「Common 联调」项高亮(`router-link-active`)。
3. 顶部栏右侧动态显示当前模块中文名「Common 联调」。
4. 直接地址栏输入 `/demo` 回车:**预期**外壳加载并定位到 demo(深链接,FR-009)。

## 验证场景 3:侧边栏折叠(官方模板交互,不引 jQuery)

1. 点击顶部栏左侧折叠按钮(#sidebarToggle)。
2. **预期**:`#layoutSidenav` 切换 `sb-sidenav-toggled` 类,侧边栏折叠/展开;交互由 Vue(`useSidebar`)实现,页面无 jQuery 依赖(检查打包产物不含 jQuery)。

## 验证场景 4:Demo 默认 welcome(US2 / 澄清 A / 边界情况)

1. 进入 `/demo`(或刷新)。
2. **预期**:默认选中并展示 `welcome` 接口;响应区显示简体中文欢迎语句;**网络面板无对后端的请求**(welcome 为前端静态文案,kind='welcome' 短路)。

## 验证场景 5:联调闭环(US2 / US3 / FR-004 / FR-005)

1. 在 demo 选择一个真实接口(如 demo-search)并点击「发送」。
2. **预期**:响应区正常展示状态码/响应头/响应体(经 `src/services/api.ts`)。
3. 点击「扫描接口」:**预期** 接口列表更新并标记新增接口,行为同改造前。
4. 切换到 `/common` 重复一次联调闭环:**预期** 体验与 demo 一致。

## 验证场景 6:中文界面与无横向溢出(US4 / FR-006 / FR-007 / SC-002 / SC-005)

1. 浏览任意页面。
2. **预期**:所有可见文案为简体中文(模块名/按钮/提示/顶部栏/welcome);技术字符串(API 字段名、错误码)保持原样。
3. 标准桌面视口(≥1280px)下:页面无横向滚动/溢出。

## 自动化验证(Autated Checks)

- 类型检查:`npm run type-check`(vue-tsc, strict)应通过。
- 代码检查:`npm run lint`(ESLint)应通过。
- 测试:`npm run test`(Vitest)应通过,覆盖:外壳重定向/侧边栏/顶部栏/折叠态、welcome 默认与短路、demo/common 联调闭环、中文文案断言。

## 关联文档

- 路由/侧边栏/顶部栏/欢迎接口/视觉契约:`contracts/ui-contract.md`
- 模块注册表 / EndpointDef 扩展 / ApiResult:`data-model.md`
- 设计决策(含模板资源抉择):`research.md` R2
