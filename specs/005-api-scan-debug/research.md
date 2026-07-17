# Research: 后端接口扫描与新增接口调试 (005-api-scan-debug)

**Branch**: `005-api-scan-debug` | **Date**: 2026-07-15
**Input**: spec.md (clarification C1), plan.md, constitution.md

This document resolves every `NEEDS CLARIFICATION` from the Technical Context
and records the design decisions for the `api.http`-based scan approach.

## R1 — How to load `api.http` in a frontend-only, deterministic way

- **Decision**: Bundle `api.http` at build time via Vite's `?raw` import:
  `import apiHttpRaw from '@/assets/api.http?raw'`. Parse it at runtime with a
  pure function.
- **Rationale**:
  - The repository is frontend-only (Constitution Principle I). A runtime `fetch`
    of the file would be an HTTP call that, per Principle II, must go through the
    centralized client and feels like a backend API call — but `api.http` is a
    local build artifact, not the greeting backend. A `?raw` module import is not
    an API call at all, so it does not trip Principle II.
  - Deterministic and offline: scanning works even when the greeting backend is
    down, which is exactly the "discover interfaces without backend help" goal.
  - Testable: the parser is fed plain strings, decoupled from how the file is
    loaded.
- **Alternatives considered**:
  - *Serve `api.http` from `public/` and `fetch('/api.http')`*: rejected — adds a
    runtime HTTP dependency, would have to route through `apiClient`, and couples
    scanning to dev-server file serving.
  - *Hand-maintained TypeScript array*: rejected — duplicates the contract and
    drifts from the `.http` file backend devs already maintain.

## R2 — Parsing grammar for the `.http` file

- **Decision**: Support the common subset of REST Client / IntelliJ HTTP Client
  format with a small, dependency-free parser (`parseApiHttp`):
  - Request separator: a line starting with `### `; the remainder is the optional
    request name.
  - Request line: `^(GET|POST|PUT|DELETE)\s+(\S+)$` inside a block → method + URL.
  - Comments: lines starting with `//` or `#` (but not `###`) are ignored.
  - Header lines (`Key: Value`) and JSON body lines inside a block are ignored
    for discovery (they are not needed to find an endpoint).
- **Rationale**: covers the team's actual `.http` usage with zero new
  dependencies (YAGNI, Principle VI). A full HTTP-client grammar is unnecessary.
- **Alternatives considered**:
  - *Use a parser library (e.g. http-client format libs)*: rejected — extra
    dependency for a narrow need.

## R3 — Stripping base URL / variables from the request URL

- **Decision**: Normalize the URL to a path before comparing:
  - `http://localhost:1323/demo/search` → `/demo/search`
  - `{{baseUrl}}/demo/search` → `/demo/search`
  - already-relative `/demo/search` → unchanged
- **Rationale**: `api.http` mixes absolute URLs, IntelliJ `{{var}}` placeholders,
  and relative paths. Only the path participates in the `${method} ${path}`
  comparison key, so normalization keeps matching stable across all three styles.

## R4 — Testing the `?raw` import and parser under Vitest

- **Decision**:
  - `parseApiHttp` is a pure function; unit-test it with inline strings
    (`tests/unit/apiScan.service.spec.ts`) covering: normal parse, base/variable
    stripping, `### name` extraction, malformed-block skipping, empty content.
  - Component tests (`DemoView.spec.ts`, `CommonDebugView.spec.ts`) mock the
    `apiScan` module (`vi.mock('@/services/apiScan')`) and feed a canned endpoint
    list, so they stay decoupled from the real `api.http` content.
- **Rationale**: Vitest runs on Vite, so `?raw` imports resolve natively; mocking
  the service layer keeps component tests deterministic (Principle IV).

## R5 — Where the parser lives and how the composable consumes it

- **Decision**: Put `parseApiHttp` in `src/services/apiScan.ts` (pure, no Vue).
  `useApiDebug` imports `api.http?raw` once and calls `parseApiHttp` inside
  `scan()`; the merge/flag logic already proven in the first implementation is
  reused unchanged.
- **Rationale**: keeps parsing isolated and unit-testable; the composable stays
  the single owner of scan state (scanning / scanError / newEndpointIds / scan),
  consistent with the existing thin-view design.

## Resolved Unknowns Summary

| Unknown                              | Resolution                                    |
| ------------------------------------ | --------------------------------------------- |
| Load mechanism for `api.http`        | Vite `?raw` import (build-time bundle)        |
| Parsing grammar                      | Dependency-free REST Client subset parser     |
| Base URL / `{{var}}` handling        | Strip to path before comparison               |
| Test strategy for `?raw` + parser    | Pure-function unit tests + mocked service     |
| Parser location / composable wiring  | `src/services/apiScan.ts` + `useApiDebug`     |

All `NEEDS CLARIFICATION` items are resolved; no gate-blocking ambiguities remain.
