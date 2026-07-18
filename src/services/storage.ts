// Centralized localStorage access (Constitution Principle VIII):
// - namespaced under `greeting.`
// - schema-versioned so format changes can migrate safely
// - used ONLY for auxiliary local state (preferences);
//   never the system of record for backend-owned data.

const NAMESPACE = 'greeting.'
const PREFERENCES_KEY = `${NAMESPACE}preferences`
const SCHEMA_VERSION = 1

export interface Preferences {
  lastSelectedEndpointId?: string
  theme: 'light' | 'dark'
}

interface Versioned<T> {
  schemaVersion: number
  data: T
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

export function getPreferences(): Preferences {
  return readVersioned<Preferences>(PREFERENCES_KEY) ?? { theme: 'light' }
}

export function savePreferences(prefs: Preferences): void {
  writeVersioned(PREFERENCES_KEY, prefs)
}
