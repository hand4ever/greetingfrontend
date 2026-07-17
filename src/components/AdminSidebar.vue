<script setup lang="ts">
import { modules } from '@/config/modules'
import { useSidebar } from '@/composables/useSidebar'

// Sidebar collapse state (Vue-driven, replaces sb-admin-2.js jQuery toggle).
const { isCollapsed, toggle } = useSidebar()

// Map the registry's icon key to a Font Awesome 5 class (the icon set the
// official sb-admin-2 template ships with). `fa-fw` keeps icons fixed-width so
// the labels align, matching the official sidebar.
const ICON_CLASS: Record<string, string> = {
  flask: 'fas fa-fw fa-flask',
  plug: 'fas fa-fw fa-plug',
}

function iconClass(name: string): string {
  return ICON_CLASS[name] ?? 'fas fa-fw fa-circle'
}
</script>

<template>
  <ul
    id="accordionSidebar"
    class="navbar-nav bg-gradient-primary sidebar sidebar-dark accordion"
    :class="{ toggled: isCollapsed }"
    data-testid="side-nav"
  >
    <!-- Brand -->
    <router-link
      class="sidebar-brand d-flex align-items-center justify-content-center"
      :to="modules[0].path"
    >
      <div class="sidebar-brand-icon rotate-n-15">
        <i class="fas fa-laugh-wink"></i>
      </div>
      <div class="sidebar-brand-text mx-3">Greeting 后台</div>
    </router-link>

    <hr class="sidebar-divider my-0" />

    <!-- Module navigation (generated from the central registry, FR-002/FR-008) -->
    <li v-for="m in modules" :key="m.id" class="nav-item">
      <router-link class="nav-link" :to="m.path">
        <i :class="iconClass(m.icon)"></i>
        <span>{{ m.name }}</span>
      </router-link>
    </li>

    <hr class="sidebar-divider d-none d-md-block" />

    <!-- Sidebar collapse toggle (desktop) -->
    <div class="text-center d-none d-md-inline">
      <button
        id="sidebarToggle"
        class="rounded-circle border-0"
        type="button"
        aria-label="折叠侧边栏"
        @click="toggle"
      ></button>
    </div>
  </ul>
</template>
