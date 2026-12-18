export interface CharacterSummary {
  id: number
  name: string
  status: 'Alive' | 'Dead' | 'Unknown'
  species: string
  image: string
}

export interface CharacterPage {
  rows: CharacterSummary[]
  page: number
  totalPages: number
}

export interface Episode {
  id: number
  name: string
  code: string
  airDate: string
}

export interface Location {
  id: number
  name: string
  type: string
  dimension: string
}

export interface CharacterDetail {
  character: CharacterSummary
  episodes: Episode[]
  locations: Location[]
}
