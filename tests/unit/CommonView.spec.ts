import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CommonView from '@/views/CommonView.vue'
import type { ChangelogEntry, SettingItem, VersionInfo } from '@/types/common'

// Isolate the service boundary; exercise the real useCommon composable + view.
vi.mock('@/services/common', () => ({
  getVersion: vi.fn(),
  getChangelog: vi.fn(),
  getSettings: vi.fn(),
}))

import { getVersion, getChangelog, getSettings } from '@/services/common'

const versionFixture: VersionInfo = {
  version: '1.0.0',
  buildTime: '2026-07-14T08:00:00Z',
  goVersion: 'go1.23.0',
}
const changelogFixture: ChangelogEntry[] = [
  { date: '2026-07-14', content: '初始版本发布' },
  { date: '2026-07-10', content: '新增 common 路由' },
]
const settingsFixture: SettingItem[] = [
  { key: 'app_name', value: 'greeting', description: 'Application name' },
  { key: 'server_port', value: 1323, description: 'Server listen port' },
]

const mockVersion = getVersion as unknown as ReturnType<typeof vi.fn>
const mockChangelog = getChangelog as unknown as ReturnType<typeof vi.fn>
const mockSettings = getSettings as unknown as ReturnType<typeof vi.fn>

function mockAllOk(): void {
  mockVersion.mockResolvedValue(versionFixture)
  mockChangelog.mockResolvedValue(changelogFixture)
  mockSettings.mockResolvedValue(settingsFixture)
}

describe('CommonView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAllOk()
  })

  // --- User Story 1: version info ---
  it('renders version info with Chinese labels and verbatim backend values (US1)', async () => {
    const wrapper = mount(CommonView)
    await flushPromises()
    const card = wrapper.find('[data-testid=version-card]')
    expect(card.exists()).toBe(true)
    expect(card.text()).toContain('版本号')
    expect(card.text()).toContain('1.0.0')
    expect(card.text()).toContain('构建时间')
    expect(card.text()).toContain('2026-07-14T08:00:00Z')
    expect(card.text()).toContain('Go 版本')
    expect(card.text()).toContain('go1.23.0')
  })

  it('shows Chinese page title (US1)', async () => {
    const wrapper = mount(CommonView)
    await flushPromises()
    expect(wrapper.find('[data-testid=title]').text()).toContain('系统信息')
  })

  it('does not become the Common 联调 console (US2 regression guard)', async () => {
    const wrapper = mount(CommonView)
    await flushPromises()
    expect(wrapper.text()).not.toContain('Common 联调')
    expect(wrapper.find('[data-testid=send]').exists()).toBe(false)
  })

  // --- User Story 2: changelog ---
  it('renders changelog entries (US2)', async () => {
    const wrapper = mount(CommonView)
    await flushPromises()
    const log = wrapper.find('[data-testid=changelog]')
    expect(log.text()).toContain('初始版本发布')
    expect(log.text()).toContain('2026-07-10')
  })

  it('shows empty state when changelog is empty (US2)', async () => {
    mockChangelog.mockResolvedValue([])
    const wrapper = mount(CommonView)
    await flushPromises()
    expect(wrapper.find('[data-testid=changelog]').text()).toContain('暂无更新日志')
  })

  // --- User Story 3: settings ---
  it('renders settings including numeric value via String() (US3)', async () => {
    const wrapper = mount(CommonView)
    await flushPromises()
    const settings = wrapper.find('[data-testid=settings]')
    expect(settings.text()).toContain('app_name')
    expect(settings.text()).toContain('greeting')
    expect(settings.text()).toContain('server_port')
    expect(settings.text()).toContain('1323')
  })

  it('shows empty state when settings is empty (US3)', async () => {
    mockSettings.mockResolvedValue([])
    const wrapper = mount(CommonView)
    await flushPromises()
    expect(wrapper.find('[data-testid=settings]').text()).toContain('暂无配置')
  })

  // --- User Story 4: error + reload ---
  it('shows a prominent error when a request fails (US4)', async () => {
    mockVersion.mockRejectedValue(new Error('Network Error'))
    const wrapper = mount(CommonView)
    await flushPromises()
    const err = wrapper.find('[data-testid=error-region]')
    expect(err.exists()).toBe(true)
    expect(err.text()).toContain('Network Error')
    // Normal content is not rendered in error state.
    expect(wrapper.find('[data-testid=version-card]').exists()).toBe(false)
  })

  it('recovers after clicking reload (US4)', async () => {
    mockVersion.mockRejectedValueOnce(new Error('Network Error'))
    const wrapper = mount(CommonView)
    await flushPromises()
    expect(wrapper.find('[data-testid=error-region]').exists()).toBe(true)

    // Backend recovers; reload succeeds.
    mockAllOk()
    await wrapper.find('[data-testid=reload-btn]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid=error-region]').exists()).toBe(false)
    expect(wrapper.find('[data-testid=version-card]').text()).toContain('1.0.0')
  })
})
