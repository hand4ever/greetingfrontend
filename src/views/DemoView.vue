<script setup lang="ts">
import { onMounted } from 'vue'
import { useDemo } from '@/composables/useDemo'

const { search, echo, user, sha256, error, loading, runAll } = useDemo()

onMounted(runAll)
</script>

<template>
  <section class="demo">
    <h1>Greeting Backend — Demo</h1>
    <button type="button" :disabled="loading" @click="runAll">
      {{ loading ? 'Loading…' : 'Reload' }}
    </button>

    <p v-if="error" class="error">{{ error }}</p>

    <div v-if="search" class="card">
      <h2>GET /demo/search</h2>
      <pre>{{ search.tag }}</pre>
    </div>
    <div v-if="echo" class="card">
      <h2>GET /demo/err/debug/:str</h2>
      <pre>{{ echo.str }}</pre>
    </div>
    <div v-if="user" class="card">
      <h2>GET /demo/user/phone</h2>
      <pre>{{ user }}</pre>
    </div>
    <div v-if="sha256" class="card">
      <h2>GET /demo/sha256</h2>
      <pre>{{ sha256 }}</pre>
    </div>
  </section>
</template>
