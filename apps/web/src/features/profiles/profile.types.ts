
import type {
  BuildAttribute,
} from '../build/build.types'

import type {
  GameFormat,
  GameRules,
} from '../rooms/room.types'

export type MatchCategory =
  | 'human'
  | 'cpu'
  | 'mixed'

export type MatchOutcome =
  | 'victory'
  | 'defeat'
  | 'draw'

export interface PlayerStatistics {
  played: number
  wins: number
  losses: number
  draws: number
  currentStreak: number
  bestStreak: number
}

export interface AttributeStatistics {
  attribute: BuildAttribute
  played: number
  wins: number
}

export interface MatchHistoryEntry {
  id: string
  universe: string
  game: string
  format: GameFormat
  rules: GameRules
  category: MatchCategory
  outcome: MatchOutcome
  participants: string[]
  position: number
  points: number
  date: string
}

export interface PlayerProfile {
  id: string
  username: string
  avatar?: string
  isGuest: boolean
  statistics: Record<MatchCategory, PlayerStatistics>
  attributeStatistics: Record<
    MatchCategory,
    AttributeStatistics[]
  >
  history: MatchHistoryEntry[]
}
