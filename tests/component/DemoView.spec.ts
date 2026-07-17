import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import DemoView from '@/views/DemoView.vue'
import type { ApiResult } from '@/types/api'

// Use the real composable; isolate the two external boundaries.
vi.mock('@/services/api', () => ({
  sendRequest: vi.fn(),
  scanBackendApis: vi.fn(),
}))
vi.mock('@/services/storage', () => ({
  getSavedRequests: vi.fn(() => []),
  saveRequest: vi.fn(),
  deleteSavedRequest: vi.fn(),
}))

import { sendRequest, scanBackendApis } from '@/services/api'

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

describe('DemoView (US1/US2)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(okResult())
  })

  // On entering the demo module, the frontend-only welcome endpoint is selected
  // and rendered without issuing an HTTP request (clarification A).
  it('shows the welcome greeting by default without an HTTP request (T017/US2)', async () => {
    const wrapper = mount(DemoView)
    await flushPromises()
    expect(wrapper.find('[data-testid=response]').text()).toContain('欢迎')
    expect(sendRequest).not.toHaveBeenCalled()
  })

  // A normal debug loop still works: select an endpoint, send, see the response.
  it('selects an endpoint and sends, showing the response (T018/US2)', async () => {
    const wrapper = mount(DemoView)
    await flushPromises()
    await wrapper.find('[data-testid=endpoint-demo-search]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/demo/search?tag=go&tag=web&tag=api' }),
    )
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
  })

  // --- Regression coverage carried over from the pre-shell console tests ---
  it('renders the send button above the endpoint list (US1)', () => {
    const wrapper = mount(DemoView)
    const html = wrapper.html()
    const sendPos = html.indexOf('data-testid="send"')
    const endpointPos = html.indexOf('data-testid="endpoint-demo-search"')
    expect(sendPos).toBeGreaterThanOrEqual(0)
    expect(endpointPos).toBeGreaterThan(sendPos)
  })

  it('keeps save/load request controls present and functional (US1)', () => {
    const wrapper = mount(DemoView)
    expect(wrapper.find('input.save-input').exists()).toBe(true)
    expect(wrapper.find('.save-row .secondary-btn').text()).toContain('保存')
  })

  it('renders Chinese title and left/right panels', () => {
    const wrapper = mount(DemoView)
    expect(wrapper.find('[data-testid=title]').text()).toContain('Demo 接口联调')
    expect(wrapper.find('[data-testid=response]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-demo-search]').exists()).toBe(true)
  })

  it('selecting an endpoint fills the left request editor (US1)', async () => {
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=endpoint-demo-search]').trigger('click')
    await flushPromises()
    expect((wrapper.find('[data-testid=url]').element as HTMLInputElement).value).toBe(
      '/demo/search?tag=go&tag=web&tag=api',
    )
    expect((wrapper.find('[data-testid=method]').element as HTMLSelectElement).value).toBe('GET')
  })

  it('sending shows the response on the right without cross-talk (US1)', async () => {
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=endpoint-demo-search]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
    expect(wrapper.find('[data-testid=response]').text()).toContain('go')
  })

  it('shows a business error prominently on the right, left stays editable (US2)', async () => {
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
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=endpoint-demo-search]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    const errorRegion = wrapper.find('[data-testid=error-region]')
    expect(errorRegion.exists()).toBe(true)
    expect(errorRegion.text()).toContain('business')
    expect(errorRegion.text()).toContain('100001')
    expect((wrapper.find('[data-testid=url]').element as HTMLInputElement).value).toContain(
      '/demo/search',
    )
  })

  it('shows a network error on the right (US2)', async () => {
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 0,
      statusText: '',
      headers: {},
      body: null,
      rawBody: '',
      durationMs: 3,
      error: { type: 'network', message: 'Network Error' },
    })
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=endpoint-demo-echo]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=error-region]').text()).toContain('network')
  })

  it('blocks invalid JSON body before sending (US3)', async () => {
    const wrapper = mount(DemoView)
    const body = wrapper.find('[data-testid=body]')
    await body.setValue('{ this is not json')
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).not.toHaveBeenCalled()
    expect(wrapper.find('[data-testid=error-region]').text()).toContain('请求体不是合法的 JSON')
  })

  it('allows manual request construction (US3)', async () => {
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=url]').setValue('/demo/manual')
    await wrapper.find('[data-testid=method]').setValue('POST')
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'POST', url: '/demo/manual' }),
    )
  })

  it('scans the backend and marks new endpoints with a 新 badge (US1)', async () => {
    ;(scanBackendApis as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      { method: 'GET', path: '/demo/search', description: '标签搜索' },
      { method: 'GET', path: '/demo/brandnew', description: '新增接口' },
    ])
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=scan]').trigger('click')
    await flushPromises()
    const newBtn = wrapper.find('[data-testid=endpoint-scan-GET-demo-brandnew]')
    expect(newBtn.exists()).toBe(true)
    expect(newBtn.find('.new-badge').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-demo-search]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-demo-search] .new-badge').exists()).toBe(false)
  })

  it('fills the editor when a scanned new endpoint is selected (US2)', async () => {
    ;(scanBackendApis as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      { method: 'GET', path: '/demo/brandnew', description: '新增接口' },
    ])
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=scan]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=endpoint-scan-GET-demo-brandnew]').trigger('click')
    await flushPromises()
    expect((wrapper.find('[data-testid=url]').element as HTMLInputElement).value).toBe(
      '/demo/brandnew',
    )
  })

  it('shows a Chinese error and keeps presets usable when scanning fails (US3)', async () => {
    ;(scanBackendApis as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('ECONNREFUSED'),
    )
    const wrapper = mount(DemoView)
    await wrapper.find('[data-testid=scan]').trigger('click')
    await flushPromises()
    const error = wrapper.find('[data-testid=scan-error]')
    expect(error.exists()).toBe(true)
    expect(error.text()).toContain('扫描失败')
    expect(wrapper.find('[data-testid=endpoint-demo-search]').exists()).toBe(true)
  })
})
