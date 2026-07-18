import { describe, it, expect, beforeEach } from 'vitest'
import {
  getPreferences,
  savePreferences,
} from '@/services/storage'

describe('storage service', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('preferences default to light theme and persist', () => {
    expect(getPreferences()).toEqual({ theme: 'light' })
    savePreferences({ theme: 'dark' })
    expect(getPreferences().theme).toBe('dark')
    expect(localStorage.getItem('greeting.preferences')).not.toBeNull()
  })
})
