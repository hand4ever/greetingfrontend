import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  searchByTags,
  echoDebug,
  getUserByPhone,
  computeSha256,
} from '@/services/demo'

// Mock the centralized client + unwrap helper so no real HTTP call is made.
vi.mock('@/services/api', () => ({
  apiClient: {
    get: vi.fn(),
  },
  unwrap: (res: { data: { data: unknown } }) => res.data.data,
}))

import { apiClient } from '@/services/api'

describe('demo service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('searchByTags sends repeated tag params and unwraps data', async () => {
    ;(apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { code: 0, message: '', data: { tag: ['go', 'web'] }, trace_id: 't', cost: '1ms' },
    })

    const result = await searchByTags(['go', 'web'])

    expect(result).toEqual({ tag: ['go', 'web'] })
    expect(apiClient.get).toHaveBeenCalledWith('/demo/search', {
      params: { tag: ['go', 'web'] },
    })
  })

  it('echoDebug builds the path with the encoded string', async () => {
    ;(apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { code: 0, message: '', data: { str: 'a/b' }, trace_id: 't', cost: '1ms' },
    })

    const result = await echoDebug('a/b')

    expect(result.str).toBe('a/b')
    expect(apiClient.get).toHaveBeenCalledWith('/demo/err/debug/a%2Fb')
  })

  it('getUserByPhone returns the user record', async () => {
    const user = {
      id: 1,
      phone: '13636311005',
      name: 'test_user',
      age: 25,
      created_at: '',
      updated_at: '',
    }
    ;(apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { code: 0, message: '', data: user, trace_id: 't', cost: '1ms' },
    })

    expect(await getUserByPhone()).toEqual(user)
  })

  it('computeSha256 returns input and hash', async () => {
    ;(apiClient.get as ReturnType<typeof vi.fn>).mockResolvedValue({
      data: { code: 0, message: '', data: { input: 'x', hash: 'hash' }, trace_id: 't', cost: '1ms' },
    })

    const result = await computeSha256('x')

    expect(result).toEqual({ input: 'x', hash: 'hash' })
    expect(apiClient.get).toHaveBeenCalledWith('/demo/sha256', { params: { text: 'x' } })
  })
})
