import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import { modules } from '@/config/modules'
import type { RouteRecordRaw } from 'vue-router'

// Build an in-memory router mirroring the production routes generated from the
// central module registry, so the shell can be tested without a real backend.
function makeRouter(initial = '/'): ReturnType<typeof createRouter> {
  const DUMMY = { template: '<div/>' }
  function buildRoutes(): RouteRecordRaw[] {
    const flat: RouteRecordRaw[] = []
    for (const m of modules) {
      for (const child of m.children) {
        flat.push({
          path: child.path,
          name: child.id,
          component: DUMMY,
          meta: { title: child.name, endpointId: child.endpointId },
        })
      }
    }
    return flat
  }

  const built = buildRoutes()
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: built[0]?.path ?? '/' },
      ...built,
    ],
  })
  router.push(initial)
  return router
}

describe('AdminShell (US1)', () => {
  it('redirects / to the first submenu page', async () => {
    const router = makeRouter('/')
    await router.isReady()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/test/changelog')
  })

  it('renders the sidebar with test and common module links', async () => {
    const router = makeRouter('/test/changelog')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    const sideNav = wrapper.find('[data-testid=side-nav]')
    expect(sideNav.exists()).toBe(true)
    const texts = sideNav.findAll('.nav-link').map((l) => l.text())
    expect(texts.some((t) => t.includes('测试'))).toBe(true)
    expect(texts.some((t) => t.includes('通用信息'))).toBe(true)
  })

  it('renders the topbar', async () => {
    const router = makeRouter('/test/changelog')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(wrapper.find('[data-testid=admin-topbar]').exists()).toBe(true)
  })

  it('loads the shell at a deep-linked submenu route', async () => {
    const router = makeRouter('/common/version')
    await router.isReady()
    await flushPromises()
    const wrapper = mount(App, { global: { plugins: [router] } })
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/common/version')
    expect(wrapper.find('[data-testid=side-nav]').exists()).toBe(true)
    expect(wrapper.find('[data-testid=admin-topbar]').exists()).toBe(true)
  })
})
