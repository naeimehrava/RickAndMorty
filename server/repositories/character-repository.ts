import { ApiError } from '../utils/api-error'

export interface CharacterDto {
  id: number
  name: string
  status: 'Alive' | 'Dead' | 'unknown'
  species: string
  image: string
  origin: { url: string }
  location: { url: string }
  episode: string[]
}

interface CharacterPageDto {
  info: { pages: number }
  results: CharacterDto[]
}

interface EpisodeDto {
  id: number
  name: string
  episode: string
  air_date: string
}

interface LocationDto {
  id: number
  name: string
  type: string
  dimension: string
}

type RelatedResource = 'episode' | 'location'
const apiBase = 'https://rickandmortyapi.com/api/'
const apiOrigin = new URL(apiBase).origin
const requestTimeoutMs = 6000

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isImageUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && url.origin === apiOrigin && !url.username && !url.password
}

function isCharacter(value: unknown): value is CharacterDto {
  return isRecord(value)
    && isId(value.id)
    && typeof value.name === 'string'
    && (value.status === 'Alive' || value.status === 'Dead' || value.status === 'unknown')
    && typeof value.species === 'string'
    && isImageUrl(value.image)
    && isRecord(value.origin) && typeof value.origin.url === 'string'
    && isRecord(value.location) && typeof value.location.url === 'string'
    && Array.isArray(value.episode) && value.episode.every(url => typeof url === 'string')
}

function isCharacterPage(value: unknown): value is CharacterPageDto {
  return isRecord(value)
    && isRecord(value.info) && isId(value.info.pages)
    && Array.isArray(value.results) && value.results.every(isCharacter)
}

function isEpisode(value: unknown): value is EpisodeDto {
  return isRecord(value) && isId(value.id) && typeof value.name === 'string'
    && typeof value.episode === 'string' && typeof value.air_date === 'string'
}

function isLocation(value: unknown): value is LocationDto {
  return isRecord(value) && isId(value.id) && typeof value.name === 'string'
    && typeof value.type === 'string' && typeof value.dimension === 'string'
}

export function referenceId(reference: string, resource: RelatedResource): number {
  if (!URL.canParse(reference)) throw new ApiError('INVALID_RESPONSE', `Invalid ${resource} reference`)
  const url = new URL(reference)
  const match = url.pathname.match(new RegExp(`^/api/${resource}/([1-9]\\d*)/?$`))
  const id = match ? Number(match[1]) : undefined
  if (url.protocol !== 'https:' || url.origin !== apiOrigin || url.username || url.password
    || id === undefined || !Number.isSafeInteger(id)) {
    throw new ApiError('INVALID_RESPONSE', `Invalid ${resource} reference`)
  }
  return id
}

async function get(path: string): Promise<unknown> {
  let response: Response
  const signal = AbortSignal.timeout(requestTimeoutMs)
  try {
    response = await fetch(new URL(path, apiBase), { signal })
  } catch (cause) {
    const code = signal.aborted || (cause instanceof Error && (cause.name === 'TimeoutError' || cause.name === 'AbortError'))
      ? 'UPSTREAM_TIMEOUT' : 'NETWORK_ERROR'
    throw new ApiError(code, `Rick and Morty API request failed: ${path}`, { cause })
  }

  if (response.status === 404) return undefined
  if (response.status === 429) throw new ApiError('RATE_LIMITED', 'Rick and Morty API rate limit')
  if (!response.ok) throw new ApiError('UPSTREAM_UNAVAILABLE', `Rick and Morty API returned ${response.status}`)

  let body: unknown
  try {
    body = await response.json()
  } catch (cause) {
    const errorName = cause instanceof Error ? cause.name : ''
    if (signal.aborted || errorName === 'AbortError' || errorName === 'TimeoutError') {
      throw new ApiError('UPSTREAM_TIMEOUT', `Rick and Morty API timed out: ${path}`, { cause })
    }
    if (errorName === 'TypeError' || errorName === 'NetworkError') {
      throw new ApiError('NETWORK_ERROR', `Rick and Morty API response failed: ${path}`, { cause })
    }
    throw new ApiError('INVALID_RESPONSE', 'Rick and Morty API returned invalid JSON', { cause })
  }
  return body
}

export async function getCharacterPage(name: string, page: number): Promise<CharacterPageDto | null> {
  const query = new URLSearchParams({ page: String(page) })
  if (name) query.set('name', name)
  const result = await get(`character?${query}`)
  if (result === undefined) return null
  if (!isCharacterPage(result)) throw new ApiError('INVALID_RESPONSE', 'Rick and Morty API returned invalid character page data')
  return result
}

async function fetchRelated(resource: RelatedResource, ids: number[]): Promise<unknown[]> {
  if (!ids.length) return []
  const result = await get(`${resource}/${ids.join(',')}`)
  if (result === undefined) throw new ApiError('INVALID_RESPONSE', `Referenced ${resource} data was not returned`)
  return Array.isArray(result) ? result : [result]
}

export async function getCharacterById(id: string): Promise<CharacterDto | null> {
  const character = await get(`character/${id}`)
  if (character === undefined) return null
  if (!isCharacter(character)) throw new ApiError('INVALID_RESPONSE', 'Rick and Morty API returned invalid character data')
  return character
}

export async function getEpisodes(ids: number[]): Promise<EpisodeDto[]> {
  const episodes = await fetchRelated('episode', ids)
  if (!episodes.every(isEpisode)) throw new ApiError('INVALID_RESPONSE', 'Rick and Morty API returned invalid related data')
  return episodes
}

export async function getLocations(ids: number[]): Promise<LocationDto[]> {
  const locations = await fetchRelated('location', ids)
  if (!locations.every(isLocation)) throw new ApiError('INVALID_RESPONSE', 'Rick and Morty API returned invalid related data')
  return locations
}
