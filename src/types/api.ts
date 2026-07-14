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
