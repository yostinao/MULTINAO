
import type {
  PublicCharacter,
} from '@multinao/shared'

export interface CharacterStats {
  strength: number
  speed: number
  endurance: number
  intelligence: number
  combat: number
  quirk: number
  quirkControl: number
}

export type CharacterEvaluationNotes = Record<
  keyof CharacterStats,
  string
>

export interface PrivateCharacter {
  publicData: PublicCharacter
  stats: CharacterStats
  evaluationNotes: CharacterEvaluationNotes
}
