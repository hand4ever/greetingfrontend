import { describe, it, expect, vi, beforeEach } from 'vitest'

// Intercept axios so sendRequest runs against a controllable client.
const mockClient = vi.hoisted(() => ({
  request: vi.fn(),
  get: vi.fn(),
  interceptors: { response: { use: vi.fn() } },
}))

vi.mock('axios', () => ({
  default: { create: () => mockClient },
  AxiosError: class {},
}))

import { sendRequest, scanBackendApis } from '@/services/api'

describe('sendRequest executor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('normalizes a successful 2xx envelope into ok result', async () => {
    mockClient.request.mockResolvedValue({
      status: 200,
      statusText: 'OK',
      headers: { 'content-type': 'application/json' },
      data: { code: 0, message: '', data: { tag: ['go'] }, trace_id: 't', cost: '1ms' },
    })
    const res = await sendRequest({ method: 'GET', url: '/demo/search' })
    expect(res.ok).toBe(true)
    expect(res.status).toBe(200)
    expect(res.error).toBeNull()
    expect(res.rawBody).toContain('go')
  })

  it('normalizes a business error (envelope code != 0) as error type business', async () => {
    mockClient.request.mockResolvedValue({
      status: 200,
      statusText: 'OK',
      headers: {},
      data: { code: 100001, message: '参数错误', data: null, trace_id: 'abc', cost: '1ms' },
    })
    const res = await sendRequest({ method: 'GET', url: '/demo/x' })
    expect(res.ok).toBe(false)
    expect(res.error?.type).toBe('business')
    expect(res.error?.code).toBe(100001)
    expect(res.error?.traceId).toBe('abc')
  })

  it('normalizes an HTTP error (non-2xx) as error type http', async () => {
    mockClient.request.mockRejectedValue({
      response: {
        status: 404,
        statusText: 'Not Found',
        headers: {},
        data: { code: 0, message: '', data: null, trace_id: 't', cost: '1ms' },
      },
    })
    const res = await sendRequest({ method: 'GET', url: '/demo/missing' })
    expect(res.ok).toBe(false)
    expect(res.error?.type).toBe('http')
    expect(res.status).toBe(404)
  })

  it('normalizes a network failure as error type network', async () => {
    mockClient.request.mockRejectedValue(new Error('ECONNREFUSED'))
    const res = await sendRequest({ method: 'GET', url: '/demo/x' })
    expect(res.ok).toBe(false)
    expect(res.error?.type).toBe('network')
    expect(res.status).toBe(0)
  })
})

describe('scanBackendApis', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('unwraps the endpoint list from the scan API envelope', async () => {
    mockClient.get.mockResolvedValue({
      data: {
        code: 0,
        message: 'ok',
        data: [
          { method: 'GET', path: '/demo/search', description: '标签搜索' },
          { method: 'POST', path: '/demo/new', description: '新增接口' },
        ],
        trace_id: 't',
        cost: '1ms',
      },
    })
    const list = await scanBackendApis()
    expect(list).toHaveLength(2)
    expect(list[0].path).toBe('/demo/search')
    expect(list[1].method).toBe('POST')
  })

  it('propagates errors from the scan API (network/unreachable)', async () => {
    mockClient.get.mockRejectedValue(new Error('ECONNREFUSED'))
    await expect(scanBackendApis()).rejects.toThrow()
  })
})
