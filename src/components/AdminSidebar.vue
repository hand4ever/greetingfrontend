<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { modules } from '@/config/modules'
import { useSidebar } from '@/composables/useSidebar'

// Sidebar collapse state (Vue-driven, replaces sb-admin-2.js jQuery toggle).
const { isCollapsed, expandedModuleId, toggle, toggleModule, expandModule } = useSidebar()
const route = useRoute()

// Map the registry's icon key to a Font Awesome 5 class (the icon set the
// official sb-admin-2 template ships with). `fa-fw` keeps icons fixed-width so
// the labels align, matching the official sidebar.
const ICON_CLASS: Record<string, string> = {
  flask: 'fas fa-fw fa-flask',
  plug: 'fas fa-fw fa-plug',
  search: 'fas fa-fw fa-search',
}

function iconClass(name: string): string {
  return ICON_CLASS[name] ?? 'fas fa-fw fa-circle'
}

// Derive which top-level module is currently active based on the route path.
const activeModuleId = computed(() => {
  const path = route.path
  for (const m of modules) {
    if (m.children.some((c) => c.path === path)) return m.id
    if (path.startsWith(m.path + '/')) return m.id
  }
  return null
})

// Auto-expand the parent module when the current route matches a submenu item.
watch(
  () => route.path,
  (path) => {
    for (const m of modules) {
      if (m.children.some((c) => c.path === path) || path.startsWith(m.path + '/')) {
        if (expandedModuleId.value !== m.id) {
          expandModule(m.id)
        }
        return
      }
    }
  },
  { immediate: true },
)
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
      :to="modules[0].children[0]?.path ?? '/'"
    >
      <div class="sidebar-brand-icon rotate-n-15">
        <i class="fas fa-laugh-wink"></i>
      </div>
      <div class="sidebar-brand-text mx-3">Greeting 后台</div>
    </router-link>

    <hr class="sidebar-divider my-0" />

    <!-- Module navigation with submenus (generated from the central registry) -->
    <li
      v-for="m in modules"
      :key="m.id"
      class="nav-item"
      :class="{ active: activeModuleId === m.id }"
    >
      <!-- Top-level module button (click to expand/collapse) -->
      <a
        class="nav-link"
        href="#"
        :data-testid="`module-${m.id}`"
        @click.prevent="toggleModule(m.id)"
      >
        <i :class="iconClass(m.icon)"></i>
        <span>{{ m.name }}</span>
        <i
          class="fas fa-fw submenu-arrow"
          :class="expandedModuleId === m.id ? 'fa-chevron-down' : 'fa-chevron-right'"
        ></i>
      </a>

      <!-- Submenu items (collapsible) -->
      <div
        class="submenu-collapse"
        :class="{ show: expandedModuleId === m.id }"
        data-testid="submenu-wrapper"
      >
        <div v-if="expandedModuleId === m.id" class="submenu-list">
          <router-link
            v-for="child in m.children"
            :key="child.id"
            :to="child.path"
            class="submenu-link"
            :class="{ active: route.path === child.path }"
            :data-testid="`submenu-${child.id}`"
          >
            <span>{{ child.name }}</span>
          </router-link>
        </div>
      </div>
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
