// Domain models for the /common endpoints of the greeting backend.
// These are read-only projections of the backend `common` route.

// GET /common/version -> application version info.
// Frontend uses camelCase; the service maps the backend snake_case keys
// (`build_time`, `go_version`) into these fields.
export interface VersionInfo {
  version: string
  buildTime: string
  goVersion: string
}

// GET /common/changelog -> array element. Keys mirror the backend contract.
export interface ChangelogEntry {
  date: string
  content: string
}

// GET /common/setting -> array element. `value` may be a string or a number
// (e.g. `server_port` is numeric); render via String(value).
export interface SettingItem {
  key: string
  value: string | number
  description: string
}
