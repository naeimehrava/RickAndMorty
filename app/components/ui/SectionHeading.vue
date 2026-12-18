<script setup lang="ts">
defineProps<{ icon: string }>()
</script>

<template>
  <h2 class="flex items-center gap-control-block font-rubik text-section-title font-medium text-text-primary">
    <SvgIcon :name="icon" />
    <slot />
  </h2>
</template>
