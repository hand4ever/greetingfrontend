import { apiClient, unwrap } from '@/services/api'
import type { ApiEnvelope } from '@/types/api'
import type { ChangelogEntry, SettingItem, VersionInfo } from '@/types/common'

// Service functions for the `common` route. All HTTP goes through the
// centralized apiClient (Constitution Principle II); components never call
// HTTP directly. Business errors (code !== 0) are rejected as ApiError by the
// response interceptor and surface to the caller.

// Raw backend shape for GET /common/version (snake_case keys).
interface VersionPayload {
  version: string
  build_time: string
  go_version: string
}

// GET /common/version -> version / build time / Go runtime version.
export async function getVersion(): Promise<VersionInfo> {
  const res = await apiClient.get<ApiEnvelope<VersionPayload>>('/common/version')
  const data = unwrap(res)
  return {
    version: data.version,
    buildTime: data.build_time,
    goVersion: data.go_version,
  }
}

// GET /common/changelog -> list of { date, content }.
export async function getChangelog(): Promise<ChangelogEntry[]> {
  const res = await apiClient.get<ApiEnvelope<ChangelogEntry[]>>('/common/changelog')
  return unwrap(res)
}

// GET /common/setting -> list of { key, value, description }.
export async function getSettings(): Promise<SettingItem[]> {
  const res = await apiClient.get<ApiEnvelope<SettingItem[]>>('/common/setting')
  return unwrap(res)
}
