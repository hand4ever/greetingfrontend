# Data Model: Common 系统信息页

**Feature**: `002-common-page` | **Date**: 2026-07-14

所有实体均为后端 `common` 路由的只读投影,以前端领域类型表达。字段名与后端 JSON 契约保持一致(见 `contracts/api-contract.md`)。

## Entities

### VersionInfo
版本信息,来自 `GET /common/version`。

| 字段 | 类型 | 后端键 | 说明 |
|------|------|--------|------|
| version | `string` | `version` | 应用版本号 |
| buildTime | `string` | `build_time` | 构建时间(后端原始字符串,前端原样展示) |
| goVersion | `string` | `go_version` | Go 运行时版本 |

### ChangelogEntry
单条更新日志,来自 `GET /common/changelog` 数组元素。

| 字段 | 类型 | 后端键 | 说明 |
|------|------|--------|------|
| date | `string` | `date` | 日志日期 |
| content | `string` | `content` | 日志内容 |

### SettingItem
单条系统配置,来自 `GET /common/setting` 数组元素。

| 字段 | 类型 | 后端键 | 说明 |
|------|------|--------|------|
| key | `string` | `key` | 配置键(如 `app_name`、`server_port`) |
| value | `string \| number` | `value` | 配置值,可能为字符串或数值(见 D3) |
| description | `string` | `description` | 配置描述(中文/英文由后端决定,原样展示) |

## Relationships

- `CommonView` 聚合 `VersionInfo`(单值)、`ChangelogEntry[]`(列表)、`SettingItem[]`(列表)三类数据,均来自 `useCommon` 并发拉取的结果。
- 三类实体之间无关联/外键;各自独立渲染(卡片 / 列表 / 表格)。

## Validation Rules

- 字段名必须与后端契约一致(`version`/`build_time`/`go_version`/`date`/`content`/`key`/`value`/`description`),禁止重命名(Principle II / VII)。
- `SettingItem.value` 必须兼容 `string | number`,渲染统一经 `String(value)`。
- 空数组(`changelog`、`setting`)需渲染空态提示,不报错(对应 spec Edge Cases)。
- 业务错误(`code !== 0`)或网络失败不得进入"正常数据"分支,必须转入错误态(对应 FR-007)。

## State Transitions

`useCommon` 状态机:

```text
idle ──onMounted──▶ loading ──resolve──▶ ready
                         │
                         └──reject──▶ error ──reload──▶ loading
```

- `loading`: 展示加载态,「重新加载」禁用。
- `ready`: 三类数据齐备并渲染。
- `error`: 展示错误信息,「重新加载」可用。
