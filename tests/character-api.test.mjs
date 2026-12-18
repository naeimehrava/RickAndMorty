import assert from 'node:assert/strict'
import test from 'node:test'
import { getCharacters, getCharacter } from '../server/stores/character-store.ts'

const api = 'https://rickandmortyapi.com/api'
const character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'unknown',
  species: 'Human',
  image: `${api}/character/avatar/1.jpeg`,
  origin: { url: `${api}/location/2` },
  location: { url: `${api}/location/2` },
  episode: [`${api}/episode/2`, `${api}/episode/1`],
}
const summary = { id: 1, name: character.name, status: 'Unknown', species: 'Human', image: character.image }
const firstEpisode = { id: 1, name: 'Pilot', episode: 'S01E01', air_date: 'December 2, 2013' }
const secondEpisode = { id: 2, name: 'Lawnmower Dog', episode: 'S01E02', air_date: 'December 9, 2013' }
const origin = { id: 2, name: 'Earth', type: 'Planet', dimension: 'C-137' }
const lastLocation = { id: 3, name: 'Citadel of Ricks', type: 'Space station', dimension: 'unknown' }
const notFound = { status: 404 }

function mockApi(responses) {
  const requests = []
  const fetcher = async url => {
    const path = `${url.pathname}${url.search}`
    requests.push(path)
    assert.ok(Object.hasOwn(responses, path), `Unexpected request ${path}`)
    const { body = {}, status = 200 } = responses[path]
    return Response.json(body, { status })
  }

  async function withFetch(operation) {
    const originalFetch = globalThis.fetch
    globalThis.fetch = fetcher
    try {
      return await operation()
    } finally {
      globalThis.fetch = originalFetch
    }
  }

  return {
    requests,
    getCharacters: (name, page) => withFetch(() => getCharacters(name.trim(), page)),
    getCharacter: id => withFetch(() => getCharacter(id)),
  }
}

test('passes the submitted filter and page to the API and maps its results', async () => {
  const client = mockApi({
    '/api/character?page=2&name=rick+%26+morty': { body: { info: { pages: 6 }, results: [character] } },
  })
  assert.deepEqual(await client.getCharacters(' rick & morty ', 2), { rows: [summary], page: 2, totalPages: 6 })
})

test('returns an empty first page when the filter has no matches', async () => {
  const client = mockApi({
    '/api/character?page=1&name=missing': notFound,
    '/api/character?page=5&name=missing': notFound,
  })
  const empty = { rows: [], page: 1, totalPages: 0 }
  assert.deepEqual(await client.getCharacters('missing', 1), empty)
  assert.deepEqual(await client.getCharacters('missing', 5), empty)
})

test('clamps a later-page 404 to the filtered last page', async () => {
  const client = mockApi({
    '/api/character?page=9&name=rick': notFound,
    '/api/character?page=1&name=rick': { body: { info: { pages: 2 }, results: [] } },
    '/api/character?page=2&name=rick': { body: { info: { pages: 2 }, results: [character] } },
  })
  assert.deepEqual(await client.getCharacters('rick', 9), { rows: [summary], page: 2, totalPages: 2 })
  assert.deepEqual(client.requests, ['/api/character?page=9&name=rick', '/api/character?page=1&name=rick', '/api/character?page=2&name=rick'])
})

test('restores reference order and only loads a shared location once', async () => {
  const client = mockApi({
    '/api/character/1': { body: character },
    '/api/episode/2,1': { body: [firstEpisode, secondEpisode] },
    '/api/location/2': { body: origin },
  })
  assert.deepEqual(await client.getCharacter('1'), {
    character: summary,
    episodes: [
      { id: 2, name: secondEpisode.name, code: 'S01 E02', airDate: secondEpisode.air_date },
      { id: 1, name: firstEpisode.name, code: 'S01 E01', airDate: firstEpisode.air_date },
    ],
    locations: [origin],
  })
})

test('maps a single episode response and keeps origin before last known location', async () => {
  const client = mockApi({
    '/api/character/1': { body: { ...character, episode: [`${api}/episode/1`], location: { url: `${api}/location/3` } } },
    '/api/episode/1': { body: firstEpisode },
    '/api/location/2,3': { body: [lastLocation, origin] },
  })
  const detail = await client.getCharacter('1')
  assert.equal(detail.episodes[0].id, 1)
  assert.deepEqual(detail.locations, [origin, lastLocation])
})

test('skips empty location references', async () => {
  const client = mockApi({
    '/api/character/1': { body: { ...character, origin: { url: '' }, location: { url: '' }, episode: [] } },
  })
  assert.deepEqual(await client.getCharacter('1'), { character: summary, episodes: [], locations: [] })
})

test('distinguishes a missing character from upstream data failures', async () => {
  const client = mockApi({
    '/api/character/99': notFound,
    '/api/character/1': { body: character },
    '/api/episode/2,1': notFound,
    '/api/location/2': { body: origin },
    '/api/character?page=1': { status: 503 },
  })
  assert.equal(await client.getCharacter('99'), null)
  await assert.rejects(client.getCharacter('1'), /referenced episode data/)
  await assert.rejects(client.getCharacters('', 1), /HTTP 503/)
})
