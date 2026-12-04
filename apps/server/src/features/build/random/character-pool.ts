
import {
  MHA_EVALUATIONS,
} from '../../../data/characters/my-hero-academia'

import type {
  EngineAssignments,
} from '../engine/engine.types'

import {
  pickRandomItem,
  secureRandomInteger,
  type RandomIntegerGenerator,
} from './random.utils'

export const MHA_CHARACTER_POOL:
  readonly string[] = Object.freeze(
    MHA_EVALUATIONS.map(
      (character) => character.id,
    ),
  )

export function getUniverseCharacterPool(
  universeId: string,
): readonly string[] {
  switch (universeId) {
    case 'my-hero-academia':
      return MHA_CHARACTER_POOL

    default:
      throw new Error('UNKNOWN_UNIVERSE')
  }
}

export function getUsedCharacterIds(
  assignments: EngineAssignments,
): Set<string> {
  return new Set(
    Object.values(assignments).filter(
      (id): id is string =>
        typeof id === 'string',
    ),
  )
}

export function getAvailableCharacterIds(
  pool: readonly string[],
  assignments: EngineAssignments,
  excludedId?: string | null,
): string[] {
  const usedIds = getUsedCharacterIds(
    assignments,
  )

  return [...new Set(pool)].filter(
    (id) =>
      !usedIds.has(id) &&
      id !== excludedId,
  )
}

export function drawCharacter(
  universeId: string,
  assignments: EngineAssignments,
  excludedId?: string | null,
  random: RandomIntegerGenerator =
    secureRandomInteger,
): string | null {
  const pool = getUniverseCharacterPool(
    universeId,
  )

  const available =
    getAvailableCharacterIds(
      pool,
      assignments,
      excludedId,
    )

  return pickRandomItem(
    available,
    random,
  )
}
