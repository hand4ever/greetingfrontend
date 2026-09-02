// API client for the content inspection feature (feature 014).
// Follows the existing convention in services/api.ts: reuse the shared
// axios instance and unwrap the envelope `data` payload.
import { apiClient, unwrap } from '@/services/api'
import type { ApiEnvelope } from '@/types/api'
import type {
  CrawlConfigReq,
  DashboardResp,
  NotifyResp,
  Page,
  RectifyReq,
  RectifyResp,
  ReportResp,
  RiskWordReq,
  RiskWordResp,
  SchedulerStatusResp,
  SiteCreateReq,
  SiteDetailResp,
  SiteResp,
  SiteUpdateReq,
  TaskDetailResp,
  TaskResp,
} from '@/types/inspect'

const BASE = '/inspect'

// ----- Sites -----
export async function listSites(): Promise<SiteResp[]> {
  const res = await apiClient.get<ApiEnvelope<SiteResp[]>>(`${BASE}/sites`)
  return unwrap(res)
}

export async function getSite(id: number): Promise<SiteDetailResp> {
  const res = await apiClient.get<ApiEnvelope<SiteDetailResp>>(`${BASE}/sites/${id}`)
  return unwrap(res)
}

export async function createSite(payload: SiteCreateReq): Promise<SiteDetailResp> {
  const res = await apiClient.post<ApiEnvelope<SiteDetailResp>>(`${BASE}/sites`, payload)
  return unwrap(res)
}

export async function updateSite(id: number, payload: SiteUpdateReq): Promise<SiteDetailResp> {
  const res = await apiClient.put<ApiEnvelope<SiteDetailResp>>(`${BASE}/sites/${id}`, payload)
  return unwrap(res)
}

export async function deleteSite(id: number): Promise<void> {
  await apiClient.delete(`${BASE}/sites/${id}`)
}

export async function inspectSite(id: number): Promise<TaskResp> {
  const res = await apiClient.post<ApiEnvelope<TaskResp>>(`${BASE}/sites/${id}/inspect`, {})
  return unwrap(res)
}

// ----- Tasks -----
export async function listTasks(params: {
  site_id?: number
  status?: string
  page?: number
  page_size?: number
}): Promise<Page<TaskResp>> {
  const res = await apiClient.get<ApiEnvelope<Page<TaskResp>>>(`${BASE}/tasks`, { params })
  return unwrap(res)
}

export async function getTask(id: number): Promise<TaskDetailResp> {
  const res = await apiClient.get<ApiEnvelope<TaskDetailResp>>(`${BASE}/tasks/${id}`)
  return unwrap(res)
}

// ----- Findings / rectification -----
export async function rectifyFinding(id: number, payload: RectifyReq): Promise<RectifyResp> {
  const res = await apiClient.post<ApiEnvelope<RectifyResp>>(
    `${BASE}/findings/${id}/rectify`,
    payload,
  )
  return unwrap(res)
}

export async function getReport(params: {
  site_id?: number
  period?: string
  status?: string
  format?: string
}): Promise<ReportResp> {
  const res = await apiClient.get<ApiEnvelope<ReportResp>>(`${BASE}/reports`, { params })
  return unwrap(res)
}

// ----- Dashboard -----
export async function getDashboard(days: number): Promise<DashboardResp> {
  const res = await apiClient.get<ApiEnvelope<DashboardResp>>(`${BASE}/dashboard`, {
    params: { days },
  })
  return unwrap(res)
}

// ----- Risk words -----
export async function listRiskWords(params: {
  category?: string
  enabled?: boolean
  keyword?: string
  page?: number
  page_size?: number
}): Promise<Page<RiskWordResp>> {
  const res = await apiClient.get<ApiEnvelope<Page<RiskWordResp>>>(`${BASE}/risk-words`, {
    params,
  })
  return unwrap(res)
}

export async function createRiskWord(payload: RiskWordReq): Promise<RiskWordResp> {
  const res = await apiClient.post<ApiEnvelope<RiskWordResp>>(`${BASE}/risk-words`, payload)
  return unwrap(res)
}

export async function updateRiskWord(id: number, payload: RiskWordReq): Promise<RiskWordResp> {
  const res = await apiClient.put<ApiEnvelope<RiskWordResp>>(`${BASE}/risk-words/${id}`, payload)
  return unwrap(res)
}

export async function deleteRiskWord(id: number): Promise<void> {
  await apiClient.delete(`${BASE}/risk-words/${id}`)
}

// ----- Notifications -----
export async function listNotifications(params: {
  read_flag?: boolean
  page?: number
  page_size?: number
}): Promise<Page<NotifyResp>> {
  const res = await apiClient.get<ApiEnvelope<Page<NotifyResp>>>(`${BASE}/notifications`, {
    params,
  })
  return unwrap(res)
}

export async function markNotificationRead(id: number): Promise<void> {
  await apiClient.put(`${BASE}/notifications/${id}/read`)
}

// ----- Scheduler -----
export async function getSchedulerStatus(): Promise<SchedulerStatusResp> {
  const res = await apiClient.get<ApiEnvelope<SchedulerStatusResp>>(`${BASE}/scheduler/status`)
  return unwrap(res)
}

// Convenience re-export so callers can pass a crawl config type directly.
export type { CrawlConfigReq }
