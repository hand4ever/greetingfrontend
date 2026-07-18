<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCommonDebug } from '@/composables/useCommonDebug'

// Common debug view: receives the endpoint to debug from route meta.endpointId
// and pre-fills the method/URL from the endpoint preset automatically.
const route = useRoute()

const {
  selectedEndpointId,
  method,
  url,
  headersText,
  bodyText,
  result,
  loading,
  clientError,
  selectEndpoint,
  send,
} = useCommonDebug()

const methods: Array<typeof method.value> = ['GET', 'POST', 'PUT', 'DELETE']

// Auto-select the endpoint from the current route.
function syncFromRoute(): void {
  const endpointId = route.meta.endpointId as string | undefined
  if (endpointId && endpointId !== selectedEndpointId.value) {
    selectEndpoint(endpointId)
  }
}

onMounted(syncFromRoute)
watch(() => route.meta.endpointId, syncFromRoute)
</script>

<template>
  <section class="demo-console">
    <h1 data-testid="title">{{ route.meta.title }}</h1>

    <div class="layout">
      <!-- Left: request panel -->
      <div class="panel left">
        <!-- Send button -->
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
        </div>

        <div class="field row">
          <label class="field-label">方法</label>
          <select v-model="method" data-testid="method" class="method-select">
            <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
          </select>
          <input v-model="url" data-testid="url" class="url-input" placeholder="/common/..." />
        </div>

        <div class="field">
          <label class="field-label">请求头(每行 key: value)</label>
          <textarea v-model="headersText" data-testid="headers" class="code-area" rows="4" />
        </div>

        <div class="field">
          <label class="field-label">请求体(JSON)</label>
          <textarea v-model="bodyText" data-testid="body" class="code-area" rows="6" />
        </div>
      </div>

      <!-- Right: response panel -->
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
