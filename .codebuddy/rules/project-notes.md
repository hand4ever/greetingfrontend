---
description: greeting-frontend 项目注意事项（前端专属、基址、密钥、命令、流程）
globs:
alwaysApply: true
---

# 项目注意事项

- 本仓库**只做前端**：不得包含后端 / 数据库 / 服务端持久化逻辑。
- API 基址默认 `http://localhost:1323`，可通过环境变量 `VITE_API_BASE_URL` 覆盖；
  代码中禁止硬编码其他基址。
- 不得提交任何密钥；本地覆盖用 `.env` / `.env.local`（已被 git 忽略），
  `.env.example` 仅存放非敏感默认值。
- 遵循 YAGNI：从简开始，避免过度抽象；额外复杂度需有正当理由。
- 常用命令：
  - 开发：`npm run dev`（需后端在 `:1323` 运行）
  - 构建：`npm run build`
  - 类型检查：`npm run type-check`
  - 代码检查：`npm run lint`
  - 测试：`npm run test`（Vitest + Vue Test Utils）
- 新功能建议附带单元 / 组件测试；规格要求测试时，须先写失败测试再实现。
- 每完成一个任务或一组逻辑变更即提交一次。
