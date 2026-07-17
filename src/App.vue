<script setup lang="ts">
// App is the persistent admin shell: a module sidebar on the left, a topbar
// showing the current module name, and the active module rendered by the
// router-view in the content area (no full-page reload on switch, FR-003).
import AdminSidebar from '@/components/AdminSidebar.vue'
import AdminTopbar from '@/components/AdminTopbar.vue'
</script>

<template>
  <div class="app-shell">
    <AdminSidebar />
    <div class="main">
      <AdminTopbar />
      <router-view class="content" />
    </div>
  </div>
</template>
