<script setup lang="ts">
import CharacterRow from './CharacterRow.vue'
import CharacterSearch from './CharacterSearch.vue'
import type { CharacterSummary } from '~~/shared/types/character'

defineProps<{
  rows: readonly CharacterSummary[]
  page: number
  totalPages: number
  status: 'idle' | 'pending' | 'success' | 'error'
  errorCode?: number
  retry: () => void
  pageTo: (page: number) => string
  characterTo: (id: number) => string
}>()
const name = defineModel<string>({ required: true })
const emit = defineEmits<{ search: [name: string] }>()
</script>

<template>
  <main class="character-screen">
    <h1 class="character-list-title">Characters</h1>
    <PageHero variant="list">
      <CharacterSearch v-model="name" @submit="emit('search', $event)" />
    </PageHero>
    <div class="character-content">
      <section aria-label="Character results" class="character-results">
        <ErrorState v-if="status === 'error'" :status-code="errorCode" :retry="retry" />
        <p v-else-if="status !== 'success'" role="status">Loading characters…</p>
        <template v-else>
          <EntryGrid v-if="rows.length" :rows="rows" :row-key="row => row.id">
            <template #row="{ row }">
              <CharacterRow
                :name="row.name"
                :status="row.status"
                :species="row.species"
                :image="row.image"
                :to="characterTo(row.id)"
              />
            </template>
          </EntryGrid>
          <p v-else role="status">No characters found.</p>
          <Pagination :page="page" :total-pages="totalPages" :page-to="pageTo" class="character-results-pagination" />
        </template>
      </section>
    </div>
  </main>
</template>
