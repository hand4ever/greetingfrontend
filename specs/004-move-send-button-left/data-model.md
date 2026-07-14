# Data Model: 移动发送按钮至左侧并消除页面抖动

**Feature**: 004-move-send-button-left | **Date**: 2026-07-14

## 数据影响评估

本功能为纯前端布局/尺寸稳定性调整,**不涉及任何新数据实体、新字段、新接口或后端契约变更**(符合 Constitution 原则 I / VI,假设 A6)。

- 请求/响应数据模型(`EndpointDef`、`RequestConfig`、`ApiResult` 等,定义于 `src/types/api.ts`)保持不变。
- 联调状态(`useApiDebug` 的 `method` / `url` / `result` / `loading` 等 ref)保持不变;仅发送按钮的**模板位置**改变,不改变其与状态的绑定。
- 已保存请求(`savedRequests`,经 `storage.ts` 命名空间 `greeting.` 版本化管理)保持不变。

## 仅有的结构性变化(非数据)

| 元素 | 变化 | 说明 |
|------|------|------|
| 请求操作行 | 新增 `data-testid="request-actions"`;`.actions` 整行块并入该行,发送按钮为最左子元素 | 仅 DOM 结构与位置变化,无数据 |
| `.layout` CSS | `1fr 1fr` → `minmax(0, 1fr) minmax(0, 1fr)` | 列宽稳定,无数据 |
| `.panel` CSS | 增加 `min-width: 0` | 允许内部内容收缩,无数据 |

**结论**: 无数据模型变更,无迁移需求,无 schema 版本变更。
