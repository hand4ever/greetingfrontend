import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import CommonDebugView from '@/views/CommonDebugView.vue'
import type { ApiResult } from '@/types/api'

vi.mock('@/services/api', () => ({
  sendRequest: vi.fn(),
}))
vi.mock('@/services/storage', () => ({
  getPreferences: vi.fn(() => ({ theme: 'light' })),
  savePreferences: vi.fn(),
}))

import { sendRequest } from '@/services/api'

function okResult(): ApiResult {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    body: { code: 0, message: '', data: { version: '1.0.0' }, trace_id: 't', cost: '1ms' },
    rawBody: JSON.stringify({ code: 0, message: '', data: { version: '1.0.0' } }, null, 2),
    durationMs: 12,
    error: null,
  }
}

function makeRouter(path: string): ReturnType<typeof createRouter> {
  const DUMMY = { template: '<div/>' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path, name: 'common-version', component: DUMMY, meta: { title: '系统版本', endpointId: 'common-version' } }],
  })
  router.push(path)
  return router
}

describe('CommonDebugView (US2)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(okResult())
  })

  // T016: sub-page mode — endpoint is pre-filled from route meta.
  it('pre-fills method and URL from route meta.endpointId (T016/US2)', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(CommonDebugView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=title]').text()).toContain('系统版本')
    expect((wrapper.find('[data-testid=method]').element as HTMLSelectElement).value).toBe('GET')
    expect((wrapper.find('[data-testid=url]').element as HTMLInputElement).value).toBe('/common/version')
  })

  it('sends a request and shows the response (T016/US2)', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(CommonDebugView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/common/version' }),
    )
  })

  // US5: no scan/save/clear buttons.
  it('does not render scan, save, or clear buttons (US5)', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(CommonDebugView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=scan]').exists()).toBe(false)
    expect(wrapper.find('.save-row').exists()).toBe(false)
    expect(wrapper.find('.link-btn').exists()).toBe(false)
  })

  it('renders the send button at the top (US2)', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(CommonDebugView, { global: { plugins: [router] } })
    await flushPromises()
    const html = wrapper.html()
    expect(html.indexOf('data-testid="send"')).toBeGreaterThan(0)
    expect(wrapper.find('[data-testid=send]').exists()).toBe(true)
  })

  it('shows a business error on the right (US2)', async () => {
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 200,
      statusText: 'OK',
      headers: {},
      body: { code: 100001, message: '参数错误', data: null, trace_id: 'abc', cost: '1ms' },
      rawBody: '',
      durationMs: 9,
      error: { type: 'business', code: 100001, message: '参数错误', traceId: 'abc' },
    })
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(CommonDebugView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=error-region]').exists()).toBe(true)
  })
})
