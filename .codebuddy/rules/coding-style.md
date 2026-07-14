---
description: greeting-frontend 编程样式规范（TS/Vue 命名、组件、目录约定）
globs:
  - "**/*.ts"
  - "**/*.vue"
alwaysApply: true
---

# 编程样式

## 通用
- TypeScript 开启 `strict: true`；禁止使用 `any`，确需时必须显式注释理由。
- 优先使用具名导出；模块内导入使用 `@/` 别名（映射到 `src/`）。
- 命名约定：
  - 组件文件（SFC）使用 PascalCase，如 `DemoView.vue`；
  - 组合式函数以 `use` 开头的 camelCase，如 `useDemoDebug.ts`；
  - 服务 / 工具 / 配置文件使用 camelCase，如 `api.ts`、`demoEndpoints.ts`；
  - 类型 / 接口使用 PascalCase，常量使用 UPPER_SNAKE_CASE。
- 缩进 2 空格；提交前必须通过 `npm run lint` 与 `npm run type-check`。

## Vue
- 统一使用 Vue 3 `<script setup lang="ts">` 单文件组件。
- 组件保持“薄”：数据获取与状态逻辑放入 `src/composables/`，组件只负责渲染与交互。
- Props / Emits 必须带类型定义。
