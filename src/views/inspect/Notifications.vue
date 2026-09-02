<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ApiError } from '@/services/api'
import { listNotifications, markNotificationRead } from '@/services/inspect'
import type { NotifyResp } from '@/types/inspect'

const items = ref<NotifyResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 20
const filter = ref<'all' | 'unread' | 'read'>('all')
const loading = ref(true)
const error = ref<string | null>(null)

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const params: Record<string, unknown> = { page: page.value, page_size: pageSize }
    if (filter.value === 'unread') params.read_flag = false
    if (filter.value === 'read') params.read_flag = true
    const res = await listNotifications(params)
    items.value = res.list
    total.value = res.total
  } catch (err) {
    error.value = err instanceof ApiError ? `加载失败: ${err.message}` : '无法连接到后端'
  } finally {
    loading.value = false
  }
}

async function markRead(n: NotifyResp): Promise<void> {
  if (n.read_flag) return
  try {
    await markNotificationRead(n.id)
    n.read_flag = true
  } catch (err) {
    error.value = err instanceof ApiError ? `标记已读失败: ${err.message}` : '标记已读失败'
  }
}

// Chinese labels for the notification level badge.
function levelLabel(l: string): string {
  const m: Record<string, string> = {
    info: '信息',
    warning: '警告',
    error: '错误',
    success: '成功',
  }
  return m[l] ?? l
}

onMounted(load)
</script>

<template>
  <section data-testid="notifications">
    <header class="page-head">
      <div>
        <h1 data-testid="title">通知中心</h1>
        <p class="page-sub">接收站点异常、巡检失败与整改反馈等消息提醒。</p>
      </div>
      <div class="filter-row">
        <select v-model="filter" data-testid="filter" @change="load">
          <option value="all">全部</option>
          <option value="unread">未读</option>
          <option value="read">已读</option>
        </select>
      </div>
    </header>

    <div v-if="loading" data-testid="loading">加载中…</div>
    <div v-else-if="error" class="error-region" data-testid="error">{{ error }}</div>
    <div v-else-if="items.length === 0" class="placeholder" data-testid="empty">暂无通知。</div>

    <ul v-else class="notify-list" data-testid="notify-list">
      <li
        v-for="n in items"
        :key="n.id"
        class="notify-item"
        :class="{ unread: !n.read_flag }"
        :data-testid="`notify-${n.id}`"
      >
        <div class="notify-head">
          <span class="pill" :data-level="n.level">{{ levelLabel(n.level) }}</span>
          <strong>{{ n.title }}</strong>
          <small class="notify-time">{{ n.created_at }}</small>
        </div>
        <p class="notify-content">{{ n.content }}</p>
        <button
          v-if="!n.read_flag"
          type="button"
          class="link-btn"
          :data-testid="`read-${n.id}`"
          @click="markRead(n)"
        >
          标记已读
        </button>
        <span v-else class="read-tag">已读</span>
      </li>
    </ul>
  </section>
</template>
