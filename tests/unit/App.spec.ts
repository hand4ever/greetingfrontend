import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from '@/App.vue'
import DemoView from '@/views/DemoView.vue'
import CommonView from '@/views/CommonView.vue'
import CommonDebugView from '@/views/CommonDebugView.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', redirect: '/demo' },
      { path: '/demo', name: 'demo', component: DemoView },
      { path: '/common', name: 'common', component: CommonView },
      { path: '/common/debug', name: 'common-debug', component: CommonDebugView },
    ],
  })
}

describe('App side navigation', () => {
  it('renders a left vertical side-nav with three nav links (US1)', () => {
    const router = makeRouter()
    const wrapper = mount(App, { global: { plugins: [router] } })

    const sideNav = wrapper.find('[data-testid="side-nav"]')
    expect(sideNav.exists()).toBe(true)

    const links = sideNav.findAll('.nav-link')
    expect(links).toHaveLength(3)

    const texts = links.map((l) => l.text())
    expect(texts).toContain('Demo 联调')
    expect(texts).toContain('系统信息')
    expect(texts).toContain('Common 联调')

    const debugLink = links.find((l) => l.text() === 'Common 联调')
    expect(debugLink?.attributes('href')).toContain('/common/debug')
  })

  it('only the active link is highlighted after navigating (US2)', async () => {
    const router = makeRouter()
    router.push('/demo')
    await router.isReady()
    const wrapper = mount(App, { global: { plugins: [router] } })

    // Navigate to /common and confirm only that link gains the active class.
    await router.push('/common')
    await flushPromises()

    const sideNav = wrapper.find('[data-testid="side-nav"]')
    const links = sideNav.findAll('.nav-link')
    expect(links).toHaveLength(3)
    expect(links[0].classes()).toContain('router-link-active')
    expect(links[1].classes()).not.toContain('router-link-active')
    expect(links[2].classes()).not.toContain('router-link-active')
  })
})
