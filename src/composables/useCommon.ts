import { ref } from 'vue'
import { getChangelog, getSettings, getVersion } from '@/services/common'
import { ApiError } from '@/services/api'
import type { ChangelogEntry, SettingItem, VersionInfo } from '@/types/common'

// Stateful controller for the Common 系统信息 page. Fetches the three
// read-only endpoints concurrently and keeps all state out of the view.
// State machine: idle -> loading -> ready | error -> (reload) -> loading.
// Any failure (ApiError / network) is surfaced via `error` and never silent
// (Constitution Principle II, FR-007).
export function useCommon() {
  const version = ref<VersionInfo | null>(null)
  const changelog = ref<ChangelogEntry[]>([])
  const settings = ref<SettingItem[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function reload(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const [v, c, s] = await Promise.all([getVersion(), getChangelog(), getSettings()])
      version.value = v
      changelog.value = c
      settings.value = s
    } catch (err) {
      // Reset to avoid rendering partial/stale data on failure.
      version.value = null
      changelog.value = []
      settings.value = []
      if (err instanceof ApiError) {
        error.value = err.message
      } else if (err instanceof Error) {
        error.value = err.message || '加载失败,请稍后重试'
      } else {
        error.value = '加载失败,请稍后重试'
      }
    } finally {
      loading.value = false
    }
  }

  return {
    version,
    changelog,
    settings,
    loading,
    error,
    reload,
  }
}
