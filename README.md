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

To add a new endpoint: create its payload type in `src/types/demo.ts`, register
it in `src/config/demoEndpoints.ts` (the preconfigured, editable list shown in
the console), then call it via the generic `sendRequest` executor in
`src/services/api.ts`.

## Demo 接口联调控制台

The app ships a standalone **Demo 联调** page at the `/demo` route
(`src/views/DemoView.vue`), used to joint-debug the greeting backend's `/demo`
endpoints. It is a Chinese-language, clean two-pane console:

- **Left**: pick a preconfigured endpoint (or construct any request manually —
  method / URL / headers / JSON body) and send.
- **Right**: shows the response (status, duration, headers, body). On
  network / HTTP / business errors the error is shown prominently on the right
  while the left stays editable.
- Requests can be saved to the browser (`localStorage`) and reloaded later.

All request/response state lives in `src/composables/useDemoDebug.ts`; HTTP is
issued only through `sendRequest` in `src/services/api.ts`.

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
├── config/           # frontend-defined module + endpoint catalog
│   ├── modules.ts        # central module registry (drives sidebar + router)
│   ├── demoEndpoints.ts  # demo endpoint catalog (incl. frontend-only welcome)
│   └── commonEndpoints.ts
├── services/         # single HTTP entry point
│   ├── api.ts        # centralized axios client + generic sendRequest executor
│   └── storage.ts    # centralized localStorage helper (saved requests, prefs)
├── composables/      # reactive state used by views
│   ├── useApiDebug.ts    # generic debug controller (welcome-aware)
│   ├── useDemoDebug.ts
│   └── useCommonDebug.ts
├── components/       # thin shell components
│   ├── AdminSidebar.vue  # sidebar rendered from the module registry
│   └── AdminTopbar.vue   # platform title + current module name
├── router/           # routes generated from the module registry
├── types/            # shared domain types (api.ts, demo.ts)
├── views/            # page-level components (DemoView, CommonDebugView)
├── App.vue           # admin shell: sidebar + topbar + <router-view/>
└── main.ts           # app bootstrap (registers router)
tests/
├── setup.ts          # test env localStorage polyfill
├── component/        # Vitest component tests (shell + consoles)
└── unit/             # Vitest unit tests (router, services, style)

### Extending with a new module

Append one `ModuleDef` entry to `src/config/modules.ts` (id / name / icon /
path / lazy `component` / optional `defaultEndpointId`). The sidebar and the
Vue Router routes are generated from this single registry — no shell or layout
code needs to change (FR-008, clarification A).
```
