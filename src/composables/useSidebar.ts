import { ref, readonly } from 'vue'
import type { Ref } from 'vue'

// Module-level collapse state for the admin sidebar. This replaces the
// jQuery-based `#sidebarToggle` behavior shipped with sb-admin-2.js: instead of
// imperative DOM class toggling driven by jQuery, the shell binds the reactive
// `isCollapsed` flag to the official `.sidebar.toggled` class (and mirrors it on
// `body.sidebar-toggled` so the template's sticky footer style stays in sync).
const isCollapsed = ref(false)

// Accordion submenu: only one module can be expanded at a time.
const expandedModuleId: Ref<string | null> = ref(null)

function syncBodyClass(collapsed: boolean): void {
  // Guard for non-DOM environments (unit tests may run without a body).
  if (typeof document === 'undefined') return
  document.body.classList.toggle('sidebar-toggled', collapsed)
}

export function useSidebar() {
  function toggle(): void {
    isCollapsed.value = !isCollapsed.value
    syncBodyClass(isCollapsed.value)
  }

  // Accordion toggle: clicking the same module collapses it,
  // clicking a different module expands it.
  function toggleModule(id: string): void {
    expandedModuleId.value = expandedModuleId.value === id ? null : id
  }

  // Explicitly expand a specific module (used to auto-expand based on route).
  function expandModule(id: string): void {
    expandedModuleId.value = id
  }

  return {
    isCollapsed: readonly(isCollapsed),
    expandedModuleId,
    toggle,
    toggleModule,
    expandModule,
  }
}
