<script setup lang="ts">
defineProps<{
  label: string
  name?: string
  placeholder?: string
}>()

const value = defineModel<string>({ required: true })
const id = useId()
</script>

<template>
  <div class="min-w-0 flex-1">
    <label :for="id" class="sr-only">{{ label }}</label>
    <input
      :id="id"
      v-model="value"
      type="search"
      :name="name"
      :placeholder="placeholder"
      class="block h-control-height w-full rounded-control bg-field py-control-block pr-inline-gap pl-card font-rubik text-control text-text-primary placeholder:text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-action"
    >
  </div>
</template>
