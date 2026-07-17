# Contract: Scan UI (Chinese Interface)

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15
**Consumed by**: `DemoView.vue`, `CommonDebugView.vue` (via `useApiDebug`)

User-facing contract for the scan feature. All copy is Simplified Chinese
(Constitution Principle VII). This is the interface between the developer (user)
and the debug console's scan capability.

## Controls

| Element            | Type    | State / Behavior                                                      |
| ------------------ | ------- | --------------------------------------------------------------------- |
| 「扫描接口」按钮    | button  | Triggers `scan()`. Disabled (`scanning=true`) while a scan runs; label switches to `扫描中…`. |
| 「发送」按钮        | button  | Existing send control; unchanged; disabled while `loading`.          |
| 扫描错误提示        | `<p>`   | Shown only when `scanError !== null`; Chinese message.                |
| 新增接口标记        | badge   | `新` badge on endpoints whose id ∈ `newEndpointIds`; row gets `.new` style. |

## Interactions

1. **Scan**: click 「扫描接口」 → `scan()` parses `api.http`, merges new
   endpoints into the list, flags them with `新`. No backend request is issued.
2. **Select new endpoint**: click a row with the `新` badge → `selectEndpoint(id)`
   fills the request editor (method/URL/defaults) exactly like a preset endpoint.
3. **Send**: click 「发送」 → existing `sendRequest` flow; the newly discovered
   endpoint is debugged identically to presets.
4. **Failure**: if parsing fails, the `新` list is not shown, `scanError` appears,
   and the preset list + manual construction remain fully usable.

## Required Chinese Copy

| Key            | Text                              | Trigger                          |
| -------------- | --------------------------------- | -------------------------------- |
| scan button    | `扫描接口` / `扫描中…`            | idle / in-flight                 |
| new badge      | `新`                              | endpoint is newly discovered     |
| empty result   | `清单文件未包含可用接口`          | parse yields 0 endpoints         |
| file missing   | `接口清单文件缺失,无法扫描`       | `api.http` import fails          |
| parse failure  | `接口清单解析失败,请确认 api.http 文件` | `parseApiHttp` throws       |

## Accessibility / Layout Notes

- Scan button sits in the same `.actions` row as the send button (flex, gap).
- The `新` badge uses green (`.new-badge`) to contrast with preset rows.
- Error block uses a red-tinted `.scan-error` style (non-blocking, informative).
