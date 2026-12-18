<script setup lang="ts">
import CharacterListScreen from '~/components/character/list/CharacterListScreen.vue'
import type { CharacterPage } from '~~/shared/types/character'

const route = useRoute()
const origin = useRequestURL().origin
const submittedName = computed(() => typeof route.query.name === 'string' ? route.query.name.trim() : '')
const requestedPage = computed(() => {
  const value = typeof route.query.page === 'string' ? Number(route.query.page) : 1
  return Number.isSafeInteger(value) && value > 0 ? value : 1
})
const draft = ref(submittedName.value)
watch(submittedName, (name, previousName) => {
  if (draft.value.trim() === previousName) draft.value = name
})

const listQuery = computed(() => ({ name: submittedName.value, page: requestedPage.value }))
const { data: results, status, error, refresh } = await useFetch<CharacterPage>('/api/characters', {
  query: listQuery,
  key: computed(() => `characters:${listUrl(submittedName.value, requestedPage.value)}`),
  dedupe: 'cancel',
})
if (import.meta.server && error.value) throw error.value
if (import.meta.server) {
  useResponseHeader('Cache-Control').value = 'public, max-age=0, must-revalidate'
  useResponseHeader('Netlify-CDN-Cache-Control').value = 'public, durable, max-age=60, stale-while-revalidate=300'
}

function listUrl(name: string, page: number) {
  const query = new URLSearchParams()
  if (name) query.set('name', name)
  if (page > 1) query.set('page', String(page))
  return query.size ? `/?${query}` : '/'
}

function search(value: string) {
  const name = value.trim()
  if (name === submittedName.value && status.value === 'error') return refresh()
  const currentPage = status.value === 'success' && results.value ? results.value.page : requestedPage.value
  return navigateTo(listUrl(name, name === submittedName.value ? currentPage : 1))
}

const title = computed(() => submittedName.value
  ? `${submittedName.value} characters · Rick and Morty`
  : 'Characters · Rick and Morty')
const description = computed(() => submittedName.value
  ? `Browse Rick and Morty characters matching ${submittedName.value}.`
  : 'Browse characters from Rick and Morty and explore their episodes and locations.')
const canonical = computed(() => new URL(listUrl(submittedName.value, requestedPage.value), origin).href)
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: canonical,
  ogType: 'website',
})
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
</script>

<template>
  <CharacterListScreen
    v-model="draft"
    :rows="results?.rows ?? []"
    :page="results?.page ?? requestedPage"
    :total-pages="results?.totalPages ?? 0"
    :status="status"
    :error-code="error?.statusCode"
    :retry="refresh"
    :page-to="page => listUrl(submittedName, page)"
    :character-to="id => `/characters/${id}`"
    @search="search"
  />
</template>
