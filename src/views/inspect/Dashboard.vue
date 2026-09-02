<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ApiError } from '@/services/api'
import { getDashboard } from '@/services/inspect'
import type { DashboardResp } from '@/types/inspect'

const days = ref(30)
const data = ref<DashboardResp | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

async function load(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    data.value = await getDashboard(days.value)
  } catch (err) {
    error.value = err instanceof ApiError ? `加载失败: ${err.message}` : '无法连接到后端'
  } finally {
    loading.value = false
  }
}

const DAY_OPTIONS = [7, 30, 90]

onMounted(load)
</script>

<template>
  <section data-testid="dashboard">
    <header class="page-head">
      <div>
        <h1 data-testid="title">运营看板</h1>
        <p class="page-sub">站点巡检概览、问题分布与趋势分析。</p>
      </div>
      <div class="filter-row">
        <label>时间范围：</label>
        <select v-model.number="days" data-testid="days" @change="load">
          <option v-for="d in DAY_OPTIONS" :key="d" :value="d">{{ d }} 天</option>
        </select>
      </div>
    </header>

    <div v-if="loading" data-testid="loading">加载中…</div>
    <div v-else-if="error" class="error-region" data-testid="error">{{ error }}</div>

    <div v-else-if="data" data-testid="content">
      <!-- Overview cards -->
      <div class="card-row">
        <div class="stat-card" data-testid="stat-sites">
          <div class="stat-num">{{ data.overview.site_total }}</div>
          <div class="stat-label">接入站点</div>
        </div>
        <div class="stat-card" data-testid="stat-tasks">
          <div class="stat-num">{{ data.overview.task_total }}</div>
          <div class="stat-label">巡检任务</div>
        </div>
        <div class="stat-card" data-testid="stat-findings">
          <div class="stat-num">{{ data.overview.finding_total }}</div>
          <div class="stat-label">发现问题</div>
        </div>
        <div class="stat-card" data-testid="stat-abnormal">
          <div class="stat-num">{{ data.overview.abnormal_content_total }}</div>
          <div class="stat-label">异常内容</div>
        </div>
      </div>

      <div class="card-row">
        <!-- Type distribution -->
        <div class="chart-card">
          <h3>问题类型分布</h3>
          <ul v-if="data.type_distribution?.length" data-testid="type-dist">
            <li v-for="t in data.type_distribution" :key="t.key">
              {{ t.key }}：{{ t.count }}
            </li>
          </ul>
          <div v-else class="placeholder">暂无数据</div>
        </div>

        <!-- Severity distribution -->
        <div class="chart-card">
          <h3>严重度分布</h3>
          <ul v-if="data.severity_distribution?.length" data-testid="severity-dist">
            <li v-for="s in data.severity_distribution" :key="s.key">
              {{ s.key }}：{{ s.count }}
            </li>
          </ul>
          <div v-else class="placeholder">暂无数据</div>
        </div>
      </div>

      <!-- Trend -->
      <div class="chart-card">
        <h3>问题趋势</h3>
        <table v-if="data.trend.length" class="data-table" data-testid="trend">
          <thead>
            <tr>
              <th>日期</th>
              <th>总计</th>
              <th>错别字</th>
              <th>病句</th>
              <th>合规</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in data.trend" :key="d.date">
              <td>{{ d.date }}</td>
              <td>{{ d.finding_count }}</td>
              <td>{{ d.typo }}</td>
              <td>{{ d.sentence }}</td>
              <td>{{ d.compliance }}</td>
            </tr>
          </tbody>
        </table>
        <div v-else class="placeholder">暂无趋势数据</div>
      </div>

      <!-- Site ranking -->
      <div class="chart-card">
        <h3>站点问题排名</h3>
        <table v-if="data.site_ranking.length" class="data-table" data-testid="ranking">
          <thead>
            <tr>
              <th>站点</th>
              <th>问题数</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in data.site_ranking" :key="r.site_id">
              <td>{{ r.site_name || r.site_id }}</td>
              <td>{{ r.finding_count }}</td>
            </tr>
          </tbody>
        </table>
        <div v-else class="placeholder">暂无排名数据</div>
      </div>

      <!-- Feedback -->
      <div class="chart-card">
        <h3>整改反馈</h3>
        <p data-testid="feedback">
          已确认 {{ data.feedback.confirmed_total }} · 已忽略 {{ data.feedback.ignored_total }}
        </p>
      </div>
    </div>
  </section>
</template>
