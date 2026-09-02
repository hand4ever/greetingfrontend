<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ApiError } from '@/services/api'
import {
  createSite,
  deleteSite,
  inspectSite,
  listSites,
  updateSite,
} from '@/services/inspect'
import type { SiteDetailResp, SiteResp } from '@/types/inspect'

const DOMAIN_TYPES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A11']

const sites = ref<SiteResp[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const showForm = ref(false)
const editing = ref<SiteDetailResp | null>(null)
const saving = ref(false)
const formError = ref<string | null>(null)

const form = reactive({
  name: '',
  domain_url: '',
  domain_type: 'A1',
  frequency: 86400,
  enabled: true,
  start_urls: '',
  crawl_depth: 1,
  crawl_frequency: 86400,
  field_selectors: '{\n  "title": "h1",\n  "content": ".TRS_Editor"\n}',
  ua: '',
  proxy: '',
  cookie: '',
})

function resetForm(): void {
  form.name = ''
  form.domain_url = ''
  form.domain_type = 'A1'
  form.frequency = 86400
  form.enabled = true
  form.start_urls = ''
  form.crawl_depth = 1
  form.crawl_frequency = 86400
  form.field_selectors = '{\n  "title": "h1",\n  "content": ".TRS_Editor"\n}'
  form.ua = ''
  form.proxy = ''
  form.cookie = ''
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    sites.value = await listSites()
  } catch (err) {
    error.value = err instanceof ApiError ? `加载失败: ${err.message}` : '无法连接到后端'
  } finally {
    loading.value = false
  }
}

function openCreate(): void {
  editing.value = null
  resetForm()
  formError.value = null
  showForm.value = true
}

function openEdit(site: SiteResp): void {
  editing.value = null
  resetForm()
  form.name = site.name
  form.domain_url = site.domain_url
  form.domain_type = site.domain_type || 'A1'
  form.frequency = site.frequency
  form.enabled = site.enabled
  formError.value = null
  showForm.value = true
}

async function save(): Promise<void> {
  formError.value = null
  if (!form.name || !form.domain_url) {
    formError.value = '站点名称与域名地址为必填项'
    return
  }
  const urls = form.start_urls
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (urls.length === 0) {
    formError.value = '抓取起始 URL 不能为空'
    return
  }
  let selectors: Record<string, string> = {}
  try {
    selectors = JSON.parse(form.field_selectors || '{}')
  } catch {
    formError.value = '字段选择器必须为合法 JSON'
    return
  }

  saving.value = true
  try {
    if (editing.value) {
      await updateSite(editing.value.id, {
        name: form.name,
        domain_url: form.domain_url,
        domain_type: form.domain_type,
        frequency: form.frequency,
        enabled: form.enabled,
        crawl: {
          start_urls: urls,
          crawl_depth: form.crawl_depth,
          frequency: form.crawl_frequency,
          field_selectors: selectors,
          ua: form.ua,
          proxy: form.proxy,
          cookie: form.cookie,
        },
      })
    } else {
      await createSite({
        name: form.name,
        domain_url: form.domain_url,
        domain_type: form.domain_type,
        frequency: form.frequency,
        crawl: {
          start_urls: urls,
          crawl_depth: form.crawl_depth,
          frequency: form.crawl_frequency,
          field_selectors: selectors,
          ua: form.ua,
          proxy: form.proxy,
          cookie: form.cookie,
        },
      })
    }
    showForm.value = false
    await load()
  } catch (err) {
    formError.value = err instanceof ApiError ? `保存失败: ${err.message}` : '保存失败'
  } finally {
    saving.value = false
  }
}

async function remove(site: SiteResp): Promise<void> {
  if (!confirm(`确认删除站点「${site.name}」？该操作不可恢复。`)) return
  try {
    await deleteSite(site.id)
    await load()
  } catch (err) {
    error.value = err instanceof ApiError ? `删除失败: ${err.message}` : '删除失败'
  }
}

async function trigger(site: SiteResp): Promise<void> {
  try {
    await inspectSite(site.id)
    await load()
  } catch (err) {
    error.value = err instanceof ApiError ? `触发巡检失败: ${err.message}` : '触发巡检失败'
  }
}

// Map raw task status to a Chinese label for the badge.
function statusLabel(s: string): string {
  const m: Record<string, string> = {
    done: '已完成',
    running: '运行中',
    pending: '待处理',
    failed: '失败',
  }
  return m[s] ?? s
}

