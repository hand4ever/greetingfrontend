<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ApiError } from '@/services/api'
import { getReport, getTask, listTasks, rectifyFinding } from '@/services/inspect'
import type { FindingResp, ReportResp, TaskDetailResp, TaskResp } from '@/types/inspect'

const tasks = ref<TaskResp[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
const statusFilter = ref('')

const selected = ref<TaskDetailResp | null>(null)
const detailLoading = ref(false)

// Transient rectification form state keyed by finding id.
const rectForms = reactive<Record<number, { next: string; note: string }>>({})

const report = ref<ReportResp | null>(null)
const reportError = ref<string | null>(null)

function onStatusChange(id: number, e: Event): void {
  const value = (e.target as HTMLSelectElement).value
  rectForms[id] = { ...(rectForms[id] ?? { next: '', note: '' }), next: value }
}

function onNoteInput(id: number, e: Event): void {
  const value = (e.target as HTMLInputElement).value
  rectForms[id] = { ...(rectForms[id] ?? { next: '', note: '' }), note: value }
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const params: Record<string, unknown> = { page: 1, page_size: 50 }
    if (statusFilter.value) params.status = statusFilter.value
    tasks.value = (await listTasks(params)).list
  } catch (err) {
    error.value = err instanceof ApiError ? `加载失败: ${err.message}` : '无法连接到后端'
  } finally {
    loading.value = false
  }
}

async function openTask(task: TaskResp): Promise<void> {
  detailLoading.value = true
  selected.value = null
  report.value = null
  reportError.value = null
  try {
    selected.value = await getTask(task.id)
  } catch (err) {
    error.value = err instanceof ApiError ? `加载任务详情失败: ${err.message}` : '加载失败'
  } finally {
    detailLoading.value = false
  }
}

// Allowed next rectification statuses given the current rect status.
function nextStatuses(current: string): string[] {
  switch (current) {
    case '':
      return ['confirmed', 'ignored']
    case 'confirmed':
      return ['fixed', 'ignored']
    case 'fixed':
      return ['rechecked']
    default:
      return []
  }
}

async function doRectify(f: FindingResp): Promise<void> {
  const form = rectForms[f.id]
  if (!form?.next) return
  try {
    await rectifyFinding(f.id, { status: form.next, note: form.note ?? '' })
    delete rectForms[f.id]
    if (selected.value) {
      selected.value = await getTask(selected.value.id)
    }
  } catch (err) {
    error.value = err instanceof ApiError ? `整改失败: ${err.message}` : '整改失败'
  }
}

async function loadReport(): Promise<void> {
  reportError.value = null
  try {
    report.value = await getReport({ period: '30d', format: 'json' })
  } catch (err) {
    reportError.value = err instanceof ApiError ? `生成报告失败: ${err.message}` : '生成报告失败'
  }
}

