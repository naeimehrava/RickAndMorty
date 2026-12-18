<script setup lang="ts">
defineProps<{ title: string; accent: string; metadata: string }>()
</script>

<template>
  <article class="flex h-full flex-col gap-card rounded-entry bg-detail-surface p-card font-rubik break-words">
    <h3 class="text-entry-title font-bold text-text-primary">{{ title }}</h3>
    <p class="text-body font-medium text-detail-accent">{{ accent }}</p>
    <p class="text-body text-text-metadata">{{ metadata }}</p>
  </article>
</template>
