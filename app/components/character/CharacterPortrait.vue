<script setup lang="ts">
defineProps<{ src: string; mobileSrc?: string; alt?: string; loading?: 'lazy' | 'eager' }>()

const attempt = ref(0)
let retryTimer: ReturnType<typeof setTimeout> | undefined

function retryImage() {
  if (attempt.value >= 2 || retryTimer) return
  retryTimer = setTimeout(() => {
    retryTimer = undefined
    attempt.value++
  }, 1500 * (attempt.value + 1) + Math.random() * 800)
}

onBeforeUnmount(() => clearTimeout(retryTimer))
</script>

<template>
  <picture v-if="mobileSrc" class="character-portrait">
    <source media="(max-width: 47.999rem)" :srcset="mobileSrc">
    <img :key="attempt" :src="src" :alt="alt ?? ''" :loading="loading" width="300" height="300" @error="retryImage">
  </picture>
  <div v-else class="character-portrait">
    <NuxtImg
      :key="attempt"
      :src="src"
      :alt="alt ?? ''"
      :loading="loading"
      :preload="loading === 'eager' ? { fetchPriority: 'high' } : false"
      width="300"
      height="300"
      quality="75"
      @error="retryImage"
    />
  </div>
</template>
