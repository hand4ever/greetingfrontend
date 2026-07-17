# Quickstart & Validation: 后端接口扫描与新增接口调试

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15
**Scope**: prove the `api.http`-based scan feature works end-to-end.

See `data-model.md` for entities and `contracts/api-http-format.md` /
`contracts/ui-contract.md` for the parser and UI contracts.

## Prerequisites

- `npm install` already run.
- The greeting backend (`:1323`) is **not required** for scanning itself, but is
  needed to actually *send* a discovered request and see a real response.
- `src/assets/api.http` exists and is valid (see contract).

## Validation Scenarios

### V1 — Parser unit tests (automated, no UI)

```bash
npm run test -- apiScan
```

Expected: `tests/unit/apiScan.service.spec.ts` passes, covering:
- normal parse of multiple blocks → correct `method`/`path`/`name`
- base URL stripping (`http://localhost:1323/...` → `/...`)
- variable stripping (`{{baseUrl}}/...` → `/...`)
- `### name` extraction
- malformed block (bad method / empty path) skipped
- empty content → 0 endpoints

### V2 — Component scan shows "新" badge (automated)

```bash
npm run test -- DemoView CommonDebugView
```

Expected (mocks `parseApiHttp` / `apiScan`):
- DemoView: after scan, `POST /demo/user` appears with the `新` badge.
- CommonDebugView: after scan, `POST /common/feedback` appears with the `新` badge.
- Failure path: scan error renders the Chinese `scanError` message; preset list
  remains and stays selectable.

### V3 — Manual end-to-end (browser)

```bash
npm run dev
```

1. Open `http://localhost:5173/demo`.
2. Click **扫描接口**. Within a moment the endpoint list gains a
   `POST /demo/user` row marked `新`.
3. Click that `新` row → left editor fills with `POST` + `/demo/user`.
4. (With backend up) click **发送** → right panel shows the response, identical
   to debugging a preset endpoint.
5. Open `/common` and repeat: `POST /common/feedback` is flagged `新`.

### V4 — Graceful failure

Temporarily break `src/assets/api.http` (e.g. delete all `###` blocks), restart
`npm run dev`, click **扫描接口** → see `接口清单文件未包含可用接口`; preset
endpoints remain usable.

## Quality Gates

```bash
npm run type-check   # vue-tsc --noEmit, strict
npm run lint         # ESLint
npm run test         # all specs (V1 + V2 + existing)
npm run build        # type-check + production build
```

All four MUST pass before the feature is considered complete.
