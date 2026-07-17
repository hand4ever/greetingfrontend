// Standard response envelope returned by the greeting backend.
// All endpoints wrap their payload in this structure; even business errors use
// HTTP 200 and are signalled via the `code` field (Constitution: API contract).
export interface ApiEnvelope<T> {
  code: number
  message: string
  data: T
  trace_id: string
  cost: string
  extra?: string
}

export const ERR_CODE_OK = 0
export const ERR_CODE_CUSTOM = 100001
export const ERR_CODE_NETWORK = 100002

// HTTP methods supported by the debug console.
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

// Category of a debug endpoint. 'api' (default) issues an HTTP request;
// 'welcome' is a frontend-only greeting rendered without a backend call.
export type EndpointKind = 'api' | 'welcome'

// A request to be executed by the generic executor (sendRequest).
export interface RequestConfig {
  method: HttpMethod
  url: string
  headers?: Record<string, string>
  body?: string
}

// Category of failure surfaced in the result.
export type ApiErrorType = 'network' | 'http' | 'business' | 'client'

// Normalized error info, always rendered in the right panel.
export interface ApiErrorInfo {
  type: ApiErrorType
  code?: number
  message: string
  traceId?: string
  statusText?: string
}

// Normalized result returned by sendRequest, unifying success and all
// failure modes so the UI can render them uniformly (Constitution: errors
// must be surfaced, never silent).
export interface ApiResult {
  ok: boolean
  status: number
  statusText: string
  headers: Record<string, string>
  body: unknown
  rawBody: string
  durationMs: number
  error: ApiErrorInfo | null
}

// A backend endpoint discovered by parsing the local `api.http` file
// (REST Client / IntelliJ HTTP format). Compared against a console's preset
// EndpointDef list to surface new APIs.
export interface BackendEndpoint {
  method: HttpMethod
  path: string
  description?: string
  name?: string
}

// A preconfigured endpoint shown in a debug console's endpoint list.
// The list is frontend-defined and editable in the UI; it does not rely on
// backend discovery. Shared by all console instances (demo, common, ...).
export interface EndpointDef {
  id: string
  name: string
  method: HttpMethod
  path: string
  description: string
  defaultParams?: Record<string, string | string[]>
  defaultBody?: unknown
  defaultHeaders?: Record<string, string>
  // Endpoint category: 'api' (default) issues an HTTP request; 'welcome' is a
  // frontend-only greeting shown without a backend call.
  kind?: EndpointKind
  // Welcome text rendered when kind === 'welcome' (frontend-only, no request).
  welcomeMessage?: string
}
