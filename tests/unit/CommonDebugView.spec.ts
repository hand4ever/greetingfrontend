import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CommonDebugView from '@/views/CommonDebugView.vue'
import type { ApiResult } from '@/types/api'

vi.mock('@/services/api', () => ({
  sendRequest: vi.fn(),
}))
vi.mock('@/services/storage', () => ({
  getSavedRequests: vi.fn(() => []),
  saveRequest: vi.fn(),
  deleteSavedRequest: vi.fn(),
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

describe('CommonDebugView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(sendRequest as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(okResult())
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

  it('places the send button at the left of the request action row (US2, FR-001/FR-004)', () => {
    const wrapper = mount(CommonDebugView)
    const actions = wrapper.find('[data-testid=request-actions]')
    expect(actions.exists()).toBe(true)
    expect(actions.find('[data-testid=send]').exists()).toBe(true)
    expect(actions.find('[data-testid=method]').exists()).toBe(true)
    // send is the left-most control inside the action row
    const rowHtml = actions.html()
    expect(rowHtml.indexOf('data-testid="send"')).toBeLessThan(
      rowHtml.indexOf('data-testid="method"'),
    )
  })
})
