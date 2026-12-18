<script setup lang="ts">
const props = defineProps<{
  page: number
  totalPages: number
  pageTo: (page: number) => string
}>()

const pageWindow = computed(() => {
  const start = Math.max(1, Math.min(props.page - 2, props.totalPages - 4))
  const end = Math.min(start + 4, props.totalPages)
  return {
    pages: Array.from({ length: Math.max(0, end - start + 1) }, (_, index) => start + index),
    more: end < props.totalPages,
  }
})

const edgeControls = computed(() => ({
  start: [
    { label: 'First page', icon: 'page-first', page: 1, disabled: props.page <= 1 },
    { label: 'Previous page', icon: 'page-previous', page: props.page - 1, disabled: props.page <= 1 },
  ],
  end: [
    { label: 'Next page', icon: 'page-next', page: props.page + 1, disabled: props.page >= props.totalPages },
    { label: 'Last page', icon: 'page-last', page: props.totalPages, disabled: props.page >= props.totalPages },
  ],
}))
</script>

<template>
  <nav v-if="totalPages > 1" aria-label="Pagination">
    <ol role="list" class="page-links m-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-inline-gap font-rubik text-body font-medium text-text-pagination">
      <template v-for="group in ['start', 'pages', 'end'] as const" :key="group">
        <template v-if="group === 'pages'">
          <li v-for="number in pageWindow.pages" :key="number">
            <NuxtLink
              :to="pageTo(number)"
              aria-current-value="false"
              :aria-current="number === page ? 'page' : undefined"
              :aria-label="`Page ${number}`"
              class="page-link"
              :class="{ 'bg-action text-on-action': number === page }"
            >{{ number }}</NuxtLink>
          </li>
          <li v-if="pageWindow.more" class="page-link" aria-hidden="true">…</li>
        </template>
        <li v-for="control in group === 'pages' ? [] : edgeControls[group]" :key="control.icon">
          <span v-if="control.disabled" class="page-link" role="link" aria-disabled="true" :aria-label="control.label">
            <SvgIcon :name="control.icon" />
          </span>
          <NuxtLink v-else :to="pageTo(control.page)" aria-current-value="false" :aria-label="control.label" class="page-link">
            <SvgIcon :name="control.icon" />
          </NuxtLink>
        </li>
      </template>
    </ol>
  </nav>
</template>

<style scoped>
.page-link {
  display: grid;
  min-width: 24px;
  height: 24px;
  place-items: center;
  border-radius: var(--radius-pagination);
}
.page-link:focus-visible {
  outline: 2px solid var(--color-action);
  outline-offset: 2px;
}
</style>
