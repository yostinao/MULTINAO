
import type {
  BuildAttributeKey,
  PublicBuildResult,
} from './build.types'

export type PublicMatchFormat =
  | '1v1'
  | 'ffa3'
  | 'ffa4'
  | '2v2'

export type PublicBotDifficulty =
  | 'easy'
  | 'normal'
  | 'hard'

export type PublicAssignments = Partial<
  Record<BuildAttributeKey, string>
>

export interface PublicMatchSettings {
  universeId: string
  format: PublicMatchFormat
  mode: 'cpu' | 'online'
  rules: 'standard' | 'custom'
  rounds: number
  roundTime: number
  rerolls: number
}

export interface PublicMatchPlayer {
  id: string
  username: string
  type: 'human' | 'bot'
  team?: 'A' | 'B'
  difficulty?: PublicBotDifficulty
  assignments: PublicAssignments
  currentCharacterId: string | null
  remainingRerolls: number
  roundCompleted: boolean
  connected: boolean
  controlledByBot?: boolean
  abandoned?: boolean
}

export interface PublicMatchSnapshot {
  id: string

  status:
    | 'waiting'
    | 'playing'
    | 'finished'
    | 'cancelled'

  settings: PublicMatchSettings
  players: PublicMatchPlayer[]

  round: {
    number: number
    startedAt: number
    endsAt: number
  } | null

  serverTime: number
  duration?: number
  result: PublicBuildResult | null

  outcome:
    | 'victory'
    | 'defeat'
    | 'draw'
    | null
}

export interface CreateCpuMatchRequest {
  username: string
  difficulty: PublicBotDifficulty
  settings?: Pick<PublicMatchSettings, 'rules' | 'roundTime' | 'rerolls'>
}

export interface CreateCpuMatchResponse {
  playerId: string
  sessionToken: string
  match: PublicMatchSnapshot
}

export type PublicMatchAction =
  | {
      type: 'assign-character'
      attribute: BuildAttributeKey
      roundNumber: number
      characterId: string
    }
  | {
      type: 'reroll'
      roundNumber: number
      characterId: string
    }
