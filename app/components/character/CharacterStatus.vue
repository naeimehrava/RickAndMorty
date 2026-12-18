<script setup lang="ts">
defineProps<{ status: 'Alive' | 'Dead' | 'Unknown'; species: string }>()
</script>

<template>
  <p class="character-status">
    <SvgIcon v-if="status === 'Alive'" name="status-alive" />
    <SvgIcon v-else-if="status === 'Dead'" name="status-dead" />
    <span v-else class="character-status-dot" aria-hidden="true" />
    <span>{{ status }}-{{ species }}</span>
  </p>
</template>
