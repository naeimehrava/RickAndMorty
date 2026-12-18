<script setup lang="ts">
import CharacterSummary from './CharacterSummary.vue'
import type { CharacterDetail } from '~~/shared/types/character'

defineProps<CharacterDetail>()
</script>

<template>
  <main class="character-screen">
    <PageHero variant="detail">
      <CharacterSummary
        :name="character.name"
        :status="character.status"
        :species="character.species"
        :image="character.image"
      />
    </PageHero>
    <div class="character-content">
      <div class="character-detail-content">
        <section class="character-detail-section">
          <SectionHeading icon="episodes">Episodes</SectionHeading>
          <EntryGrid :rows="episodes" :row-key="row => row.id" compact>
            <template #row="{ row }">
              <DetailTile :title="row.name" :accent="row.code" :metadata="row.airDate" />
            </template>
          </EntryGrid>
        </section>
        <section class="character-detail-section">
          <SectionHeading icon="location">Locations</SectionHeading>
          <EntryGrid v-if="locations.length" :rows="locations" :row-key="row => row.id" compact>
            <template #row="{ row }">
              <DetailTile :title="row.name" :accent="row.type" :metadata="row.dimension" />
            </template>
          </EntryGrid>
          <p v-else>Location unknown.</p>
        </section>
      </div>
    </div>
  </main>
</template>
