import { ref } from 'vue'
import {
  searchByTags,
  echoDebug,
  getUserByPhone,
  computeSha256,
} from '@/services/demo'
import type { Filter, Echo, User, Sha256Response } from '@/types/demo'

// Reactive state for the demo feature. Add new refs here as endpoints grow.
export function useDemo() {
  const search = ref<Filter | null>(null)
  const echo = ref<Echo | null>(null)
  const user = ref<User | null>(null)
  const sha256 = ref<Sha256Response | null>(null)
  const error = ref<string | null>(null)
  const loading = ref(false)

  async function runAll(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const [s, e, u, h] = await Promise.all([
        searchByTags(['go', 'web', 'api']),
        echoDebug('hello'),
        getUserByPhone(),
        computeSha256('greeting'),
      ])
      search.value = s
      echo.value = e
      user.value = u
      sha256.value = h
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Request failed'
    } finally {
      loading.value = false
    }
  }

  return { search, echo, user, sha256, error, loading, runAll }
}
