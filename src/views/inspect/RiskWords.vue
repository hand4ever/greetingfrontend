<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ApiError } from '@/services/api'
import {
  createRiskWord,
  deleteRiskWord,
  listRiskWords,
  updateRiskWord,
} from '@/services/inspect'
import type { RiskWordResp } from '@/types/inspect'

const CATEGORIES = ['extreme', 'fallen_official', 'policy', 'forbidden', 'typo', 'ignore']
const SEVERITIES = ['high', 'medium', 'low']

const words = ref<RiskWordResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const loading = ref(true)
const error = ref<string | null>(null)

const showForm = ref(false)
const editing = ref<RiskWordResp | null>(null)
const saving = ref(false)
const formError = ref<string | null>(null)

const form = reactive({
  category: 'typo',
  term: '',
  suggestion: '',
  severity: 'high',
  enabled: true,
})

function resetForm(): void {
  form.category = 'typo'
  form.term = ''
  form.suggestion = ''
  form.severity = 'high'
  form.enabled = true
}

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const res = await listRiskWords({ page: page.value, page_size: pageSize })
    words.value = res.list
    total.value = res.total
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

function openEdit(w: RiskWordResp): void {
  editing.value = w
  form.category = w.category
  form.term = w.term
  form.suggestion = w.suggestion
  form.severity = w.severity
  form.enabled = w.enabled
  formError.value = null
  showForm.value = true
}

async function save(): Promise<void> {
  formError.value = null
  if (!form.term) {
    formError.value = '词项为必填项'
    return
  }
  saving.value = true
  try {
    if (editing.value) {
      await updateRiskWord(editing.value.id, { ...form })
    } else {
      await createRiskWord({ ...form })
    }
    showForm.value = false
    await load()
  } catch (err) {
    formError.value = err instanceof ApiError ? `保存失败: ${err.message}` : '保存失败'
  } finally {
    saving.value = false
  }
}

async function remove(w: RiskWordResp): Promise<void> {
  if (!confirm(`确认删除风险词「${w.term}」？`)) return
  try {
    await deleteRiskWord(w.id)
    await load()
  } catch (err) {
    error.value = err instanceof ApiError ? `删除失败: ${err.message}` : '删除失败'
  }
}

// Chinese labels for category / severity badges.
function catLabel(c: string): string {
  const m: Record<string, string> = {
    extreme: '极端词',
    fallen_official: '落马官员',
    policy: '政策',
    forbidden: '违禁',
    typo: '错别字',
    ignore: '忽略词',
  }
  return m[c] ?? c
}
function sevLabel(s: string): string {
  const m: Record<string, string> = { high: '高', medium: '中', low: '低' }
  return m[s] ?? s
}

onMounted(load)
</script>

<template>
  <section data-testid="risk-words">
    <header class="page-head">
      <div>
        <h1 data-testid="title">风险词库</h1>
        <p class="page-sub">维护错别字、合规与违禁等风险词，用于内容检测匹配。</p>
      </div>
      <button type="button" class="primary-btn" data-testid="create" @click="openCreate">
        新增风险词
      </button>
    </header>

    <div v-if="loading" data-testid="loading">加载中…</div>
    <div v-else-if="error" class="error-region" data-testid="error">{{ error }}</div>
    <div v-else-if="words.length === 0" class="placeholder" data-testid="empty">暂无风险词。</div>

    <table v-else class="data-table" data-testid="word-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>类别</th>
          <th>词项</th>
          <th>建议/替换</th>
          <th>严重度</th>
          <th>启用</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="w in words" :key="w.id" :data-testid="`word-${w.id}`">
          <td>{{ w.id }}</td>
          <td>{{ catLabel(w.category) }}</td>
          <td>{{ w.term }}</td>
          <td>{{ w.suggestion }}</td>
          <td><span class="pill" :data-sev="w.severity">{{ sevLabel(w.severity) }}</span></td>
          <td><span class="pill" :data-on="String(w.enabled)">{{ w.enabled ? '启用' : '停用' }}</span></td>
          <td>
            <button type="button" class="link-btn" :data-testid="`edit-${w.id}`" @click="openEdit(w)">
              编辑
            </button>
            <button
              type="button"
              class="link-btn danger"
              :data-testid="`delete-${w.id}`"
              @click="remove(w)"
            >
              删除
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="showForm" class="modal-mask" data-testid="form-modal">
      <div class="modal-box">
        <h2>{{ editing ? '编辑风险词' : '新增风险词' }}</h2>
        <div v-if="formError" class="error-region" data-testid="form-error">{{ formError }}</div>

        <label class="form-label">类别</label>
        <select v-model="form.category" class="form-input" data-testid="f-category">
          <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
        </select>

        <label class="form-label">词项</label>
        <input v-model="form.term" class="form-input" data-testid="f-term" />

        <label class="form-label">建议 / 替换词</label>
        <input v-model="form.suggestion" class="form-input" data-testid="f-suggestion" />

        <label class="form-label">严重度</label>
        <select v-model="form.severity" class="form-input" data-testid="f-severity">
          <option v-for="s in SEVERITIES" :key="s" :value="s">{{ s }}</option>
        </select>

        <label class="form-label">启用</label>
        <input v-model="form.enabled" type="checkbox" data-testid="f-enabled" />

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
