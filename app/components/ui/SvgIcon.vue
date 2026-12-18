<script lang="ts">
const icons = import.meta.glob<string>('../../assets/icons/*.svg', {
  eager: true,
  import: 'default',
  query: '?url&no-inline',
})
</script>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  name: string
  alt?: string
}>(), {
  alt: '',
})

const src = computed(() => icons[`../../assets/icons/${props.name}.svg`])
</script>

<template>
  <img v-if="src" :src="src" :alt="alt">
</template>
