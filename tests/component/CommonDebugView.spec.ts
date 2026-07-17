import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CommonDebugView from '@/views/CommonDebugView.vue'
import type { ApiResult } from '@/types/api'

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
    body: { code: 0, message: '', data: { version: '1.0.0' }, trace_id: 't', cost: '1ms' },
    rawBody: JSON.stringify({ code: 0, message: '', data: { version: '1.0.0' } }, null, 2),
    durationMs: 12,
    error: null,
  }
}

describe('CommonDebugView (US2/US3)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(okResult())
  })

  // T021: a full debug loop inside the common module (select -> send -> response).
  it('opens common, selects an endpoint and shows the response (T021/US3)', async () => {
    const wrapper = mount(CommonDebugView)
    expect(wrapper.find('[data-testid=title]').text()).toContain('Common 联调')
    await wrapper.find('[data-testid=endpoint-common-version]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/common/version' }),
    )
  })

  it('shows Chinese title and the 3 common endpoint presets (US2)', () => {
    const wrapper = mount(CommonDebugView)
    expect(wrapper.find('[data-testid=title]').text()).toContain('Common 联调')
    expect(wrapper.find('[data-testid=endpoint-common-version]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-common-changelog]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-common-setting]').exists()).toBe(true)
  })

  it('sends a preset request and shows the response on the right (US2)', async () => {
    const wrapper = mount(CommonDebugView)
    await wrapper.find('[data-testid=endpoint-common-version]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid=send]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=status-bar]').text()).toContain('成功')
    expect(sendRequest).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', url: '/common/version' }),
    )
  })

  it('renders the send button at the top, above the endpoint list (US2)', () => {
    const wrapper = mount(CommonDebugView)
    const html = wrapper.html()
    expect(html.indexOf('data-testid="send"')).toBeLessThan(
      html.indexOf('data-testid="endpoint-common-version"'),
    )
  })

  it('scans the backend and marks new endpoints with a 新 badge (US1)', async () => {
    ;(scanBackendApis as unknown as ReturnType<typeof vi.fn>).mockResolvedValue([
      { method: 'GET', path: '/common/version', description: '系统版本' },
      { method: 'GET', path: '/common/fresh', description: '新增接口' },
    ])
    const wrapper = mount(CommonDebugView)
    await wrapper.find('[data-testid=scan]').trigger('click')
    await flushPromises()
    const newBtn = wrapper.find('[data-testid=endpoint-scan-GET-common-fresh]')
    expect(newBtn.exists()).toBe(true)
    expect(newBtn.find('.new-badge').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-common-version]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=endpoint-common-version] .new-badge').exists()).toBe(false)
  })

  it('shows a Chinese error and keeps presets usable when scanning fails (US3)', async () => {
    ;(scanBackendApis as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('ECONNREFUSED'),
    )
    const wrapper = mount(CommonDebugView)
    await wrapper.find('[data-testid=scan]').trigger('click')
    await flushPromises()
    const error = wrapper.find('[data-testid=scan-error]')
    expect(error.exists()).toBe(true)
    expect(error.text()).toContain('扫描失败')
    expect(wrapper.find('[data-testid=endpoint-common-version]').exists()).toBe(true)
  })
})
