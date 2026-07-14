import { describe, it, expect, beforeEach } from 'vitest'
import {
  getSavedRequests,
  saveRequest,
  deleteSavedRequest,
  getPreferences,
  savePreferences,
} from '@/services/storage'

describe('storage service', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('saves and reads saved requests under the namespaced key', () => {
    expect(getSavedRequests()).toEqual([])
    const saved = saveRequest({
      name: '我的回显',
      method: 'GET',
      url: '/demo/echo',
      headers: { 'Content-Type': 'application/json' },
      body: '',
    })
    expect(saved.id).toBeTruthy()
    expect(getSavedRequests()).toHaveLength(1)
    expect(getSavedRequests()[0].name).toBe('我的回显')
    // namespaced
    expect(localStorage.getItem('greeting.savedRequests')).not.toBeNull()
  })

  it('deletes a saved request by id', () => {
    const saved = saveRequest({
      name: 'r',
      method: 'GET',
      url: '/x',
      headers: {},
      body: '',
    })
    deleteSavedRequest(saved.id)
    expect(getSavedRequests()).toEqual([])
  })

  it('migrates/discards data with a mismatched schema version', () => {
    localStorage.setItem(
      'greeting.savedRequests',
      JSON.stringify({ schemaVersion: 999, data: [{ id: 'old' }] }),
    )
    expect(getSavedRequests()).toEqual([])
  })

  it('preferences default to light theme and persist', () => {
    expect(getPreferences()).toEqual({ theme: 'light' })
    savePreferences({ theme: 'dark' })
    expect(getPreferences().theme).toBe('dark')
    expect(localStorage.getItem('greeting.preferences')).not.toBeNull()
  })
})
