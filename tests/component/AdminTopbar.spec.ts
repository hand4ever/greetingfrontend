import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import AdminTopbar from '@/components/AdminTopbar.vue'

function makeRouter(initial: string): ReturnType<typeof createRouter> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/demo', component: { template: '<div/>' }, meta: { title: 'Demo 联调' } },
      { path: '/common', component: { template: '<div/>' }, meta: { title: 'Common 联调' } },
    ],
  })
  router.push(initial)
  return router
}

describe('AdminTopbar (US1/US4)', () => {
  // The current module name is read dynamically from the route meta title
  // (clarification B / FR-001).
  it('shows the current module name for demo (T014)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(AdminTopbar, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=module-title]').text()).toBe('Demo 联调')
  })

  it('shows the current module name for common (T014)', async () => {
    const router = makeRouter('/common')
    await router.isReady()
    const wrapper = mount(AdminTopbar, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=module-title]').text()).toBe('Common 联调')
  })

  it('shows the Chinese platform title (US4)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(AdminTopbar, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Greeting 管理后台')
  })
})
