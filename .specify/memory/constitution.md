<!--
## Sync Impact Report

- Version change: 1.0.0 → 1.1.0 (MINOR: added material guidance — Chinese UI
  requirement and localStorage auxiliary-storage policy; no principle removed
  or redefined)
- Modified principles:
  - I. Frontend-Only Scope: clarify that the backed service is the "greeting"
    backend (no behavior change)
  - II. Backend API Contract: reference the "greeting" backend by name
    (no behavior change)
  - V. English for Commit Messages and Code Comments: clarify that the Chinese
    UI requirement (new VII) does not relax this rule
- Added sections:
  - Core Principles VII. Chinese-First User Interface (中文界面)
  - Core Principles VIII. Local-First Auxiliary Storage (localStorage)
  - Constraints: localStorage is auxiliary only, never the system of record
- Removed sections: none
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ (generic placeholder; Storage field
    may note "backend-primary, localStorage-auxiliary" per feature — no
    hard-coded rule to change)
  - .specify/templates/spec-template.md ✅ (generic; no hard-coded rules)
  - .specify/templates/tasks-template.md ✅ (generic; path conventions note
    "frontend/src"; consistent)
- Follow-up TODOs: none
-->

# Greeting Frontend Constitution

## Core Principles

### I. Frontend-Only Scope (NON-NEGOTIABLE)

This repository is the presentation layer for a separate backend API service
named **greeting** (running on port 1323). It MUST NOT contain backend/business
logic, database access, or server-side persistence. All application data MUST be
retrieved from and submitted to the greeting backend exclusively through its
HTTP API. (Local, browser-only state such as caching and preferences is
permitted — see Principle VIII.)

### II. Backend API Contract (NON-NEGOTIABLE)

- The application MUST communicate with the **greeting** backend only through its
  documented HTTP API.
- The default API base URL is `http://localhost:1323` (development).
- The API base URL MUST be configurable via an environment variable
  (`VITE_API_BASE_URL`), defaulting to `http://localhost:1323` when unset.
- All API access MUST be centralized in a single API client/service module
  (e.g., `src/services/api.ts`); Vue components MUST NOT issue HTTP requests
  directly via `fetch`/axios.
- Every request path MUST include error handling and surface failures to the UI;
  silent failures are prohibited.

### III. Vue 3 + TypeScript + Vite Stack (NON-NEGOTIABLE)

- The frontend MUST be built with Vue 3 (`<script setup>` SFCs), TypeScript,
  and Vite.
- TypeScript MUST be configured with `strict: true`.
- Supporting libraries (Pinia, Vue Router, axios, etc.) MAY be added but MUST
  remain within the Vue/Vite ecosystem.

### IV. Type Safety and Testing

- All new code MUST be statically typed; use of `any` is prohibited except where
  explicitly justified and documented.
- Unit/component tests (Vitest + Vue Test Utils) SHOULD accompany new features.
  When a feature specification requests tests, tests MUST be written and MUST
  fail before the implementation begins.

### V. English for Commit Messages and Code Comments (NON-NEGOTIABLE)

- All git commit messages and in-code comments MUST be written in English.
- This rule is independent of Principle VII: user-facing UI copy is Chinese, but
  developer-facing text (commits, comments) remains English.

### VI. Simplicity (YAGNI)

- Start simple and avoid premature abstraction. Any added complexity MUST be
  justified in the plan's Complexity Tracking section; unjustified complexity
  MUST be rejected at review.

### VII. Chinese-First User Interface (中文界面) (NON-NEGOTIABLE)

- All user-facing UI text — labels, buttons, menus, notifications, and errors
  shown to the user — MUST be written in Simplified Chinese.
- Backend-defined strings (API field names, error codes, enum values) MUST be
  kept as defined by the greeting backend contract and translated for display.
- This requirement does not relax Principle V: commit messages and code comments
  remain English.

### VIII. Local-First Auxiliary Storage (localStorage)

- The greeting backend is the system of record for application data; the
  frontend MUST treat backend responses as authoritative.
- localStorage MAY be used for auxiliary local state only: UI preferences
  (theme/locale), ephemeral form drafts, client-side caches, and auth/session
  tokens.
- localStorage MUST NOT be used as the source of truth for data owned by the
  backend; on conflict, the backend value wins after re-fetch.
- Access to localStorage MUST be centralized in a single storage helper/service
  module; components MUST NOT read or write localStorage directly.
- Stored values MUST be namespaced (e.g., `greeting.`) and schema-versioned to
  allow safe migration.

## Constraints

- No backend or server-side code belongs in this repository.
- CORS and API availability are the greeting backend's responsibility; the
  frontend MUST assume the API is reachable at the configured base URL.
- localStorage is auxiliary only (see Principle VIII); it MUST NOT become the
  system of record for backend-owned data.
- Secrets MUST NOT be committed. Local overrides use `.env` / `.env.local`
  (git-ignored); only non-sensitive defaults may live in `.env.example`.

## Development Workflow

- Features follow the spec-driven workflow:
  `/speckit.specify` -> `/speckit.plan` -> `/speckit.tasks` -> `/speckit.implement`.
- Dev server: `npm run dev` (Vite; points to the greeting backend at port 1323).
- Type-check: `npm run type-check` (vue-tsc); Lint: `npm run lint`.
- Build: `npm run build`.
- Commit after each task or logical group of tasks.

## Governance

- This constitution supersedes all other ad-hoc practices for this repository.
- Amendments require a documented change, a semantic-version bump, and a Sync
  Impact Report.
- All PRs/reviews MUST verify compliance with these principles; complexity that
  cannot be justified MUST be rejected.

**Version**: 1.1.0 | **Ratified**: 2026-07-14 | **Last Amended**: 2026-07-14
