<script setup lang="ts">
// Shared shell: a left vertical side-nav switches between the Demo console
// (/demo), the system info page (/common) and the Common debug console
// (/common/debug). The active route is highlighted via the router-link-active
// class. Views are rendered through <router-view /> in the content area.
</script>

<template>
  <main class="app-shell">
    <nav class="side-nav" data-testid="side-nav">
      <router-link class="nav-link" to="/common">系统信息</router-link>
      <router-link class="nav-link" to="/demo">Demo 联调</router-link>
      <router-link class="nav-link" to="/common/debug">Common 联调</router-link>
    </nav>
    <router-view class="content" />
  </main>
</template>