onMounted(load)
</script>

<template>
  <section data-testid="site-manage">
    <header class="page-head">
      <div>
        <h1 data-testid="title">站点管理</h1>
        <p class="page-sub">接入与管理待巡检站点，配置抓取范围、频率与抓取规则。</p>
      </div>
      <button type="button" class="primary-btn" data-testid="create" @click="openCreate">
        新建站点
      </button>
    </header>

    <div v-if="loading" data-testid="loading">加载中…</div>
    <div v-else-if="error" class="error-region" data-testid="error">{{ error }}</div>
    <div
      v-else-if="sites.length === 0"
      class="placeholder"
      data-testid="empty"
    >
      暂无站点，点击「新建站点」开始接入。
    </div>

    <table v-else class="data-table" data-testid="site-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>名称</th>
          <th>域名</th>
          <th>行业</th>
          <th>巡检频率(秒)</th>
          <th>启用</th>
          <th>最近任务</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="s in sites" :key="s.id" :data-testid="`site-${s.id}`">
          <td>{{ s.id }}</td>
          <td>{{ s.name }}</td>
          <td class="col-link">{{ s.domain_url }}</td>
          <td>{{ s.domain_type }}</td>
          <td>{{ s.frequency }}</td>
          <td>
            <span class="pill" :data-on="String(s.enabled)">{{ s.enabled ? '启用' : '停用' }}</span>
          </td>
          <td>
            <span v-if="s.latest_task_status" class="pill" :data-status="s.latest_task_status">{{ statusLabel(s.latest_task_status) }}</span>
            <span v-else>—</span>
          </td>
          <td class="col-actions">
            <button type="button" class="link-btn" :data-testid="`edit-${s.id}`" @click="openEdit(s)">
              编辑
            </button>
            <button type="button" class="link-btn" :data-testid="`inspect-${s.id}`" @click="trigger(s)">
              巡检
            </button>
            <button
              type="button"
              class="link-btn danger"
              :data-testid="`delete-${s.id}`"
              @click="remove(s)"
            >
              删除
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Create / edit form -->
    <div v-if="showForm" class="modal-mask" data-testid="form-modal">
      <div class="modal-box">
        <h2>{{ editing ? '编辑站点' : '新建站点' }}</h2>
        <div v-if="formError" class="error-region" data-testid="form-error">{{ formError }}</div>

        <label class="form-label">站点名称</label>
        <input v-model="form.name" class="form-input" data-testid="f-name" />

        <label class="form-label">域名地址</label>
        <input v-model="form.domain_url" class="form-input" data-testid="f-domain" />

        <label class="form-label">行业域</label>
        <select v-model="form.domain_type" class="form-input" data-testid="f-type">
          <option v-for="t in DOMAIN_TYPES" :key="t" :value="t">{{ t }}</option>
        </select>

        <label class="form-label">巡检频率(秒)</label>
        <input v-model.number="form.frequency" type="number" class="form-input" data-testid="f-freq" />

        <label class="form-label">启用</label>
        <input v-model="form.enabled" type="checkbox" data-testid="f-enabled" />

        <hr />

        <label class="form-label">抓取起始 URL（每行或逗号分隔）</label>
        <textarea v-model="form.start_urls" class="form-input" rows="3" data-testid="f-urls" />

        <label class="form-label">抓取深度</label>
        <input v-model.number="form.crawl_depth" type="number" class="form-input" data-testid="f-depth" />

        <label class="form-label">字段选择器 (JSON)</label>
        <textarea v-model="form.field_selectors" class="form-input" rows="4" data-testid="f-selectors" />

        <label class="form-label">UA</label>
        <input v-model="form.ua" class="form-input" data-testid="f-ua" />

        <label class="form-label">代理</label>
        <input v-model="form.proxy" class="form-input" data-testid="f-proxy" />

        <label class="form-label">Cookie</label>
        <input v-model="form.cookie" class="form-input" data-testid="f-cookie" />

        <div style="margin-top: 12px; display: flex; gap: 8px">
          <button type="button" class="primary-btn" :disabled="saving" data-testid="save" @click="save">
            {{ saving ? '保存中…' : '保存' }}
          </button>
          <button type="button" class="ghost-btn" data-testid="cancel" @click="showForm = false">
            取消
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
