// DTOs for the content inspection & error annotation feature (feature 014).
// Field names mirror the backend JSON envelope exactly.

// A generic paginated payload returned by list endpoints.
export interface Page<T> {
  list: T[]
  total: number
  page: number
  page_size: number
}

// Crawl config payload shared by site create/update and config preview.
export interface CrawlConfigReq {
  start_urls: string[]
  crawl_depth: number
  frequency: number
  field_selectors: Record<string, string>
  ua: string
  proxy: string
  cookie: string
}

// Full crawl config returned by the site detail endpoint.
export interface CrawlConfigDetail extends CrawlConfigReq {
  config_version: number
}

// Site list row, augmented with crawl summary and latest task status.
export interface SiteResp {
  id: number
  name: string
  domain_url: string
  domain_type: string
  frequency: number
  enabled: boolean
  created_at: string
  latest_task_status: string
  crawl_depth: number
  config_version: number
}

// Single-site view with the full crawl configuration.
export interface SiteDetailResp extends SiteResp {
  crawl_config: CrawlConfigDetail | null
}

export interface SiteCreateReq {
  name: string
  domain_url: string
  domain_type: string
  frequency: number
  crawl: CrawlConfigReq
}

export interface SiteUpdateReq {
  name?: string
  domain_url?: string
  domain_type?: string
  frequency?: number
  enabled?: boolean
  crawl?: CrawlConfigReq
}

// Inspection task row.
export interface TaskResp {
  id: number
  site_id: number
  status: string
  finding_count: number
  error_msg: string
  started_at: string
  finished_at: string
  created_at: string
}

export interface FindingResp {
  id: number
  finding_type: string
  category: string
  matched_rule: string
  matched_text: string
  severity: string
  location: string
  suggestion: string
  created_at: string
  rect_status: string
}

export interface TaskDetailResp extends TaskResp {
  findings: FindingResp[]
}

export interface RectifyReq {
  status: string
  note: string
}

export interface RectifyResp {
  finding_id: number
  status: string
  note: string
  handled_by: string
  updated_at: string
}

// Dashboard aggregates.
export interface CountItem {
  key: string
  count: number
}

export interface TrendItem {
  date: string
  finding_count: number
  typo: number
  sentence: number
  compliance: number
}

export interface SiteRankItem {
  site_id: number
  site_name: string
  finding_count: number
}

export interface DashboardOverview {
  site_total: number
  task_total: number
  finding_total: number
  abnormal_content_total: number
}

export interface DashboardFeedback {
  ignored_total: number
  confirmed_total: number
}

export interface DashboardResp {
  days: number
  overview: DashboardOverview
  type_distribution: CountItem[] | null
  severity_distribution: CountItem[] | null
  trend: TrendItem[]
  site_ranking: SiteRankItem[]
  feedback: DashboardFeedback
}

// Rectification report.
export interface ReportSummary {
  finding_total: number
  confirmed: number
  ignored: number
  fixed: number
  rechecked: number
}

export interface IgnoredNote {
  finding_id: number
  note: string
}

export interface ReportItem {
  finding_id: number
  finding_type: string
  severity: string
  matched_text: string
  suggestion: string
  status: string
  updated_at: string
}

export interface ReportResp {
  site_id: number
  period: string
  summary: ReportSummary
  ignored_notes: IgnoredNote[] | null
  items: ReportItem[] | null
  csv?: string
}

// Risk word library.
export interface RiskWordReq {
  category: string
  term: string
  suggestion: string
  severity: string
  enabled?: boolean
}

export interface RiskWordResp {
  id: number
  category: string
  term: string
  suggestion: string
  severity: string
  enabled: boolean
  created_at: string
}

// In-app notifications.
export interface NotifyResp {
  id: number
  level: string
  title: string
  content: string
  read_flag: boolean
  site_id: number | null
  task_id: number | null
  created_at: string
}

export interface SchedulerStatusResp {
  running: boolean
  site_total: number
  enabled_site_total: number
  global_concurrency: number
  last_tick_at: string
  next_sites: { site_id: number; next_run_at: string }[]
}
