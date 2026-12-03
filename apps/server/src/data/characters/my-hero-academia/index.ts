
import type {
  CharacterEvaluation,
} from '../createCharacterEvaluation'

import type {
  CharacterStats,
  CharacterEvaluationNotes,
} from '../character-stats.types'

import {
  CLASS_1A_EVALUATIONS,
} from './class-1a.stats'

import {
  OTHER_STUDENT_EVALUATIONS,
} from './other-students.stats'

import {
  PRO_HERO_EVALUATIONS,
} from './pro-heroes.stats'

import {
  VILLAIN_EVALUATIONS,
} from './villains.stats'

import {
  INDEPENDENT_EVALUATIONS,
  OTHER_CHARACTER_EVALUATIONS,
} from './others.stats'

export const MHA_EVALUATIONS: readonly CharacterEvaluation[] = [
  ...CLASS_1A_EVALUATIONS,
  ...OTHER_STUDENT_EVALUATIONS,
  ...PRO_HERO_EVALUATIONS,
  ...VILLAIN_EVALUATIONS,
  ...INDEPENDENT_EVALUATIONS,
  ...OTHER_CHARACTER_EVALUATIONS,
]

const evaluationsById =
  new Map<string, CharacterEvaluation>()

for (const evaluation of MHA_EVALUATIONS) {
  if (evaluationsById.has(evaluation.id)) {
    throw new Error(
      `Duplicate character evaluation: ${evaluation.id}`,
    )
  }

  evaluationsById.set(
    evaluation.id,
    evaluation,
  )
}

export const EVALUATION_COUNT =
  evaluationsById.size

export function hasCharacterEvaluation(
  characterId: string,
): boolean {
  return evaluationsById.has(characterId)
}

export function getCharacterEvaluation(
  characterId: string,
): CharacterEvaluation | undefined {
  const evaluation =
    evaluationsById.get(characterId)

  if (!evaluation) return undefined

  return {
    id: evaluation.id,
    stats: { ...evaluation.stats },
    evaluationNotes: {
      ...evaluation.evaluationNotes,
    },
  }
}

export function getCharacterStats(
  characterId: string,
): CharacterStats | undefined {
  const evaluation =
    evaluationsById.get(characterId)

  return evaluation
    ? { ...evaluation.stats }
    : undefined
}

export function getCharacterEvaluationNotes(
  characterId: string,
): CharacterEvaluationNotes | undefined {
  const evaluation =
    evaluationsById.get(characterId)

  return evaluation
    ? { ...evaluation.evaluationNotes }
    : undefined
}

export function requireCharacterStats(
  characterId: string,
): CharacterStats {
  const stats = getCharacterStats(characterId)

  if (!stats) {
    throw new Error(
      `Character statistics not found: ${characterId}`,
    )
  }

  return stats
}
