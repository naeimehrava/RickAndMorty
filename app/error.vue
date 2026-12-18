<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()
if (import.meta.server) {
  useResponseHeader('Cache-Control').value = 'no-store'
  useResponseHeader('Netlify-CDN-Cache-Control').value = 'no-store'
}
</script>

<template>
  <main class="character-screen px-content-gutter-mobile py-section-mobile">
    <div class="mx-auto max-w-content">
      <ErrorState :status-code="error.statusCode" action-label="Back to characters" :retry="() => clearError({ redirect: '/' })" />
    </div>
  </main>
</template>
