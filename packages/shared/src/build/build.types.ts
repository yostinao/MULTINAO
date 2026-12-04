
export const BUILD_ATTRIBUTE_KEYS = [
  'strength',
  'speed',
  'endurance',
  'intelligence',
  'combat',
  'quirk',
  'quirkControl',
] as const

export type BuildAttributeKey =
  typeof BUILD_ATTRIBUTE_KEYS[number]

export interface PublicBuildSelection {
  attribute: BuildAttributeKey
  characterId: string
}

export interface PublicAttributeResult {
  attribute: BuildAttributeKey
  winnerIds: string[]
}

export interface PublicPlayerResult {
  playerId: string
  username: string
  position: number
  points: number
  attributesWon: number
}

export interface PublicBuildResult {
  matchId: string
  players: PublicPlayerResult[]
  attributes: PublicAttributeResult[]
  winnerIds: string[]
}
