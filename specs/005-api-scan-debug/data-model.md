# Data Model: 后端接口扫描与新增接口调试 (005-api-scan-debug)

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15
**Source**: spec.md, plan.md, `src/types/api.ts`

Entities involved in the scan-and-flag flow. Persistence is out of scope
(Constitution Principle VIII: backend is system of record; scan results are
transient UI state).

## Entities

### BackendEndpoint (parsed from `api.http`)

| Field         | Type                        | Required | Notes                                   |
| ------------- | --------------------------- | -------- | --------------------------------------- |
| `method`      | `HttpMethod`               | yes      | Subset parsed: GET/POST/PUT/DELETE      |
| `path`        | `string`                   | yes      | Path only, after base/variable stripping|
| `name`        | `string`                   | no       | From `### name`; falls back to `path`   |
| `description` | `string`                   | no       | Falls back to `扫描发现的接口`          |

Origin: produced by `parseApiHttp(content)`. Reuses the existing
`BackendEndpoint` interface in `src/types/api.ts`.

### EndpointDef (console preset / merged item)

| Field            | Type                                 | Required | Notes                              |
| ---------------- | ------------------------------------ | -------- | ---------------------------------- |
| `id`             | `string`                             | yes      | Stable slug: `scan-${method}-${slug}` |
| `name`           | `string`                             | yes      | Display name                       |
| `method`         | `HttpMethod`                         | yes      |                                    |
| `path`           | `string`                             | yes      |                                    |
| `description`    | `string`                             | yes      |                                    |
| `defaultParams?` | `Record<string, string\|string[]>`   | no       | Prefilled query/path params        |
| `defaultBody?`   | `unknown`                            | no       | Prefilled JSON body                |
| `defaultHeaders?`| `Record<string, string>`             | no       | Prefilled headers                  |

The merged console list = `presetEndpoints ∪ { backend endpoints not in preset }`.

### ScanResult (transient, in composable state)

| Field             | Type                  | Notes                                          |
| ----------------- | --------------------- | ---------------------------------------------- |
| `endpointList`    | `Ref<EndpointDef[]>`  | `preset` + newly discovered endpoints          |
| `newEndpointIds`  | `Ref<Set<string>>`    | IDs flagged "new" (in `api.http`, not preset)  |
| `scanning`        | `Ref<boolean>`        | In-flight guard                                |
| `scanError`       | `Ref<string\|null>`   | Chinese message on failure                     |

### NewEndpoint (view concept)

A `BackendEndpoint`/`EndpointDef` whose id is present in `newEndpointIds`.
Rendered with the `.new` class and a `新` badge; click behavior is identical to
preset endpoints (triggers `selectEndpoint`).

## Relationships

```text
api.http (file)
   │  parseApiHttp()
   ▼
BackendEndpoint[]  ──compare (method+path)──►  merged into EndpointDef[]
   │                                                │
   │ newIds = backend ∖ preset                      ▼
   └──────────────────────────► newEndpointIds   endpointList (UI)
```

## Validation Rules

- `method` MUST be one of `GET | POST | PUT | DELETE`; any other method → skip
  the request block.
- `path` MUST be a non-empty string after stripping scheme/host/`{{var}}`; empty
  or unparseable → skip the block.
- Malformed request blocks (missing method line, comment-only) are skipped
  without aborting the whole scan.
- `api.http` resolving to zero valid endpoints → treat as empty, show
  "清单文件未包含可用接口", keep preset list.
- `api.http` import failure / parse throw → set `scanError`, keep preset list.

## State Transitions

- **Idle**: `scanning=false`, `scanError=null`, `endpointList=preset`.
- **Scanning**: `scanning=true`; UI disables the scan button.
- **Success**: `scanning=false`, `scanError=null`, `endpointList=merged`,
  `newEndpointIds` populated.
- **Failure**: `scanning=false`, `scanError=message`, `endpointList` unchanged
  (graceful degradation; preset debugging still works).
- **Re-scan**: each scan overwrites the previous `endpointList`/`newEndpointIds`
  with the latest comparison result (no accumulation across scans).
