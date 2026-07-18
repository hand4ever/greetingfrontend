import { describe, it, expect } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { router } from '@/router'

describe('router', () => {
  it('redirects / to the first submenu page (test changelog) (US1)', async () => {
    await router.push('/')
    await router.isReady()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/test/changelog')
  })

  it('resolves /common/version to common-version route (US2)', async () => {
    await router.push('/common/version')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('common-version')
  })
})
