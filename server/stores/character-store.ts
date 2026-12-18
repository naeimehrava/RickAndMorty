// No Pinia is needed for now. If shared state management becomes necessary,
// a proper store such as Pinia can be introduced here.
import type { CharacterDetail, CharacterPage, CharacterSummary } from '../../shared/types/character'
import type { CharacterDto } from '../repositories/character-repository'
import { getCharacterById, getCharacterPage, getEpisodes, getLocations, referenceId } from '../repositories/character-repository'
import { ApiError } from '../utils/api-error'

function mapCharacter({ id, name, status, species, image }: CharacterDto): CharacterSummary {
  return { id, name, status: status === 'unknown' ? 'Unknown' : status, species, image }
}

export async function getCharacters(name: string, requestedPage: number): Promise<CharacterPage> {
  let page = requestedPage
  let result = await getCharacterPage(name, page)

  if (!result && page > 1) {
    const firstPage = await getCharacterPage(name, 1)
    if (firstPage) {
      if (page <= firstPage.info.pages) throw new ApiError('UPSTREAM_UNAVAILABLE', 'Requested page was not returned')
      page = firstPage.info.pages
      result = page === 1 ? firstPage : await getCharacterPage(name, page)
      if (!result) throw new ApiError('UPSTREAM_UNAVAILABLE', 'Last page was not returned')
    }
  }

  if (!result) {
    if (!name) throw new ApiError('UPSTREAM_UNAVAILABLE', 'Character catalog was not returned')
    return { rows: [], page: 1, totalPages: 0 }
  }
  return { rows: result.results.map(mapCharacter), page, totalPages: result.info.pages }
}

export async function getCharacter(id: string): Promise<CharacterDetail | null> {
  const character = await getCharacterById(id)
  if (!character) return null

  const episodeIds = character.episode.map(url => referenceId(url, 'episode'))
  const locationIds = Array.from(new Set(
    [character.origin.url, character.location.url].filter(Boolean).map(url => referenceId(url, 'location')),
  ))
  const [episodeData, locationData] = await Promise.all([
    getEpisodes(episodeIds),
    getLocations(locationIds),
  ])
  const episodesById = new Map(episodeData.map(episode => [episode.id, episode]))
  const locationsById = new Map(locationData.map(location => [location.id, location]))

  return {
    character: mapCharacter(character),
    episodes: episodeIds.map((episodeId) => {
      const episode = episodesById.get(episodeId)
      if (!episode) throw new ApiError('INVALID_RESPONSE', `Referenced episode ${episodeId} is missing`)
      return {
        id: episode.id,
        name: episode.name,
        code: episode.episode.replace(/^(S\d+)(E\d+)$/, '$1 $2'),
        airDate: episode.air_date,
      }
    }),
    locations: locationIds.map((locationId) => {
      const location = locationsById.get(locationId)
      if (!location) throw new ApiError('INVALID_RESPONSE', `Referenced location ${locationId} is missing`)
      return { id: location.id, name: location.name, type: location.type, dimension: location.dimension }
    }),
  }
}
