# Contract: `api.http` Parser Grammar

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15
**Consumed by**: `src/services/apiScan.ts` → `parseApiHttp(content)`

This is the input contract for the scan feature. The frontend parses the
repository's `src/assets/api.http` (REST Client / IntelliJ HTTP Client format)
into `BackendEndpoint[]`. Only the subset below is consumed; anything outside it
is ignored or skipped.

## Supported Syntax

### Request separator

```text
### <optional name>
```

- A line whose first non-space characters are `###` starts a new request block.
- Text after `###` (trimmed) is the request `name`. If absent, the endpoint's
  `name` falls back to its `path`.

### Request line (required per block)

```text
<METHOD> <URL>
```

- `METHOD` ∈ { `GET`, `POST`, `PUT`, `DELETE` }. Case-sensitive uppercase.
- `URL` is one of:
  - Absolute: `http://host[:port]/path` or `https://host[:port]/path`
  - Variable base: `{{baseUrl}}/path` (IntelliJ HTTP Client style)
  - Relative: `/path`
- The parser keeps only the **path** portion (`/path...`), stripping scheme,
  host, port, and `{{...}}` wrappers.

### Comments

- Lines starting with `//` or `#` (but NOT `###`) are comments and ignored.
- Blank lines separate blocks but are otherwise ignored.

### Headers and body (ignored for discovery)

Within a block, `Key: Value` header lines and JSON/body lines are **not**
consumed by the scanner. They exist for human/REST-Client use only.

## Examples

```http
### 标签搜索
GET http://localhost:1323/demo/search?tag=go&tag=web

### 创建用户
POST http://localhost:1323/demo/user
Content-Type: application/json

{ "name": "tester" }

# relative-path style also supported
GET /common/version

### variable-base style also supported
POST {{baseUrl}}/common/feedback
```

Yields (after stripping):

```text
GET  /demo/search        (name: 标签搜索)
POST /demo/user          (name: 创建用户)
GET  /common/version     (name: /common/version)
POST /common/feedback    (name: variable-base style also supported)
```

## Error / Skip Contract

| Input                                    | Behavior                          |
| ---------------------------------------- | --------------------------------- |
| No `###` blocks / no valid request line  | Empty result (0 endpoints)        |
| Method not in GET/POST/PUT/DELETE        | Skip that block                   |
| URL cannot yield a non-empty path        | Skip that block                   |
| Comment-only or blank block              | Ignored                           |
| Whole file unparseable (throws)          | Propagated to `scan()` → `scanError` |

## Backward Compatibility

- Removing the `### name` is allowed; `name` then defaults to `path`.
- Adding new request blocks to `api.http` is the **only** action needed to make a
  backend interface discoverable by the scanner (no frontend code change beyond
  keeping `api.http` in sync with the backend).
