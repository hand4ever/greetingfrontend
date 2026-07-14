# Greeting Frontend

Frontend presentation layer for the Greeting backend API (served on port **1323**).
Built with **Vue 3 + TypeScript + Vite**, following the project constitution in
`.specify/memory/constitution.md`.

## Rules of the project

See `.specify/memory/constitution.md` for the full, authoritative rules. Highlights:

- Frontend-only: no backend / database / server logic in this repo.
- All API access goes through a single client (`src/services/api.ts`); components
  never call HTTP directly.
- Default API base URL is `http://localhost:1323`, overridable via `VITE_API_BASE_URL`.
- TypeScript `strict` mode; `any` is prohibited without justification.
- Git commit messages and code comments are written in English.

## Backend API contract

Base URL: `http://localhost:1323`. All responses use a standard envelope
(even errors return HTTP 200):

```json
{ "code": 0, "message": "", "data": ..., "trace_id": "...", "cost": "..." }
```

`code === 0` means success; `code === 100001` is a business error (message set),
`100002` is a network error. The client (`src/services/api.ts`) rejects with
`ApiError` when `code !== 0`.

Current endpoints (group `/demo`):

| Method | Path                   | Query / Param        | Returns (`data`)            |
| ------ | ---------------------- | -------------------- | --------------------------- |
| GET    | `/demo/search`         | `?tag=a&tag=b`       | `Filter { tag: string[] }`  |
| GET    | `/demo/err/debug/:str` | path `:str`          | `Echo { str: string }`      |
| GET    | `/demo/user/phone`     | —                    | `User`                      |
| GET    | `/demo/sha256`         | `?text=...`          | `Sha256Response { input, hash }` |

To add a new endpoint: create its payload type in `src/types/demo.ts`, add a
function in `src/services/demo.ts`, then consume it from a composable/view.

## Getting started

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev
```

## Scripts

| Script              | Description                              |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the Vite dev server                |
| `npm run build`     | Type-check (`vue-tsc`) and build         |
| `npm run type-check`| Run `vue-tsc --noEmit`                    |
| `npm run lint`      | Lint TypeScript sources with ESLint      |
| `npm run test`      | Run unit/component tests with Vitest     |

## Configuration

Copy `.env.example` to `.env` (or `.env.local`) to override local settings:

```bash
VITE_API_BASE_URL=http://localhost:1323
```

## Project structure

```text
src/
├── services/         # API client + feature services (single HTTP entry point)
│   ├── api.ts        # centralized axios client (base URL from env)
│   └── greeting.ts   # greeting endpoint calls
├── composables/      # reactive state used by views
│   └── useGreeting.ts
├── types/            # shared domain types
├── views/            # page-level components
└── main.ts           # app bootstrap
tests/
└── unit/             # Vitest unit & component tests
```
