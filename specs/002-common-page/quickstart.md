# Quickstart: Common 系统信息页

**Feature**: `002-common-page` | **Date**: 2026-07-14

验证本特性端到端可用。前置:greeting 后端运行于 `:1323`(默认基址),前端 `npm install` 已完成。

## Prerequisites

- Node 18+(项目约定),已 `npm install`。
- greeting 后端在 `http://localhost:1323` 可达(或设置 `VITE_API_BASE_URL`)。
- 后端已实现 `common` 路由(`/common/version`、`/common/changelog`、`/common/setting`)。

## Scenario A — 正常展示(对应 SC-001 / SC-003 / SC-004 / SC-005)

1. 启动后端(确保 `:1323` 就绪)。
2. 启动前端:
   ```bash
   npm run dev
   ```
3. 浏览器打开 `/common`(或直接访问根路径后点顶部「系统信息」)。
4. **预期**:
   - 顶部导航「系统信息」高亮,「Demo 联调」可点击跳转。
   - 页面以简体中文展示:版本号、构建时间、Go 版本;更新日志列表;系统配置表格。
   - `server_port` 等数值型 `value` 正确显示。
   - 全部用户可见文本为中文,后端键名原样(如 `app_name`)。

## Scenario B — 错误上屏与重新加载(对应 FR-007 / FR-008 / SC-002)

1. 停止后端(模拟不可达)。
2. 刷新 `/common`。
3. **预期**: 页面在醒目区域展示连接/超时错误,「重新加载」可用。
4. 重启后端,点击「重新加载」。
5. **预期**: 错误区被正常内容替换,三类信息恢复展示。

## Scenario C — 空态(对应 spec Edge Cases)

1. 若后端 `changelog` / `setting` 返回空数组。
2. **预期**: 对应区块显示「暂无更新日志」/「暂无配置」,不报错、不崩溃。

## Automated Verification

```bash
npm run lint         # 无错误(Principle V 注释英文、strict)
npm run type-check   # 无类型错误(禁 any)
npm run test         # 含 CommonView.spec.ts(渲染/错误/重载)
```

- `CommonView.spec.ts` 应覆盖:正常渲染三块信息、错误态展示、点击「重新加载」恢复。

## References

- API 契约: [contracts/api-contract.md](./contracts/api-contract.md)
- UI 契约: [contracts/ui-contract.md](./contracts/ui-contract.md)
- 数据模型: [data-model.md](./data-model.md)
- 详细 FR: [spec.md](./spec.md)
