<script setup lang="ts">
const name = defineModel<string>({ required: true })
const emit = defineEmits<{ submit: [name: string] }>()
const route = useRoute()
const debounceMs = 300
let pending: ReturnType<typeof setTimeout> | undefined

function cancelPending() {
  clearTimeout(pending)
}

function submit() {
  cancelPending()
  emit('submit', name.value)
}

watch(name, (value) => {
  cancelPending()
  const currentName = typeof route.query.name === 'string' ? route.query.name.trim() : ''
  if (value.trim() === currentName) return
  pending = setTimeout(() => {
    if (name.value === value) submit()
  }, debounceMs)
})

watch(() => route.fullPath, () => {
  const currentName = typeof route.query.name === 'string' ? route.query.name.trim() : ''
  if (name.value.trim() === currentName) cancelPending()
})
onBeforeUnmount(cancelPending)
</script>

<template>
  <form
    role="search"
    class="character-search"
    @submit.prevent="submit"
  >
    <SearchInput
      v-model="name"
      label="Search for characters"
      name="name"
      placeholder="Search for characters..."
    />
    <Button label="Search" icon="search" type="submit" compact-on-mobile />
  </form>
</template>
