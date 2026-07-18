import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import AdminSidebar from '@/components/AdminSidebar.vue'

const DUMMY = { template: '<div/>' }

function makeRouter(initial: string): ReturnType<typeof createRouter> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/test/changelog' },
      { path: '/test/changelog', component: DUMMY },
      { path: '/common/version', component: DUMMY },
      { path: '/common/setting', component: DUMMY },
    ],
  })
  router.push(initial)
  return router
}

describe('AdminSidebar (US1/US6)', () => {
  // Submenu rendering: each top-level module shows its children when expanded.
  it('renders module names in Chinese (T009/US1)', async () => {
    const router = makeRouter('/test/changelog')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const texts = wrapper.findAll('.nav-link').map((l) => l.text())
    expect(texts.some((t) => t.includes('测试'))).toBe(true)
    expect(texts.some((t) => t.includes('通用信息'))).toBe(true)
  })

  // Clicking a top-level module toggles its submenu (accordion).
  // When the route already matches a submenu, the parent module auto-expands.
  it('expands submenu on module click (T009/US1)', async () => {
    const router = makeRouter('/test/changelog')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()

    // Submenu is auto-expanded because the route matches a child
    expect(wrapper.find('[data-testid=submenu-wrapper].show').exists()).toBe(true)
    expect(wrapper.find('[data-testid=submenu-test-changelog]').exists()).toBe(true)

    // Click "测试" module to collapse it
    const testModule = wrapper.find('[data-testid=module-test]')
    await testModule.trigger('click')
    await flushPromises()

    // Submenu should now be hidden
    expect(wrapper.find('[data-testid=submenu-wrapper].show').exists()).toBe(false)
  })

  // Vue-driven collapse (replaces sb-admin-2.js jQuery toggle).
  it('toggles the official .toggled class when #sidebarToggle is clicked (T006/US1)', async () => {
    const router = makeRouter('/test/changelog')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()
    const sidebar = wrapper.find('[data-testid=side-nav]')
    expect(sidebar.classes()).not.toContain('toggled')
    await wrapper.find('#sidebarToggle').trigger('click')
    expect(sidebar.classes()).toContain('toggled')
    // Toggle back
    await wrapper.find('#sidebarToggle').trigger('click')
    expect(sidebar.classes()).not.toContain('toggled')
  })

  // Root path default page: visiting / should auto-redirect and auto-expand.
  it('auto-expands parent module when visiting a submenu route (T009/US9)', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    const wrapper = mount(AdminSidebar, { global: { plugins: [router] } })
    await flushPromises()

    // 通用信息 module should be auto-expanded when on /common/version
    const submenus = wrapper.findAll('[data-testid=submenu-wrapper].show')
    expect(submenus.length).toBe(1)
    expect(wrapper.find('[data-testid=submenu-common-version]').exists()).toBe(true)
  })
})
