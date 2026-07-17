import { describe, it, expect } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { router } from '@/router'

describe('router', () => {
  it('redirects / to the first module (demo) (US1)', async () => {
    await router.push('/')
    await router.isReady()
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/demo')
  })

  it('resolves /common to the Common 联调 module (US2)', async () => {
    await router.push('/common')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('common')
  })
})
