<script setup lang="ts">
import { useRoute } from 'vue-router'

// Fixed Chinese platform title (constant) plus the dynamic current module name
// read from the active route's meta.title (clarification B / FR-001).
const route = useRoute()
const PLATFORM_TITLE = 'Greeting 管理后台'
</script>

<template>
  <header class="admin-topbar" data-testid="admin-topbar">
    <span class="platform-title">{{ PLATFORM_TITLE }}</span>
    <span class="module-title" data-testid="module-title">{{ route.meta.title }}</span>
  </header>
</template>