function downloadCsv(): void {
  if (!report.value?.csv) return
  const blob = new Blob([report.value.csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'inspection-report.csv'
  a.click()
  URL.revokeObjectURL(url)
}

// Chinese labels for status / severity / rectification state badges.
function statusLabel(s: string): string {
  const m: Record<string, string> = {
    done: '已完成',
    running: '运行中',
    pending: '待处理',
    failed: '失败',
  }
  return m[s] ?? s
}
function sevLabel(s: string): string {
  const m: Record<string, string> = { high: '高', medium: '中', low: '低' }
  return m[s] ?? s
}
function rectLabel(s: string): string {
  const m: Record<string, string> = {
    '': '未处理',
    confirmed: '已确认',
    ignored: '已忽略',
    fixed: '已修复',
    rechecked: '已复核',
  }
  return m[s] ?? s
}

onMounted(load)
</script>

<template>
  <section data-testid="inspect-result">
    <header class="page-head">
      <div>
        <h1 data-testid="title">巡检结果</h1>
        <p class="page-sub">查看各站点巡检任务、发现问题与整改处置。</p>
      </div>
      <button type="button" class="primary-btn" data-testid="report-btn" @click="loadReport">
        生成整改报告
      </button>
    </header>

    <div v-if="loading" data-testid="loading">加载中…</div>
    <div v-else-if="error" class="error-region" data-testid="error">{{ error }}</div>

    <div v-else class="result-layout">
      <!-- Task list -->
      <div class="panel">
        <div class="filter-row">
          <select v-model="statusFilter" data-testid="status-filter" @change="load">
            <option value="">全部状态</option>
            <option value="pending">待处理</option>
            <option value="running">运行中</option>
            <option value="done">完成</option>
            <option value="failed">失败</option>
          </select>
        </div>
        <table class="data-table" data-testid="task-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>站点</th>
              <th>状态</th>
              <th>问题数</th>
              <th>创建时间</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="t in tasks"
              :key="t.id"
              :data-testid="`task-${t.id}`"
              class="clickable"
              @click="openTask(t)"
            >
              <td>{{ t.id }}</td>
              <td>{{ t.site_id }}</td>
              <td><span class="pill" :data-status="t.status">{{ statusLabel(t.status) }}</span></td>
              <td>{{ t.finding_count }}</td>
              <td>{{ t.created_at }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Task detail + findings -->
      <div class="panel">
        <div v-if="detailLoading" data-testid="detail-loading">加载详情…</div>
        <div v-else-if="!selected" class="placeholder" data-testid="detail-empty">
          选择左侧任务查看巡检发现与整改。
        </div>
        <div v-else data-testid="detail">
          <h2>任务 #{{ selected?.id }} · {{ selected?.status }}</h2>
          <p v-if="selected?.error_msg" class="error-region">错误信息: {{ selected?.error_msg }}</p>

          <table v-if="(selected?.findings?.length ?? 0) > 0" class="data-table" data-testid="finding-table">
            <thead>
              <tr>
                <th>类型</th>
                <th>严重度</th>
                <th>命中内容</th>
                <th>建议</th>
                <th>整改状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in (selected?.findings ?? [])" :key="f.id" :data-testid="`finding-${f.id}`">
                <td>{{ f.finding_type }}<br /><small>{{ f.category }}</small></td>
                <td><span class="pill" :data-sev="f.severity">{{ sevLabel(f.severity) }}</span></td>
                <td>{{ f.matched_text }}</td>
                <td>{{ f.suggestion }}</td>
                <td><span class="pill" :data-rect="f.rect_status">{{ rectLabel(f.rect_status) }}</span></td>
                <td>
                  <template v-if="nextStatuses(f.rect_status).length">
                    <select
                      :data-testid="`rect-status-${f.id}`"
                      :value="rectForms[f.id]?.next ?? ''"
                      @change="onStatusChange(f.id, $event)"
                    >
                      <option value="" disabled>选择状态</option>
                      <option v-for="n in nextStatuses(f.rect_status)" :key="n" :value="n">{{ n }}</option>
                    </select>
                    <input
                      placeholder="备注"
                      :data-testid="`rect-note-${f.id}`"
                      :value="rectForms[f.id]?.note ?? ''"
                      @input="onNoteInput(f.id, $event)"
                    />
                    <button
                      type="button"
                      class="link-btn"
                      :data-testid="`rect-btn-${f.id}`"
                      @click="doRectify(f)"
                    >
                      提交
                    </button>
                  </template>
                  <span v-else>已结案</span>
                </td>
              </tr>
            </tbody>
          </table>
          <div v-else class="placeholder">本次巡检未发现任何问题。</div>
        </div>
      </div>
    </div>

    <!-- Report drawer -->
    <div v-if="reportError" class="error-region" data-testid="report-error">{{ reportError }}</div>
    <div v-if="report" class="report-box" data-testid="report">
      <div style="display: flex; justify-content: space-between; align-items: center">
        <h3>整改报告（{{ report.period }}）</h3>
        <button type="button" class="link-btn" data-testid="report-download" @click="downloadCsv">
          下载 CSV
        </button>
      </div>
      <p data-testid="report-summary">
        问题总数 {{ report.summary.finding_total }} · 确认 {{ report.summary.confirmed }} ·
        忽略 {{ report.summary.ignored }} · 已修复 {{ report.summary.fixed }} ·
        复核 {{ report.summary.rechecked }}
      </p>
      <table v-if="report.items?.length" class="data-table" data-testid="report-items">
        <thead>
          <tr>
            <th>发现ID</th>
            <th>类型</th>
            <th>严重度</th>
            <th>命中内容</th>
            <th>状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="it in report.items" :key="it.finding_id">
            <td>{{ it.finding_id }}</td>
            <td>{{ it.finding_type }}</td>
            <td>{{ it.severity }}</td>
            <td>{{ it.matched_text }}</td>
            <td>{{ it.status || '—' }}</td>
          </tr>
        </tbody>
      </table>
      <div v-else class="placeholder">暂无整改记录。</div>
    </div>
  </section>
</template>
