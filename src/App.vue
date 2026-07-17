<script setup lang="ts">
// App is the persistent admin shell using the official sb-admin-2 structure:
// a gradient sidebar (#accordionSidebar) on the left, a #content-wrapper that
// holds the topbar, the routed module content (rendered by router-view inside
// .container-fluid) and a sticky footer. Module switches only swap the
// router-view content, never reloading the page (FR-003).
import AdminSidebar from '@/components/AdminSidebar.vue'
import AdminTopbar from '@/components/AdminTopbar.vue'
</script>

<template>
  <div id="wrapper">
    <AdminSidebar />

    <div id="content-wrapper" class="d-flex flex-column">
      <div id="content">
        <AdminTopbar />

        <div class="container-fluid">
          <router-view />
        </div>
      </div>

      <footer class="sticky-footer bg-white">
        <div class="container my-auto">
          <div class="copyright text-center my-auto">
            <span>Copyright © Greeting 管理后台 2026</span>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>
