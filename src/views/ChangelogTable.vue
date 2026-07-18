<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { fetchChangelog } from '@/services/api'
import { ApiError } from '@/services/api'
import type { ChangelogEntry } from '@/types/api'

// Changelog table component: automatically fetches the changelog from the
// backend on mount and renders it as a styled table.
const data = ref<ChangelogEntry[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    data.value = await fetchChangelog()
  } catch (err) {
    if (err instanceof ApiError) {
      error.value = `加载失败: ${err.message}`
    } else {
      error.value = '无法加载更新日志，请检查网络连接'
    }
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="changelog-page">
    <h1 data-testid="title">更新日志</h1>

    <!-- Loading state -->
    <div v-if="loading" class="changelog-loading" data-testid="loading">
      加载中…
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="changelog-error" data-testid="error">
      {{ error }}
    </div>

    <!-- Empty state -->
    <div v-else-if="data.length === 0" class="changelog-empty" data-testid="empty">
      暂无更新记录
    </div>

    <!-- Data table -->
    <table v-else class="changelog-table" data-testid="changelog-table">
      <thead>
        <tr>
          <th class="col-date">日期</th>
          <th class="col-content">更新内容</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(entry, index) in data" :key="index">
          <td class="col-date">{{ entry.date }}</td>
          <td class="col-content">{{ entry.content }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
