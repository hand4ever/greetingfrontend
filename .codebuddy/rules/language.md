---
description: greeting-frontend 语言约定（提交信息、注释用英文，其余用中文）
globs:
alwaysApply: true
---

# 语言约定（强制）

- **Git 提交信息（commit message）必须使用英文。**
- **代码中的注释（inline / block comments、JSDoc）必须使用英文。**
- **其余所有场景一律使用简体中文**，包括：
  - 与用户的对话、回答、解释、方案说明；
  - 用户可见的 UI 文案（标签、按钮、菜单、提示、错误提示等）；
  - 项目文档（README、设计说明、变更说明等，除非文档本身面向英文读者）。
- 后端定义的字符串（API 字段名、错误码、枚举值）保持后端契约原样，仅在展示时翻译为中文。
