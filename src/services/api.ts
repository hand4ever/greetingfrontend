import axios, { type AxiosError } from 'axios'
import type { ApiEnvelope, ApiResult, RequestConfig, BackendEndpoint } from '@/types/api'

// Centralized API client (Constitution Principle II).
// Base URL defaults to the backend on port 1323 and is overridable via env.
const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:1323'

// Serialize array query params without brackets: ?tag=go&tag=web (echo binding).
export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  paramsSerializer: {
    indexes: null,
  },
})

// The backend returns HTTP 200 even on business errors; the envelope `code`
// field signals success (0) vs failure (e.g. 100001). Reject so callers can
// surface a user-facing message instead of treating errors as success.
apiClient.interceptors.response.use(
  (response) => {
    const body = response.data as ApiEnvelope<unknown>
    if (body && typeof body.code === 'number' && body.code !== 0) {
      return Promise.reject(new ApiError(body.code, body.message, body.trace_id))
    }
    return response
  },
  (error) => Promise.reject(error),
)

// Extract the `data` payload from a successful envelope response.
export function unwrap<T>(response: { data: ApiEnvelope<T> }): T {
  return response.data.data
}

// Scan the backend for all available API endpoints. Returns the raw list of
// backend-exposed endpoints (method + path); the response interceptor rejects
// on a non-zero envelope `code`, so a business error surfaces as a rejected
// promise to the caller (Constitution: surface errors, never silent).
export async function scanBackendApis(): Promise<BackendEndpoint[]> {
  const res = await apiClient.get<ApiEnvelope<BackendEndpoint[]>>('/common/apis')
  return unwrap(res)
}

// Error type for business-level failures reported via the envelope `code`.
export class ApiError extends Error {
  code: number
  traceId?: string

  constructor(code: number, message: string, traceId?: string) {
    super(message || `request failed with code ${code}`)
    this.name = 'ApiError'
    this.code = code
    this.traceId = traceId
  }
}

// Convert axios response/request headers into a plain string map.
function normalizeHeaders(headers: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  if (headers && typeof headers === 'object') {
    const withForEach = headers as {
      forEach?: (cb: (value: string, key: string) => void) => void
    }
    if (typeof withForEach.forEach === 'function') {
      withForEach.forEach((value, key) => {
        result[key] = String(value)
      })
    } else {
      for (const [key, value] of Object.entries(headers as Record<string, unknown>)) {
        result[key] = String(value)
      }
    }
  }
  return result
}

function toRawBody(data: unknown): string {
  if (typeof data === 'string') return data
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

// Generic request executor for the debug console. Unifies success and all
// failure modes (network / HTTP / business) into a single ApiResult so the
// UI can render them uniformly (Constitution Principle II: surface errors).
// `validateStatus: () => true` keeps non-2xx responses from throwing so the
// right panel can show the raw HTTP error.
export async function sendRequest(cfg: RequestConfig): Promise<ApiResult> {
  const start = performance.now()
  const headers = {
    'Content-Type': 'application/json',
    ...(cfg.headers ?? {}),
  }

  try {
    const res = await apiClient.request({
      method: cfg.method,
      url: cfg.url,
      data: cfg.body || undefined,
      headers,
      validateStatus: () => true,
    })
    const durationMs = performance.now() - start
    const envelope = res.data as ApiEnvelope<unknown> | undefined
    const isBusinessError =
      res.status >= 200 &&
      res.status < 300 &&
      envelope != null &&
      typeof envelope.code === 'number' &&
      envelope.code !== 0

    if (isBusinessError) {
      return {
        ok: false,
        status: res.status,
        statusText: res.statusText,
        headers: normalizeHeaders(res.headers),
        body: res.data,
        rawBody: toRawBody(res.data),
        durationMs,
        error: {
          type: 'business',
          code: envelope.code,
          message: envelope.message || `业务错误(${envelope.code})`,
          traceId: envelope.trace_id,
        },
      }
    }

    return {
      ok: res.status >= 200 && res.status < 300,
      status: res.status,
      statusText: res.statusText,
      headers: normalizeHeaders(res.headers),
      body: res.data,
      rawBody: toRawBody(res.data),
      durationMs,
      error: null,
    }
  } catch (err) {
    const durationMs = performance.now() - start

    // Business error rejected by the response interceptor.
    if (err instanceof ApiError) {
      return {
        ok: false,
        status: 0,
        statusText: '',
        headers: {},
        body: null,
        rawBody: '',
        durationMs,
        error: {
          type: 'business',
          code: err.code,
          message: err.message,
          traceId: err.traceId,
        },
      }
    }

    // HTTP error (non-2xx that reached the error path) or network failure.
    const axiosErr = err as AxiosError
    const response = axiosErr.response
    if (response) {
      return {
        ok: false,
        status: response.status,
        statusText: response.statusText,
        headers: normalizeHeaders(response.headers),
        body: response.data,
        rawBody: toRawBody(response.data),
        durationMs,
        error: {
          type: 'http',
          statusText: response.statusText,
          message: `HTTP ${response.status} ${response.statusText}`.trim(),
        },
      }
    }

    return {
      ok: false,
      status: 0,
      statusText: '',
      headers: {},
      body: null,
      rawBody: '',
      durationMs,
      error: {
        type: 'network',
        message: axiosErr.message || '网络请求失败',
      },
    }
  }
}
