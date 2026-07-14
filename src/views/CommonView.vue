<script setup lang="ts">
import { onMounted } from 'vue'
import { useCommon } from '@/composables/useCommon'

// CommonView is mounted via the router at /common. It aggregates the three
// read-only `common` endpoints (version / changelog / setting) through the
// useCommon controller. All user-facing text is Simplified Chinese; backend
// field keys are shown verbatim (Constitution Principle VII).
const { version, changelog, settings, loading, error, reload } = useCommon()

onMounted(() => {
  void reload()
})
</script>

<template>
  <section class="common-view">
    <div class="common-head">
      <h1 data-testid="title">系统信息</h1>
      <button
        type="button"
        data-testid="reload-btn"
        class="reload-btn"
        :disabled="loading"
        @click="reload"
      >
        {{ loading ? '加载中…' : '重新加载' }}
      </button>
    </div>

    <!-- Error state: any endpoint failure is surfaced prominently (FR-007). -->
    <div v-if="error" class="error-region" data-testid="error-region">
      <div class="error-title">加载失败</div>
      <p class="error-message">{{ error }}</p>
    </div>

    <!-- Loading placeholder before the first response arrives. -->
    <div v-else-if="loading && !version" class="placeholder">正在加载系统信息…</div>

    <!-- Ready state: three information blocks. -->
    <template v-else>
      <!-- Version info card -->
      <div v-if="version" class="card" data-testid="version-card">
        <h2>版本信息</h2>
        <div class="kv">
          <span class="kv-key">版本号</span>
          <span class="kv-val">{{ version.version }}</span>
        </div>
        <div class="kv">
          <span class="kv-key">构建时间</span>
          <span class="kv-val">{{ version.buildTime }}</span>
        </div>
        <div class="kv">
          <span class="kv-key">Go 版本</span>
          <span class="kv-val">{{ version.goVersion }}</span>
        </div>
      </div>

      <!-- Changelog list -->
      <div class="card" data-testid="changelog">
        <h2>更新日志</h2>
        <ul v-if="changelog.length" class="changelog">
          <li v-for="(entry, idx) in changelog" :key="idx" class="changelog-item">
            <span class="changelog-date">{{ entry.date }}</span>
            <span class="changelog-content">{{ entry.content }}</span>
          </li>
        </ul>
        <p v-else class="empty">暂无更新日志</p>
      </div>

      <!-- Settings table -->
      <div class="card" data-testid="settings">
        <h2>系统配置</h2>
        <table v-if="settings.length" class="settings">
          <thead>
            <tr>
              <th>配置键</th>
              <th>值</th>
              <th>描述</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in settings" :key="item.key">
              <td>{{ item.key }}</td>
              <td>{{ String(item.value) }}</td>
              <td>{{ item.description }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="empty">暂无配置</p>
      </div>
    </template>
  </section>
</template>
