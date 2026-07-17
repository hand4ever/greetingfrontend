<script setup lang="ts">
import { modules } from '@/config/modules'

// Inline SVG path data for each module icon (kept local to avoid an icon-font
// dependency; YAGNI per research R1).
const ICON_PATHS: Record<string, string> = {
  flask: 'M9 3h6M10 3v5.5L5.2 17a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3',
  plug: 'M9 2v6M15 2v6M7 8h10v3a5 5 0 0 1-10 0V8M12 16v6',
}

function iconPath(name: string): string {
  return ICON_PATHS[name] ?? ''
}
</script>

<template>
  <nav class="side-nav" data-testid="side-nav">
    <router-link
      v-for="m in modules"
      :key="m.id"
      class="nav-link"
      :to="m.path"
    >
      <svg
        class="nav-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path :d="iconPath(m.icon)" />
      </svg>
      <span class="nav-text">{{ m.name }}</span>
    </router-link>
  </nav>
</template>
