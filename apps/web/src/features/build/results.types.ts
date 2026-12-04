
import type {
  BuildAttribute,
  PlayerBuildData,
} from './build.types'

import type {
  GameFormat,
} from '../rooms/room.types'

export type MatchOutcome =
  | 'victory'
  | 'defeat'
  | 'draw'

export interface ResultPlayer extends PlayerBuildData {
  position: number
  points: number
  attributesWon: number
}

export interface AttributeResult {
  attribute: BuildAttribute
  winnerIds: string[]
}

export interface BuildResult {
  id: string
  format: GameFormat
  outcome: MatchOutcome
  players: ResultPlayer[]
  attributes: AttributeResult[]
  winnerIds: string[]
  duration: number
  competitive: boolean
}
