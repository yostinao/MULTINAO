
import type {
  CharacterStats,
  CharacterEvaluationNotes,
} from './character-stats.types'

import {
  validateCharacterStats,
} from './character-stats.utils'

type StatValues = readonly [
  number, number, number, number,
  number, number, number,
]

type EvaluationNotes = readonly [
  string, string, string, string,
  string, string, string,
]

export interface CharacterEvaluation {
  id: string
  stats: CharacterStats
  evaluationNotes: CharacterEvaluationNotes
}

export function createCharacterEvaluation(
  id: string,
  values: StatValues,
  notes: EvaluationNotes,
): CharacterEvaluation {
  const stats = validateCharacterStats({
    strength: values[0],
    speed: values[1],
    endurance: values[2],
    intelligence: values[3],
    combat: values[4],
    quirk: values[5],
    quirkControl: values[6],
  })

  const evaluationNotes: CharacterEvaluationNotes = {
    strength: notes[0],
    speed: notes[1],
    endurance: notes[2],
    intelligence: notes[3],
    combat: notes[4],
    quirk: notes[5],
    quirkControl: notes[6],
  }

  if (notes.some((note) => !note.trim())) {
    throw new Error(`Missing evaluation note: ${id}`)
  }

  return {
    id,
    stats,
    evaluationNotes,
  }
}
