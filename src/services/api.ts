import axios from 'axios'
import type { ApiEnvelope } from '@/types/api'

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
