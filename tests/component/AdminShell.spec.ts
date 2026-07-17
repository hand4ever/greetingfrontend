import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import { modules } from '@/config/modules'

// Build an in-memory router mirroring the production routes generated from the
// central module registry, so the shell can be tested without a real backend.
function makeRouter(initial = '/'): ReturnType<typeof createRouter> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: modules[0].path },
      ...modules.map((m) => ({
        path: m.path,
        name: m.id,
        component: m.component,
        meta: { title: m.name },
      })),
    ],
  })
  router.push(initial)
  return router
}

describe('AdminShell (US1)', () => {
  it('redirects / to the first module (demo) (T012)', async () => {
    const router = makeRouter('/')
    await router.isReady()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/demo')
  })

  it('renders the sidebar with demo and common module links (T012)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    const sideNav = wrapper.find('[data-testid=side-nav]')
    expect(sideNav.exists()).toBe(true)
    const texts = sideNav.findAll('.nav-link').map((l) => l.text())
    expect(texts).toContain('Demo 联调')
    expect(texts).toContain('Common 联调')
  })

  it('renders the topbar (T012)', async () => {
    const router = makeRouter('/demo')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=admin-topbar]').exists()).toBe(true)
  })

  it('loads the shell at a deep-linked module route (T015)', async () => {
    const router = makeRouter('/common')
    await router.isReady()
    await flushPromises()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/common')
    expect(wrapper.find('[data-testid=side-nav]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=admin-topbar]').exists()).toBe(true)
  })
})
