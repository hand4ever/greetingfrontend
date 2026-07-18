import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import TestDebugView from '@/views/TestDebugView.vue'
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
    body: { code: 0, message: '', data: { tag: ['go', 'web'] }, trace_id: 't', cost: '1ms' },
    rawBody: JSON.stringify({ code: 0, message: '', data: { tag: ['go', 'web'] } }, null, 2),
    durationMs: 12,
    error: null,
  }
}

function makeRouter(path: string): ReturnType<typeof createRouter> {
  const DUMMY = { template: '<div/>' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path, name: 'demo-search', component: DUMMY, meta: { title: '标签搜索', endpointId: 'demo-search' } }],
  })
  router.push(path)
  return router
}

describe('TestDebugView (US2/US5)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(okResult())
  })

  it('pre-fills method and URL from route meta.endpointId (T022/US2)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    expect((wrapper.find('[data-testid=url]').element as HTMLInputElement).value).toBe(
      '/demo/search?tag=go&tag=web&tag=api',
    )
    expect((wrapper.find('[data-testid=method]').element as HTMLSelectElement).value).toBe('GET')
  })

  it('sends a request and shows the response (T022/US2)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/demo/search?tag=go&tag=web&tag=api' }),
    )
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
  })

  // US5: no scan/save/clear buttons.
  it('does not render scan, save, or clear buttons (US5)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=scan]').exists()).toBe(false)
    expect(wrapper.find('.save-row').exists()).toBe(false)
    expect(wrapper.find('.endpoint-list').exists()).toBe(false)
  })

  it('renders the send button at the top (US2)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    const html = wrapper.html()
    expect(html.indexOf('data-testid="send"')).toBeGreaterThan(0)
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
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=error-region]').exists()).toBe(true)
  })

  it('blocks invalid JSON body before sending (US3)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    const body = wrapper.find('[data-testid=body]')
    await body.setValue('{ this is not json')
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).not.toHaveBeenCalled()
    expect(wrapper.find('[data-testid=error-region]').text()).toContain('请求体不是合法的 JSON')
  })

  it('allows manual request construction (US3)', async () => {
    const router = makeRouter('/test/demo-search')
    await router.isReady()
    const wrapper = mount(TestDebugView, { global: { plugins: [router] } })
    await flushPromises()
    await wrapper.find('[data-testid=url]').setValue('/demo/manual')
    await wrapper.find('[data-testid=method]').setValue('POST')
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'POST', url: '/demo/manual' }),
    )
  })
})
