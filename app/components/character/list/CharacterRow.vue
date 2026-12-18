<script setup lang="ts">
import CharacterPortrait from '../CharacterPortrait.vue'
import CharacterStatus from '../CharacterStatus.vue'

defineProps<{
  name: string
  status: 'Alive' | 'Dead' | 'Unknown'
  species: string
  image: string
  to: string
}>()
</script>

<template>
  <NuxtLink :to="to" class="character-row">
    <CharacterPortrait :src="image" loading="lazy" />
    <h3 class="character-row-title">{{ name }}</h3>
    <CharacterStatus :status="status" :species="species" />
  </NuxtLink>
</template>
