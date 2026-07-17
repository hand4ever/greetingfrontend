<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useDemoDebug } from '@/composables/useDemoDebug'

const {
  endpoints,
  selectedEndpointId,
  method,
  url,
  headersText,
  bodyText,
  result,
  loading,
  clientError,
  savedRequests,
  scanning,
  scanError,
  newEndpointIds,
  selectEndpoint,
  clearEndpoint,
  scan,
  send,
  saveCurrent,
  loadSaved,
  removeSaved,
} = useDemoDebug()

// Default to the frontend-only welcome endpoint when entering the demo module
// (clarification A: no backend request, just a greeting).
onMounted(() => {
  if (!selectedEndpointId.value) {
    selectEndpoint('welcome')
  }
})

const saveName = ref('')
const methods: Array<typeof method.value> = ['GET', 'POST', 'PUT', 'DELETE']

function onSave(): void {
  saveCurrent(saveName.value)
  saveName.value = ''
}
</script>

<template>
  <section class="demo-console">
    <h1 data-testid="title">Demo 接口联调</h1>

    <div class="layout">
      <!-- 左:请求编辑区 -->
      <div class="panel left">
        <!-- 发送按钮置顶:位于接口列表 / 输入字段之上(对应 FR-001) -->
        <div class="actions">
          <button
            type="button"
            data-testid="send"
            class="primary-btn"
            :disabled="loading"
            @click="send"
          >
            {{ loading ? '发送中…' : '发送' }}
          </button>
          <button
            type="button"
            data-testid="scan"
            class="secondary-btn"
            :disabled="scanning"
            @click="scan"
          >
            {{ scanning ? '扫描中…' : '扫描接口' }}
          </button>
        </div>

        <p v-if="scanError" class="scan-error" data-testid="scan-error">{{ scanError }}</p>

        <div class="field">
          <label class="field-label">接口列表</label>
          <ul class="endpoint-list">
            <li v-for="ep in endpoints" :key="ep.id">
              <button
                type="button"
                :data-testid="`endpoint-${ep.id}`"
                class="endpoint-btn"
                :class="{ active: selectedEndpointId === ep.id, new: newEndpointIds.has(ep.id) }"
                @click="selectEndpoint(ep.id)"
              >
                <span class="endpoint-name">
                  {{ ep.name }}
                  <span v-if="newEndpointIds.has(ep.id)" class="new-badge">新</span>
                </span>
                <span class="endpoint-meta">{{ ep.method }} {{ ep.path }}</span>
                <span class="endpoint-desc">{{ ep.description }}</span>
              </button>
            </li>
          </ul>
          <button v-if="selectedEndpointId" type="button" class="link-btn" @click="clearEndpoint">
            清除选择(手动构造)
          </button>
        </div>

        <div class="field row">
          <label class="field-label">方法</label>
          <select v-model="method" data-testid="method" class="method-select">
            <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
          </select>
          <input v-model="url" data-testid="url" class="url-input" placeholder="/demo/..." />
        </div>

        <div class="field">
          <label class="field-label">请求头(每行 key: value)</label>
          <textarea v-model="headersText" data-testid="headers" class="code-area" rows="4" />
        </div>

        <div class="field">
          <label class="field-label">请求体(JSON)</label>
          <textarea v-model="bodyText" data-testid="body" class="code-area" rows="6" />
        </div>

        <div class="field save-row">
          <input v-model="saveName" class="save-input" placeholder="请求名称" />
          <button type="button" class="secondary-btn" @click="onSave">保存</button>
        </div>

        <div v-if="savedRequests.length" class="field">
          <label class="field-label">已保存请求</label>
          <ul class="saved-list">
            <li v-for="req in savedRequests" :key="req.id">
              <span class="saved-name">{{ req.name }} · {{ req.method }} {{ req.url }}</span>
              <button type="button" class="link-btn" @click="loadSaved(req.id)">载入</button>
              <button type="button" class="link-btn danger" @click="removeSaved(req.id)">删除</button>
            </li>
          </ul>
        </div>
      </div>

      <!-- 右:响应区 -->
      <div class="panel right" data-testid="response">
        <div v-if="clientError" class="error-region" data-testid="error-region">
          <div class="error-title">客户端错误</div>
          <p class="error-message">{{ clientError }}</p>
        </div>

        <template v-else-if="result">
          <div
            class="status-bar"
            :class="result.ok ? 'ok' : 'fail'"
            data-testid="status-bar"
          >
            {{ result.ok ? '成功' : '失败' }} · HTTP {{ result.status }} · {{ Math.round(result.durationMs) }}ms
          </div>

          <div v-if="result.error" class="error-region" data-testid="error-region">
            <div class="error-title">
              错误类型:{{ result.error.type
              }}<template v-if="result.error.code"> (code {{ result.error.code }})</template>
            </div>
            <p class="error-message">{{ result.error.message }}</p>
            <p v-if="result.error.traceId" class="error-trace">
              trace_id: {{ result.error.traceId }}
            </p>
          </div>

          <div class="field">
            <label class="field-label">响应头</label>
            <pre class="code-area readonly">{{ result.headers }}</pre>
          </div>

          <div class="field">
            <label class="field-label">响应体</label>
            <pre class="code-area readonly">{{ result.rawBody }}</pre>
          </div>
        </template>

        <div v-else class="placeholder">发送请求后在此查看响应</div>
      </div>
    </div>
  </section>
</template>
