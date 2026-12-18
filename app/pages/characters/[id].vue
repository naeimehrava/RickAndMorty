<script setup lang="ts">
import CharacterDetailScreen from '~/components/character/detail/CharacterDetailScreen.vue'
import type { CharacterDetail } from '~~/shared/types/character'

definePageMeta({ key: route => route.path })

const id = useRoute().params.id
const origin = useRequestURL().origin
if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
  throw createError({ statusCode: 404, statusMessage: 'Character not found', fatal: true })
}
const { data: detail, error } = await useFetch<CharacterDetail>(`/api/characters/${id}`, { dedupe: 'cancel' })
if (error.value) throw createError({ ...error.value, fatal: true })
if (import.meta.server) {
  useResponseHeader('Cache-Control').value = 'public, max-age=0, must-revalidate'
  useResponseHeader('Netlify-CDN-Cache-Control').value = 'public, durable, max-age=300, stale-while-revalidate=1800'
}

const title = computed(() => `${detail.value?.character.name ?? 'Character'} · Rick and Morty`)
const description = computed(() => detail.value
  ? `Explore ${detail.value.character.name}, their episodes and locations in Rick and Morty.`
  : 'Explore a Rick and Morty character, their episodes and locations.')
const canonical = new URL(`/characters/${id}`, origin).href
useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: () => detail.value?.character.image,
  ogUrl: canonical,
  ogType: 'profile',
})
useHead({ link: [{ rel: 'canonical', href: canonical }] })
</script>

<template>
  <CharacterDetailScreen v-if="detail" v-bind="detail" />
</template>
