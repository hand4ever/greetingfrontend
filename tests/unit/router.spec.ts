import { describe, it, expect } from 'vitest'
import { router } from '@/router'

describe('router', () => {
  it('resolves /common/debug to the common-debug route (US2)', async () => {
    await router.push('/common/debug')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('common-debug')
    expect(router.currentRoute.value.path).toBe('/common/debug')
  })

  it('keeps /common as the system info route (US2)', async () => {
    await router.push('/common')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('common')
  })
})
