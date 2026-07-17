<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebar } from '@/composables/useSidebar'

// Fixed Chinese platform title (constant) plus the dynamic current module name
// read from the active route's meta.title (clarification B / FR-001).
const route = useRoute()
const PLATFORM_TITLE = 'Greeting 管理后台'

// Sidebar toggle for narrow screens (mirrors the sidebar's own toggle button).
const { toggle } = useSidebar()

// Search box model (frontend-only in this phase; submitting is a no-op).
const search = ref('')

// User dropdown open state (Vue-driven, replaces Bootstrap/jQuery dropdown JS).
const userMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

function toggleUserMenu(): void {
  userMenuOpen.value = !userMenuOpen.value
}

// Close the dropdown when clicking outside of it.
function onDocumentClick(event: MouseEvent): void {
  if (!userMenuOpen.value) return
  const el = userMenuRef.value
  if (el && !el.contains(event.target as Node)) {
    userMenuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<template>
  <nav
    class="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow"
    data-testid="admin-topbar"
  >
    <!-- Sidebar toggle (mobile) -->
    <button
      id="sidebarToggleTop"
      class="btn btn-link d-md-none rounded-circle mr-3"
      type="button"
      aria-label="折叠侧边栏"
      @click="toggle"
    >
      <i class="fa fa-bars"></i>
    </button>

    <!-- Platform title -->
    <span class="navbar-brand mb-0 h5 text-primary font-weight-bold d-none d-sm-inline">
      {{ PLATFORM_TITLE }}
    </span>

    <!-- Search -->
    <form
      class="d-none d-sm-inline-block form-inline mr-auto ml-md-3 my-2 my-md-0 mw-100 navbar-search"
      @submit.prevent
    >
      <div class="input-group">
        <input
          v-model="search"
          type="text"
          class="form-control bg-light border-0 small"
          placeholder="搜索…"
          aria-label="搜索"
        />
        <div class="input-group-append">
          <button class="btn btn-primary" type="submit" aria-label="搜索">
            <i class="fas fa-search fa-sm"></i>
          </button>
        </div>
      </div>
    </form>

    <!-- Right side -->
    <ul class="navbar-nav ml-auto">
      <!-- Current module name (dynamic, FR-001 / clarification B) -->
      <li class="nav-item d-flex align-items-center mr-3">
        <span class="text-gray-600 small font-weight-bold" data-testid="module-title">
          {{ route.meta.title }}
        </span>
      </li>

      <div class="topbar-divider d-none d-sm-block"></div>

      <!-- User dropdown -->
      <li ref="userMenuRef" class="nav-item dropdown no-arrow" :class="{ show: userMenuOpen }">
        <a
          class="nav-link dropdown-toggle"
          href="#"
          role="button"
          aria-haspopup="true"
          :aria-expanded="userMenuOpen"
          @click.prevent="toggleUserMenu"
        >
          <span class="mr-2 d-none d-lg-inline text-gray-600 small">管理员</span>
          <i class="fas fa-user-circle fa-lg text-gray-400"></i>
        </a>
        <div class="dropdown-menu dropdown-menu-right shadow animated--grow-in" :class="{ show: userMenuOpen }">
          <a class="dropdown-item" href="#" @click.prevent>
            <i class="fas fa-user fa-sm fa-fw mr-2 text-gray-400"></i>个人资料
          </a>
          <a class="dropdown-item" href="#" @click.prevent>
            <i class="fas fa-cogs fa-sm fa-fw mr-2 text-gray-400"></i>设置
          </a>
          <div class="dropdown-divider"></div>
          <a class="dropdown-item" href="#" @click.prevent>
            <i class="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"></i>退出登录
          </a>
        </div>
      </li>
    </ul>
  </nav>
</template>
