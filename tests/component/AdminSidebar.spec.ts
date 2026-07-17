import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import AdminSidebar from '@/components/AdminSidebar.vue'

function makeRouter(initial: string): ReturnType<typeof createRouter> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/demo' },
      { path: '/demo', component: { template: '<div/>' } },
      { path: '/common', component: { template: '<div/>' } },
    ],
  })
  router.push(initial)
  return router
}

describe('AdminSidebar (US1/US4)', () => {
  // Only the link for the active route must carry the active class (FR-002).
  it('highlights the active module link (T013)', async () => {
    const router = makeRouter('/common')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const links = wrapper.findAll('.nav-link')
    expect(links).toHaveLength(2)
    const demo = links.find((l) => l.text().includes('Demo 联调'))!
    const common = links.find((l) => l.text().includes('Common 联调'))!
    expect(demo.classes()).not.toContain('router-link-active')
    expect(common.classes()).toContain('router-link-active')
  })

  it('renders module names in Chinese (T013/US4)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const texts = wrapper.findAll('.nav-link').map((l) => l.text())
    expect(texts).toContain('Demo 联调')
    expect(texts).toContain('Common 联调')
  })

  // Vue-driven collapse (replaces sb-admin-2.js jQuery toggle): clicking
  // #sidebarToggle flips the official `.sidebar.toggled` class, no jQuery.
  it('toggles the official .toggled class when #sidebarToggle is clicked (T006/US1)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const sidebar = wrapper.find('[data-testid=side-nav]')
    expect(sidebar.classes()).not.toContain('toggled')
    await wrapper.find('#sidebarToggle').trigger('click')
    expect(sidebar.classes()).toContain('toggled')
    // Toggle back to restore the shared module-level state for other tests.
    await wrapper.find('#sidebarToggle').trigger('click')
    expect(sidebar.classes()).not.toContain('toggled')
  })
})
