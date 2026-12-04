
import type {
  BuildAttributeKey,
} from '@multinao/shared'

import type {
  MatchFormat,
  MatchRules,
  ParticipantCategory,
  Team,
} from '../engine/engine.types'

export interface RankedScore {
  id: string
  score: number
  position: number
}

export interface AttributePlayerScore {
  playerId: string
  value: number
  position: number
  points: number
}

export interface AttributeScore {
  attribute: BuildAttributeKey
  players: AttributePlayerScore[]
  winnerIds: string[]
  winningTeams?: Team[]
}

export interface ScoredPlayer {
  playerId: string
  username: string
  team?: Team
  position: number
  points: number
  attributesWon: number
}

export interface ScoredTeam {
  team: Team
  position: number
  points: number
  attributesWon: number
  playerIds: string[]
}

export interface BuildScoringResult {
  matchId: string
  format: MatchFormat
  rules: MatchRules
  category: ParticipantCategory
  competitive: boolean
  players: ScoredPlayer[]
  attributes: AttributeScore[]
  teams?: ScoredTeam[]
  winnerIds: string[]
  isDraw: boolean
  duration: number
}
