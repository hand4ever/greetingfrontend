import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DemoView from '@/views/DemoView.vue'

// Mock the composable so the component test stays isolated from the API.
vi.mock('@/composables/useDemo', () => ({
  useDemo: () => ({
    search: { value: null },
    echo: { value: null },
    user: { value: null },
    sha256: { value: null },
    error: { value: null },
    loading: { value: false },
    runAll: vi.fn(),
  }),
}))

describe('DemoView', () => {
  it('renders the heading and reload button', () => {
    const wrapper = mount(DemoView)
    expect(wrapper.find('h1').text()).toContain('Demo')
    expect(wrapper.find('button').exists()).toBe(true)
  })
})
