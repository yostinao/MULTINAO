
import type {
  BuildAttributeKey,
} from '@multinao/shared'

export type MatchFormat =
  | '1v1'
  | 'ffa3'
  | 'ffa4'
  | '2v2'

export type MatchMode =
  | 'cpu'
  | 'online'

export type MatchRules =
  | 'standard'
  | 'custom'

export type MatchStatus =
  | 'waiting'
  | 'playing'
  | 'finished'
  | 'cancelled'

export type BotDifficulty =
  | 'easy'
  | 'normal'
  | 'hard'

export type PlayerType =
  | 'human'
  | 'bot'

export type Team =
  | 'A'
  | 'B'

export type ParticipantCategory =
  | 'human'
  | 'cpu'
  | 'mixed'

export type EngineAssignments = Partial<
  Record<BuildAttributeKey, string>
>

export interface EngineSettings {
  universeId: string
  format: MatchFormat
  mode: MatchMode
  rules: MatchRules
  rounds: number
  roundTime: number
  rerolls: number
}

export interface EnginePlayer {
  id: string
  username: string
  type: PlayerType
  team?: Team
  difficulty?: BotDifficulty

  assignments: EngineAssignments

  currentCharacterId: string | null

  remainingRerolls: number

  roundCompleted: boolean
  connected: boolean
  abandoned: boolean
}

export interface EngineRound {
  number: number
  startedAt: number
  endsAt: number
}

export interface EngineState {
  id: string

  status: MatchStatus

  settings: EngineSettings

  players: EnginePlayer[]

  round: EngineRound | null

  createdAt: number
  startedAt: number | null
  finishedAt: number | null
}

export interface AssignCharacterAction {
  type: 'assign-character'
  playerId: string
  attribute: BuildAttributeKey
}

export interface RerollAction {
  type: 'reroll'
  playerId: string
}

export type EngineAction =
  | AssignCharacterAction
  | RerollAction

export type EngineErrorCode =
  | 'MATCH_NOT_PLAYING'
  | 'PLAYER_NOT_FOUND'
  | 'ROUND_ALREADY_COMPLETED'
  | 'ATTRIBUTE_ALREADY_ASSIGNED'
  | 'CHARACTER_ALREADY_USED'
  | 'NO_CHARACTER_AVAILABLE'
  | 'NO_REROLLS_AVAILABLE'
  | 'INVALID_ATTRIBUTE'
  | 'ROUND_EXPIRED'
  | 'INVALID_SETTINGS'
  | 'INVALID_PLAYERS'

export type EngineActionResult =
  | {
      success: true
      state: EngineState
    }
  | {
      success: false
      error: EngineErrorCode
    }
