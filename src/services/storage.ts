import type { HttpMethod } from '@/types/api'

// Centralized localStorage access (Constitution Principle VIII):
// - namespaced under `greeting.`
// - schema-versioned so format changes can migrate safely
// - used ONLY for auxiliary local state (saved requests, preferences);
//   never the system of record for backend-owned data.

const NAMESPACE = 'greeting.'
const SAVED_REQUESTS_KEY = `${NAMESPACE}savedRequests`
const PREFERENCES_KEY = `${NAMESPACE}preferences`
const SCHEMA_VERSION = 1

export interface SavedRequest {
  id: string
  name: string
  method: HttpMethod
  url: string
  headers: Record<string, string>
  body: string
  createdAt: string
}

export interface Preferences {
  lastSelectedEndpointId?: string
  theme: 'light' | 'dark'
}

interface Versioned<T> {
  schemaVersion: number
  data: T
}

// Stable id generator that degrades gracefully (jsdom/test env may lack randomUUID).
function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function readVersioned<T>(key: string): T | null {
  const raw = localStorage.getItem(key)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Versioned<T>
    if (parsed.schemaVersion !== SCHEMA_VERSION) {
      // Schema mismatch: discard and fall back to defaults (safe migration).
      localStorage.removeItem(key)
      return null
    }
    return parsed.data
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

function writeVersioned<T>(key: string, data: T): void {
  const payload: Versioned<T> = { schemaVersion: SCHEMA_VERSION, data }
  localStorage.setItem(key, JSON.stringify(payload))
}

export function getSavedRequests(): SavedRequest[] {
  return readVersioned<SavedRequest[]>(SAVED_REQUESTS_KEY) ?? []
}

export function saveRequest(input: Omit<SavedRequest, 'id' | 'createdAt'>): SavedRequest {
  const list = getSavedRequests()
  const item: SavedRequest = {
    ...input,
    id: uid(),
    createdAt: new Date().toISOString(),
  }
  list.push(item)
  writeVersioned(SAVED_REQUESTS_KEY, list)
  return item
}

export function deleteSavedRequest(id: string): void {
  const list = getSavedRequests().filter((r) => r.id !== id)
  writeVersioned(SAVED_REQUESTS_KEY, list)
}

export function getPreferences(): Preferences {
  return readVersioned<Preferences>(PREFERENCES_KEY) ?? { theme: 'light' }
}

export function savePreferences(prefs: Preferences): void {
  writeVersioned(PREFERENCES_KEY, prefs)
}
