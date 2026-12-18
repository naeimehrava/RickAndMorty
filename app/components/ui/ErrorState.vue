<script setup lang="ts">
const props = defineProps<{ statusCode?: number; retry: () => void; actionLabel?: string }>()

const message = computed(() => {
  if (props.statusCode === 404) return 'Character not found.'
  if (props.statusCode === 400) return 'The request is invalid.'
  if (props.statusCode === 429) return 'Character data is busy. Try again soon.'
  if (props.statusCode === 500) return 'Something went wrong.'
  if (props.statusCode === 504) return 'Character data took too long to respond.'
  return 'Character data is temporarily unavailable.'
})
</script>

<template>
  <div role="alert" class="grid justify-items-start gap-card">
    <p>{{ message }}</p>
    <Button :label="actionLabel ?? 'Try again'" @click="retry" />
  </div>
</template>
