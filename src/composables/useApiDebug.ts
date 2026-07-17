import { ref } from 'vue'
import { sendRequest, scanBackendApis } from '@/services/api'
import type {
  ApiResult,
  HttpMethod,
  RequestConfig,
  EndpointDef,
  BackendEndpoint,
} from '@/types/api'
import {
  saveRequest as persistRequest,
  getSavedRequests,
  deleteSavedRequest,
  type SavedRequest,
} from '@/services/storage'

// Generic stateful controller for an API debug console. Keeps all
// request/response state out of the view and ensures HTTP is only ever issued
// through the centralized sendRequest (Constitution Principle II).
// `endpoints` is the preset list shown in the console (demo, common, ...);
// users may still construct any request manually via the URL/body editors.
export function useApiDebug(endpoints: EndpointDef[]) {
  const presetEndpoints = endpoints
  const endpointList = ref<EndpointDef[]>(endpoints)
  const selectedEndpointId = ref<string | null>(null)
  const method = ref<HttpMethod>('GET')
  const url = ref<string>('')
  const headersText = ref<string>('Content-Type: application/json')
  const bodyText = ref<string>('')
  const result = ref<ApiResult | null>(null)
  const loading = ref(false)
  const clientError = ref<string | null>(null)
  const savedRequests = ref<SavedRequest[]>(getSavedRequests())
  const scanning = ref(false)
  const scanError = ref<string | null>(null)
  const newEndpointIds = ref<Set<string>>(new Set<string>())

  function parseHeaders(text: string): Record<string, string> {
    const headers: Record<string, string> = {}
    for (const line of text.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed) continue
      const idx = trimmed.indexOf(':')
      if (idx === -1) continue
      const key = trimmed.slice(0, idx).trim()
      const value = trimmed.slice(idx + 1).trim()
      if (key) headers[key] = value
    }
    return headers
  }

  function serializeHeaders(headers: Record<string, string>): string {
    return Object.entries(headers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n')
  }

  // Resolve `:param` placeholders from params; remaining params become the
  // query string (arrays expand to repeated keys, e.g. ?tag=a&tag=b).
  function buildUrl(path: string, params?: Record<string, string | string[]>): string {
    let resolved = path
    const query: string[] = []
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (resolved.includes(`:${key}`)) {
          resolved = resolved.replace(`:${key}`, encodeURIComponent(String(value)))
        } else if (Array.isArray(value)) {
          for (const item of value) query.push(`${key}=${encodeURIComponent(item)}`)
        } else {
          query.push(`${key}=${encodeURIComponent(value)}`)
        }
      }
    }
    return resolved + (query.length ? `?${query.join('&')}` : '')
  }

  function selectEndpoint(id: string): void {
    const endpoint = endpointList.value.find((e) => e.id === id)
    if (!endpoint) return
    selectedEndpointId.value = id
    method.value = endpoint.method
    url.value = buildUrl(endpoint.path, endpoint.defaultParams)
    bodyText.value = endpoint.defaultBody ? JSON.stringify(endpoint.defaultBody, null, 2) : ''
    headersText.value = serializeHeaders({
      'Content-Type': 'application/json',
      ...(endpoint.defaultHeaders ?? {}),
    })
    clientError.value = null
    // Frontend-only welcome endpoint: render the greeting without an HTTP call.
    if (endpoint.kind === 'welcome') {
      result.value = {
        ok: true,
        status: 200,
        statusText: 'OK',
        headers: {},
        body: null,
        rawBody: endpoint.welcomeMessage ?? '',
        durationMs: 0,
        error: null,
      }
      return
    }
    result.value = null
  }

  function clearEndpoint(): void {
    selectedEndpointId.value = null
  }

  // Build a stable id for a scanned endpoint so the view's v-for key stays
  // consistent across re-scans. Path segments collapse to a safe slug, with
  // leading/trailing slashes trimmed and runs of separators collapsed.
  function scannedId(endpoint: BackendEndpoint): string {
    const slug = endpoint.path
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    return `scan-${endpoint.method}-${slug}`
  }

  function toEndpointDef(endpoint: BackendEndpoint): EndpointDef {
    return {
      id: scannedId(endpoint),
      name: endpoint.name ?? endpoint.description ?? endpoint.path,
      method: endpoint.method,
      path: endpoint.path,
      description: endpoint.description ?? '扫描发现的接口',
    }
  }

  // Query the backend for its full endpoint list, then merge any endpoint that
  // is not already present in the preset list into the console's endpoint list
  // and flag it as "new" so the UI can highlight it. Frontend-only welcome
  // endpoints are excluded from the new-endpoint comparison (clarification A).
  // Failures are captured in `scanError` and never break the existing debug
  // capabilities.
  async function scan(): Promise<void> {
    scanning.value = true
    scanError.value = null
    newEndpointIds.value = new Set<string>()
    try {
      const backend = await scanBackendApis()
      const scanned = backend
        .filter((e) => e.method && e.path)
        .map((e) => toEndpointDef(e))
      const presetKeys = new Set(
        presetEndpoints
          .filter((e) => e.kind !== 'welcome')
          .map((e) => `${e.method} ${e.path}`),
      )
      const merged: EndpointDef[] = [...presetEndpoints]
      const newIds = new Set<string>()
      for (const ep of scanned) {
        if (!presetKeys.has(`${ep.method} ${ep.path}`) && !merged.some((m) => m.id === ep.id)) {
          merged.push(ep)
          newIds.add(ep.id)
        }
      }
      endpointList.value = merged
      newEndpointIds.value = newIds
    } catch {
      scanError.value = '接口扫描失败,请确认后端服务可用'
    } finally {
      scanning.value = false
    }
  }

  function validateBody(): string | null {
    const text = bodyText.value.trim()
    if (!text) return null
    const headers = parseHeaders(headersText.value)
    const contentType = headers['Content-Type'] ?? headers['content-type'] ?? ''
    if (contentType.includes('application/json')) {
      try {
        JSON.parse(text)
      } catch {
        return '请求体不是合法的 JSON'
      }
    }
    return null
  }

  async function send(): Promise<void> {
    const bodyError = validateBody()
    if (bodyError) {
      clientError.value = bodyError
      return
    }
    clientError.value = null
    const cfg: RequestConfig = {
      method: method.value,
      url: url.value,
      headers: parseHeaders(headersText.value),
      body: bodyText.value,
    }
    loading.value = true
    try {
      result.value = await sendRequest(cfg)
    } finally {
      loading.value = false
    }
  }

  function saveCurrent(name: string): void {
    const trimmed = name.trim()
    if (!trimmed) return
    persistRequest({
      name: trimmed,
      method: method.value,
      url: url.value,
      headers: parseHeaders(headersText.value),
      body: bodyText.value,
    })
    savedRequests.value = getSavedRequests()
  }

  function loadSaved(id: string): void {
    const req = savedRequests.value.find((r) => r.id === id)
    if (!req) return
    selectedEndpointId.value = null
    method.value = req.method
    url.value = req.url
    headersText.value = serializeHeaders(req.headers)
    bodyText.value = req.body
    clientError.value = null
    result.value = null
  }

  function removeSaved(id: string): void {
    deleteSavedRequest(id)
    savedRequests.value = getSavedRequests()
  }

  return {
    endpoints: endpointList,
    selectedEndpointId,
    method,
    url,
    headersText,
    bodyText,
    result,
    loading,
    clientError,
    savedRequests,
    scanning,
    scanError,
    newEndpointIds,
    selectEndpoint,
    clearEndpoint,
    scan,
    send,
    saveCurrent,
    loadSaved,
    removeSaved,
  }
}
