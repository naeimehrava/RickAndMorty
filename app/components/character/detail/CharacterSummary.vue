<script setup lang="ts">
import CharacterPortrait from '../CharacterPortrait.vue'
import CharacterStatus from '../CharacterStatus.vue'

defineProps<{
  name: string
  status: 'Alive' | 'Dead' | 'Unknown'
  species: string
  image: string
  mobileImage?: string
}>()
</script>

<template>
  <div class="character-summary">
    <div class="character-summary-portrait">
      <CharacterPortrait :src="image" :mobile-src="mobileImage" loading="eager" />
    </div>
    <div class="character-summary-content">
      <h1 class="character-summary-title">{{ name }}</h1>
      <CharacterStatus :status="status" :species="species" />
    </div>
  </div>
</template>
