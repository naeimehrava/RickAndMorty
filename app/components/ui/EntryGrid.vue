<script setup lang="ts" generic="Row">
defineProps<{
  rows: readonly Row[]
  rowKey: (row: Row) => string | number
  compact?: boolean
}>()
defineSlots<{ row(props: { row: Row }): unknown }>()
</script>

<template>
  <ul
    role="list"
    class="entry-grid grid gap-entry-gap"
    :class="{ 'max-sm:gap-card': compact }"
  >
    <li v-for="row in rows" :key="rowKey(row)" class="min-w-0">
      <slot name="row" :row="row" />
    </li>
  </ul>
</template>

<style scoped>
.entry-grid {
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
}
</style>
