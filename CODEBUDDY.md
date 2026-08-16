# CODEBUDDY.md — 开发流程锚点（动手前必读）

本项目的任何开发任务（新功能 / 修 bug / 重构），**MUST 先按 SpecKit 开发契约执行**：

- 契约 SSOT：`/Users/bigbao/Library/Mobile Documents/iCloud~md~obsidian/Documents/sixgod/龙虾/workbuddy/memory/schema/M46.md`
- 入口分发器：`/Users/bigbao/Library/Mobile Documents/iCloud~md~obsidian/Documents/sixgod/龙虾/workbuddy/RULE.md`

硬性规则：

1. 本项目已有 `.specify/` → 属**半路介入**路径：**禁止重新 `specify init`**（会覆盖既有工件）；先 handoff 定断点续做，缺什么工件增量补齐，既有工件不追溯改写。
2. 六阶段 `specify → clarify → plan → tasks → analyze → implement`，逐阶段须六神显式指令才推进，禁止跳步、禁止合并阶段。
3. 写码前若 `.specify` 工件不齐（spec / plan / tasks / analysis），按契约 S2/S4 补齐后再开工。
